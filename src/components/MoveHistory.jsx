import './MoveHistory.css';

export default function MoveHistory({ history }) {
  if (!history?.length) return null;

  return (
    <div className="move-history">
      <h4 className="history-title">Move History</h4>
      <div className="history-list">
        {history.map((move, i) => (
          <div key={i} className={`history-item ${move.player === 'X' ? 'move-x' : 'move-o'}`}>
            <span className="move-num">#{i + 1}</span>
            <span className={`move-player player-${move.player.toLowerCase()}`}>{move.player}</span>
            <span className="move-pos">Cell {move.position + 1}</span>
            <span className="move-coord">({Math.floor(move.position / 3) + 1}, {(move.position % 3) + 1})</span>
          </div>
        ))}
      </div>
    </div>
  );
}
