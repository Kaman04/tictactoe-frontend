import './GameStatus.css';

export default function GameStatus({ status, winner, currentTurn, mode, aiSymbol, playerName }) {
  const getStatusContent = () => {
    if (status === 'win') {
      const isAIWin = mode === 'ai' && winner === aiSymbol;
      const isPlayerWin = mode === 'ai' && winner !== aiSymbol;

      if (isAIWin) return { emoji: '🤖', title: 'AI Wins!', sub: 'The algorithm triumphs. Try again?', color: 'red' };
      if (isPlayerWin) return { emoji: '🎉', title: 'You Win!', sub: `${playerName} defeats the machine!`, color: 'gold' };
      return { emoji: '🏆', title: `${winner} Wins!`, sub: 'Congratulations!', color: 'gold' };
    }
    if (status === 'draw') {
      return { emoji: '🤝', title: "It's a Draw!", sub: 'A perfectly matched game.', color: 'neutral' };
    }

    // Ongoing
    const isAITurn = mode === 'ai' && currentTurn === aiSymbol;
    if (isAITurn) return { emoji: '🤔', title: 'AI is thinking...', sub: 'Computing the perfect move', color: 'blue', thinking: true };

    const turnLabel = mode === 'local'
      ? `Player ${currentTurn}'s turn`
      : `Your turn (${currentTurn})`;

    return {
      emoji: currentTurn === 'X' ? '✕' : '○',
      title: turnLabel,
      sub: 'Make your move',
      color: currentTurn === 'X' ? 'red' : 'blue',
    };
  };

  const content = getStatusContent();

  return (
    <div className={`game-status status-${content.color} ${content.thinking ? 'status-thinking' : ''}`}>
      <span className="status-emoji">{content.emoji}</span>
      <div className="status-text">
        <span className="status-title">{content.title}</span>
        <span className="status-sub">{content.sub}</span>
      </div>
      {content.thinking && (
        <div className="thinking-dots">
          <span /><span /><span />
        </div>
      )}
    </div>
  );
}
