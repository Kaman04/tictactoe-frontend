import './Board.css';

export default function Board({ board, onCellClick, winLine, disabled, lastMove }) {
  return (
    <div className="board">
      {board.map((cell, i) => {
        const isWinCell = winLine?.includes(i);
        const isLastMove = lastMove === i;
        const isEmpty = cell === null;

        return (
          <button
            key={i}
            className={[
              'cell',
              cell ? `cell-${cell.toLowerCase()}` : '',
              isWinCell ? 'cell-win' : '',
              isLastMove ? 'cell-last' : '',
              isEmpty && !disabled ? 'cell-empty' : '',
            ].filter(Boolean).join(' ')}
            onClick={() => onCellClick(i)}
            disabled={disabled || !isEmpty}
            aria-label={`Cell ${i + 1}${cell ? `, ${cell}` : ''}`}
          >
            {cell && (
              <span className={`cell-symbol symbol-${cell.toLowerCase()}`}>
                {cell}
              </span>
            )}
            {isEmpty && !disabled && <span className="cell-hover-hint" />}
          </button>
        );
      })}
    </div>
  );
}
