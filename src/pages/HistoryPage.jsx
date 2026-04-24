import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { gameAPI } from '../services/api';
import './HistoryPage.css';

const statusLabel = (game, userId) => {
  if (game.status === 'draw') return { label: 'Draw', cls: 'result-draw' };
  if (!game.winner_id) return { label: game.status === 'ongoing' ? 'Ongoing' : '—', cls: 'result-neutral' };
  const won = game.winner_id._id === userId || game.winner_id === userId;
  return won
    ? { label: 'Win', cls: 'result-win' }
    : { label: 'Loss', cls: 'result-loss' };
};

const modeLabel = (mode) => {
  if (mode === 'ai') return { text: '🤖 vs AI', cls: 'mode-ai' };
  if (mode === 'online') return { text: '🌐 Online', cls: 'mode-online' };
  return { text: '👥 Local', cls: 'mode-local' };
};

const boardPreview = (boardState) => {
  if (!boardState || boardState.length !== 9) return null;
  return (
    <div className="board-mini">
      {boardState.map((cell, i) => (
        <div
          key={i}
          className={`mini-cell ${cell ? `mini-${cell.toLowerCase()}` : ''}`}
        >
          {cell || ''}
        </div>
      ))}
    </div>
  );
};

export default function HistoryPage() {
  const { user } = useAuth();
  const [games, setGames] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expanded, setExpanded] = useState(null);

  const fetchHistory = async (page = 1) => {
    setLoading(true);
    setError('');
    try {
      const { data } = await gameAPI.history(page);
      setGames(data.games);
      setPagination(data.pagination);
    } catch {
      setError('Failed to load game history.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory(1);
  }, []);

  const { wins = 0, losses = 0, draws = 0, total_games = 0 } = user?.stats || {};

  return (
    <div className="history-page">
      {/* Header */}
      <div className="history-header animate-fadeInUp">
        <div>
          <h1 className="history-title-h1">Game History</h1>
          <p className="history-subtitle">{total_games} games on record</p>
        </div>

        <div className="history-stats">
          <div className="hstat hstat-win">
            <span className="hstat-num">{wins}</span>
            <span className="hstat-label">Wins</span>
          </div>
          <div className="hstat hstat-draw">
            <span className="hstat-num">{draws}</span>
            <span className="hstat-label">Draws</span>
          </div>
          <div className="hstat hstat-loss">
            <span className="hstat-num">{losses}</span>
            <span className="hstat-label">Losses</span>
          </div>
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className="history-loading">
          <div className="loader" />
          <p>Loading history…</p>
        </div>
      ) : error ? (
        <div className="history-error card">
          <p>{error}</p>
          <button className="btn btn-secondary" onClick={() => fetchHistory(1)}>Retry</button>
        </div>
      ) : games.length === 0 ? (
        <div className="history-empty card animate-fadeInUp">
          <span className="empty-icon">🎮</span>
          <h3>No games yet</h3>
          <p>Play your first game to start building a history!</p>
        </div>
      ) : (
        <>
          <div className="games-list animate-fadeInUp">
            {games.map((game) => {
              const result = statusLabel(game, user?._id);
              const mode = modeLabel(game.mode);
              const isExpanded = expanded === game._id;
              const date = new Date(game.created_at).toLocaleDateString('en-US', {
                month: 'short', day: 'numeric', year: 'numeric',
              });
              const time = new Date(game.created_at).toLocaleTimeString('en-US', {
                hour: '2-digit', minute: '2-digit',
              });

              return (
                <div key={game._id} className={`game-row card ${isExpanded ? 'game-row-expanded' : ''}`}>
                  <div
                    className="game-row-header"
                    onClick={() => setExpanded(isExpanded ? null : game._id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => e.key === 'Enter' && setExpanded(isExpanded ? null : game._id)}
                  >
                    {/* Result badge */}
                    <span className={`result-badge ${result.cls}`}>{result.label}</span>

                    {/* Mode */}
                    <span className={`mode-chip ${mode.cls}`}>{mode.text}</span>

                    {/* Opponent */}
                    <div className="game-opponent">
                      <span className="opp-label">vs</span>
                      <span className="opp-name">
                        {game.mode === 'ai'
                          ? 'AI (Minimax)'
                          : game.player2_id?.name || 'Unknown'}
                      </span>
                    </div>

                    {/* Moves count */}
                    <span className="move-count">
                      {game.moves_history?.length || 0} moves
                    </span>

                    {/* Date */}
                    <div className="game-date">
                      <span className="date-date">{date}</span>
                      <span className="date-time">{time}</span>
                    </div>

                    {/* Expand chevron */}
                    <span className={`expand-chevron ${isExpanded ? 'rotated' : ''}`}>›</span>
                  </div>

                  {/* Expanded details */}
                  {isExpanded && (
                    <div className="game-row-details">
                      <div className="details-grid">
                        <div className="detail-section">
                          <h4 className="detail-heading">Final Board</h4>
                          {boardPreview(game.board_state)}
                        </div>

                        <div className="detail-section">
                          <h4 className="detail-heading">Move Log</h4>
                          {game.moves_history?.length > 0 ? (
                            <div className="detail-moves">
                              {game.moves_history.map((mv, i) => (
                                <span
                                  key={i}
                                  className={`detail-move ${mv.player === 'X' ? 'dmove-x' : 'dmove-o'}`}
                                >
                                  {mv.player}{mv.position + 1}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <p className="no-moves">No moves recorded</p>
                          )}
                        </div>

                        <div className="detail-section">
                          <h4 className="detail-heading">Info</h4>
                          <div className="detail-info">
                            <div className="info-row">
                              <span>Game ID</span>
                              <span className="info-val mono">{game._id.slice(-8)}</span>
                            </div>
                            <div className="info-row">
                              <span>Mode</span>
                              <span className="info-val">{game.mode}</span>
                            </div>
                            <div className="info-row">
                              <span>Status</span>
                              <span className={`info-val ${result.cls}`}>{game.status}</span>
                            </div>
                            {game.winner && (
                              <div className="info-row">
                                <span>Winner</span>
                                <span className={`info-val symbol-${game.winner.toLowerCase()}`}>{game.winner}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="pagination">
              <button
                className="btn btn-secondary"
                disabled={pagination.page <= 1}
                onClick={() => fetchHistory(pagination.page - 1)}
              >
                ← Prev
              </button>
              <span className="page-indicator">
                Page {pagination.page} of {pagination.pages}
              </span>
              <button
                className="btn btn-secondary"
                disabled={pagination.page >= pagination.pages}
                onClick={() => fetchHistory(pagination.page + 1)}
              >
                Next →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
