import { useEffect, useState, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import { useAuth } from '../context/AuthContext';
import { useLocalGame } from '../hooks/useLocalGame';
import './GamePage.css';
import { initSocket, disconnectSocket } from '../services/socket';
import Board from '../components/Board';
import GameStatus from '../components/GameStatus';
import MoveHistory from '../components/MoveHistory';

export default function GamePage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, token } = useAuth();
  const { game, makeMove, requestAiMove, resetGame } = useGame();
  const mode = location.state?.mode || game?.mode || 'local';

  // Local game state (for same-device multiplayer)
  const localGame = useLocalGame();

  // AI game state
  const [aiThinking, setAiThinking] = useState(false);
  const [lastMove, setLastMove] = useState(null);
  const [aiSymbol] = useState('O'); // AI always plays O
  const [playerSymbol] = useState('X');

  // Online multiplayer state
  const [socket, setSocket] = useState(null);
  const [onlineRole, setOnlineRole] = useState(null);
  const [onlineSymbol, setOnlineSymbol] = useState(null);
  const [onlineBoard, setOnlineBoard] = useState(Array(9).fill(null));
  const [onlineStatus, setOnlineStatus] = useState('ongoing');
  const [onlineWinner, setOnlineWinner] = useState(null);
  const [onlineWinLine, setOnlineWinLine] = useState(null);
  const [onlineTurn, setOnlineTurn] = useState('X');
  const [onlineHistory, setOnlineHistory] = useState([]);
  const [roomCode, setRoomCode] = useState('');
  const [roomInput, setRoomInput] = useState('');
  const [waitingForOpponent, setWaitingForOpponent] = useState(false);
  const [onlineError, setOnlineError] = useState('');

  // Redirect if no game
  useEffect(() => {
    if (mode !== 'local' && !game) {
      navigate('/dashboard');
    }
  }, [game, mode, navigate]);

  // Setup socket for online mode
  useEffect(() => {
    if (mode !== 'online') return;
    const s = initSocket(token);
    setSocket(s);

    s.on('joined_room', ({ role, symbol, game: g }) => {
      setOnlineRole(role);
      setOnlineSymbol(symbol);
      setRoomCode(game?.room_code || '');
      if (role === 'player2') {
        setOnlineBoard(g.board_state);
        setOnlineTurn(g.current_turn);
      }
      setWaitingForOpponent(role === 'player1');
    });

    s.on('game_ready', ({ game: g }) => {
      setWaitingForOpponent(false);
      setOnlineBoard(g.board_state);
    });

    s.on('move_made', ({ game: g, position, symbol }) => {
      setOnlineBoard(g.board_state);
      setOnlineTurn(g.current_turn);
      setOnlineHistory((h) => [...h, { player: symbol, position }]);
      setLastMove(position);
    });

    s.on('game_over', ({ result }) => {
      setOnlineStatus(result.status);
      setOnlineWinner(result.winner);
      setOnlineWinLine(result.winning_line);
    });

    s.on('player_disconnected', () => {
      setOnlineError('Opponent disconnected.');
    });

    s.on('error', ({ message }) => setOnlineError(message));

    // Auto-join if game has room code
    if (game?.room_code) {
      setRoomCode(game.room_code);
      s.emit('join_room', { room_code: game.room_code });
    }

    return () => disconnectSocket();
  }, [mode, token, game]);

  // AI: trigger AI move when it's AI's turn
  useEffect(() => {
    if (mode !== 'ai') return;
    if (!game || game.status !== 'ongoing') return;
    if (game.current_turn !== aiSymbol) return;

    const timer = setTimeout(async () => {
      setAiThinking(true);
      try {
        const data = await requestAiMove(game._id);
        setLastMove(data.ai_move);
      } catch (err) {
        console.error('AI move error', err);
      } finally {
        setAiThinking(false);
      }
    }, 600); // Small delay for UX

    return () => clearTimeout(timer);
  }, [game?.current_turn, game?.status, mode, aiSymbol, requestAiMove, game?._id]);

  const handleCellClick = useCallback(async (position) => {
    if (mode === 'local') {
      localGame.makeMove(position);
      setLastMove(position);
      return;
    }

    if (mode === 'ai') {
      if (!game || game.status !== 'ongoing') return;
      if (game.current_turn !== playerSymbol) return;
      if (aiThinking) return;
      try {
        const data = await makeMove(game._id, position);
        setLastMove(position);
      } catch (err) {
        console.error('Move error', err);
      }
      return;
    }

    if (mode === 'online') {
      if (onlineStatus !== 'ongoing') return;
      if (onlineTurn !== onlineSymbol) return;
      socket?.emit('make_move', { room_code: game?.room_code, position });
    }
  }, [mode, localGame, game, playerSymbol, aiThinking, makeMove, onlineStatus, onlineTurn, onlineSymbol, socket]);

  const handleReset = () => {
    if (mode === 'local') {
      localGame.reset();
      setLastMove(null);
    } else {
      resetGame();
      navigate('/dashboard');
    }
  };

  const handleJoinRoom = () => {
    if (socket && roomInput.trim()) {
      socket.emit('join_room', { room_code: roomInput.trim().toUpperCase() });
    }
  };

  // Derive display values based on mode
  const board = mode === 'local' ? localGame.board : mode === 'online' ? onlineBoard : (game?.board_state || Array(9).fill(null));
  const status = mode === 'local' ? localGame.status : mode === 'online' ? onlineStatus : (game?.status || 'ongoing');
  const winner = mode === 'local' ? localGame.winner : mode === 'online' ? onlineWinner : game?.winner;
  const winLine = mode === 'local' ? localGame.winLine : mode === 'online' ? onlineWinLine : game?.winning_line;
  const currentTurn = mode === 'local' ? localGame.currentTurn : mode === 'online' ? onlineTurn : (game?.current_turn || 'X');
  const history = mode === 'local' ? localGame.history : mode === 'online' ? onlineHistory : (game?.moves_history || []);
  const isBoardDisabled = status !== 'ongoing' || (mode === 'ai' && (currentTurn === aiSymbol || aiThinking)) || (mode === 'online' && (waitingForOpponent || currentTurn !== onlineSymbol));

  return (
    <div className="game-page">
      <div className="game-layout">
        {/* Left panel */}
        <div className="game-sidebar">
          <div className="sidebar-header">
            <button className="btn btn-ghost btn-sm" onClick={() => navigate('/dashboard')}>
              ← Back
            </button>
            <div className="mode-tag">
              {mode === 'ai' && '🤖 vs AI'}
              {mode === 'local' && '👥 Local'}
              {mode === 'online' && '🌐 Online'}
            </div>
          </div>

          {/* Online room UI */}
          {mode === 'online' && !onlineRole && (
            <div className="room-setup card">
              <h3>Join a Room</h3>
              <p className="room-code-display">Your room: <strong>{game?.room_code}</strong></p>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', margin: '8px 0 16px' }}>
                Share this code, or enter a friend's code below:
              </p>
              <div className="room-join-row">
                <input
                  className="input-field"
                  placeholder="Enter room code"
                  value={roomInput}
                  onChange={(e) => setRoomInput(e.target.value.toUpperCase())}
                  maxLength={6}
                />
                <button className="btn btn-primary" onClick={handleJoinRoom}>Join</button>
              </div>
              {onlineError && <p className="error-text" style={{ marginTop: 8 }}>{onlineError}</p>}
            </div>
          )}

          {waitingForOpponent && (
            <div className="waiting-card card">
              <div className="loader" />
              <p>Waiting for opponent...</p>
              <p className="room-code-display">Room: <strong>{game?.room_code}</strong></p>
            </div>
          )}

          {/* Players */}
          <div className="players-panel">
            <div className={`player-card ${currentTurn === 'X' && status === 'ongoing' ? 'player-active' : ''} ${winner === 'X' ? 'player-won' : ''}`}>
              <span className="player-symbol symbol-x">X</span>
              <div className="player-info">
                <span className="player-label">
                  {mode === 'ai' ? user?.name : 'Player X'}
                </span>
                <span className="player-role">
                  {mode === 'ai' ? 'Human' : 'Player 1'}
                </span>
              </div>
              {currentTurn === 'X' && status === 'ongoing' && <span className="turn-dot dot-x" />}
            </div>

            <div className="vs-divider">VS</div>

            <div className={`player-card ${currentTurn === 'O' && status === 'ongoing' ? 'player-active' : ''} ${winner === 'O' ? 'player-won' : ''}`}>
              <span className="player-symbol symbol-o">O</span>
              <div className="player-info">
                <span className="player-label">
                  {mode === 'ai' ? 'AI' : 'Player O'}
                </span>
                <span className="player-role">
                  {mode === 'ai' ? 'Minimax' : 'Player 2'}
                </span>
              </div>
              {currentTurn === 'O' && status === 'ongoing' && <span className="turn-dot dot-o" />}
            </div>
          </div>

          <MoveHistory history={history} />
        </div>

        {/* Main board area */}
        <div className="game-main">
          <GameStatus
            status={status}
            winner={winner}
            currentTurn={currentTurn}
            mode={mode}
            aiSymbol={aiSymbol}
            playerName={user?.name}
          />

          <div className="board-wrapper">
            <Board
              board={board}
              onCellClick={handleCellClick}
              winLine={winLine}
              disabled={isBoardDisabled}
              lastMove={lastMove}
            />
          </div>

          <div className="game-actions">
            {status !== 'ongoing' && (
              <button className="btn btn-primary" onClick={handleReset}>
                {mode === 'local' ? '🔄 Play Again' : '🏠 Back to Menu'}
              </button>
            )}
            <button className="btn btn-ghost" onClick={handleReset}>
              {status !== 'ongoing' ? 'Menu' : 'Quit Game'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
