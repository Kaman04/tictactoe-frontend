import { useState, useCallback } from 'react';

const WIN_LINES = [
  [0,1,2],[3,4,5],[6,7,8],
  [0,3,6],[1,4,7],[2,5,8],
  [0,4,8],[2,4,6],
];

const checkWinner = (board) => {
  for (const line of WIN_LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line };
    }
  }
  return null;
};

export const useLocalGame = () => {
  const [board, setBoard] = useState(Array(9).fill(null));
  const [currentTurn, setCurrentTurn] = useState('X');
  const [status, setStatus] = useState('ongoing'); // 'ongoing' | 'win' | 'draw'
  const [winner, setWinner] = useState(null);
  const [winLine, setWinLine] = useState(null);
  const [history, setHistory] = useState([]);

  const makeMove = useCallback((position) => {
    if (status !== 'ongoing') return false;
    if (board[position] !== null) return false;

    const newBoard = [...board];
    newBoard[position] = currentTurn;
    setBoard(newBoard);
    setHistory((h) => [...h, { player: currentTurn, position }]);

    const result = checkWinner(newBoard);
    if (result) {
      setStatus('win');
      setWinner(result.winner);
      setWinLine(result.line);
    } else if (newBoard.every((c) => c !== null)) {
      setStatus('draw');
    } else {
      setCurrentTurn(currentTurn === 'X' ? 'O' : 'X');
    }
    return true;
  }, [board, currentTurn, status]);

  const reset = useCallback(() => {
    setBoard(Array(9).fill(null));
    setCurrentTurn('X');
    setStatus('ongoing');
    setWinner(null);
    setWinLine(null);
    setHistory([]);
  }, []);

  return { board, currentTurn, status, winner, winLine, history, makeMove, reset };
};
