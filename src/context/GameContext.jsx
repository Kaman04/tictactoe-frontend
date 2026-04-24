import { createContext, useContext, useState, useCallback } from 'react';
import { gameAPI } from '../services/api';

const GameContext = createContext(null);

export const GameProvider = ({ children }) => {
  const [game, setGame] = useState(null);
  const [gameLoading, setGameLoading] = useState(false);
  const [gameError, setGameError] = useState(null);

  const createGame = useCallback(async (mode) => {
    setGameLoading(true);
    setGameError(null);
    try {
      const { data } = await gameAPI.create(mode);
      setGame(data.game);
      return data.game;
    } catch (err) {
      const msg = err.response?.data?.error || 'Failed to create game';
      setGameError(msg);
      throw new Error(msg);
    } finally {
      setGameLoading(false);
    }
  }, []);

  const makeMove = useCallback(async (gameId, position) => {
    try {
      const { data } = await gameAPI.move(gameId, position);
      setGame(data.game);
      return data;
    } catch (err) {
      const msg = err.response?.data?.error || 'Invalid move';
      throw new Error(msg);
    }
  }, []);

  const requestAiMove = useCallback(async (gameId) => {
    try {
      const { data } = await gameAPI.aiMove(gameId);
      setGame(data.game);
      return data;
    } catch (err) {
      const msg = err.response?.data?.error || 'AI move failed';
      throw new Error(msg);
    }
  }, []);

  const resetGame = useCallback(() => {
    setGame(null);
    setGameError(null);
  }, []);

  return (
    <GameContext.Provider
      value={{ game, setGame, gameLoading, gameError, createGame, makeMove, requestAiMove, resetGame }}
    >
      {children}
    </GameContext.Provider>
  );
};

export const useGame = () => {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used within GameProvider');
  return ctx;
};
