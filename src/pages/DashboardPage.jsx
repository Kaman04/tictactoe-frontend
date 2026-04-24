import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useGame } from '../context/GameContext';
import './DashboardPage.css';

const modes = [
  {
    id: 'ai',
    icon: '🤖',
    title: 'Play vs AI',
    description: 'Challenge the unbeatable Minimax AI. Can you survive?',
    badge: 'HARD',
    badgeColor: 'red',
  },
  {
    id: 'local',
    icon: '👥',
    title: 'Local Multiplayer',
    description: 'Two players, one device. Classic couch battle.',
    badge: 'SAME DEVICE',
    badgeColor: 'blue',
  },
  {
    id: 'online',
    icon: '🌐',
    title: 'Online Multiplayer',
    description: 'Create a room and challenge a friend remotely.',
    badge: 'LIVE',
    badgeColor: 'green',
  },
];

export default function DashboardPage() {
  const { user } = useAuth();
  const { createGame, gameLoading } = useGame();
  const navigate = useNavigate();

  const handleModeSelect = async (mode) => {
    try {
      await createGame(mode);
      navigate('/game', { state: { mode } });
    } catch {
      // error handled in context
    }
  };

  const { wins = 0, losses = 0, draws = 0, total_games = 0 } = user?.stats || {};
  const winRate = total_games > 0 ? Math.round((wins / total_games) * 100) : 0;

  return (
    <div className="dashboard">
      {/* Header */}
      <div className="dash-header animate-fadeInUp">
        <div className="dash-greeting">
          <h1>Hey, <span className="highlight-name">{user?.name?.split(' ')[0]}</span> 👋</h1>
          <p className="dash-subtitle">Ready for your next move?</p>
        </div>

        <div className="stats-row">
          <div className="stat-chip">
            <span className="stat-num stat-win">{wins}</span>
            <span className="stat-label">Wins</span>
          </div>
          <div className="stat-chip">
            <span className="stat-num stat-loss">{losses}</span>
            <span className="stat-label">Losses</span>
          </div>
          <div className="stat-chip">
            <span className="stat-num stat-draw">{draws}</span>
            <span className="stat-label">Draws</span>
          </div>
          <div className="stat-chip stat-rate">
            <span className="stat-num stat-pct">{winRate}%</span>
            <span className="stat-label">Win Rate</span>
          </div>
        </div>
      </div>

      {/* Mode Cards */}
      <div className="modes-section">
        <h2 className="section-title">Choose your game</h2>
        <div className="modes-grid">
          {modes.map((mode, i) => (
            <button
              key={mode.id}
              className="mode-card"
              onClick={() => handleModeSelect(mode.id)}
              disabled={gameLoading}
              style={{ animationDelay: `${i * 0.1}s` }}
            >
              <div className={`mode-badge badge-${mode.badgeColor}`}>{mode.badge}</div>
              <div className="mode-icon">{mode.icon}</div>
              <h3 className="mode-title">{mode.title}</h3>
              <p className="mode-desc">{mode.description}</p>
              <div className="mode-cta">
                {gameLoading ? <span className="loader" /> : 'Play Now →'}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Win rate bar */}
      {total_games > 0 && (
        <div className="progress-section animate-fadeInUp card">
          <div className="progress-header">
            <span className="progress-label">Performance</span>
            <span className="progress-value">{total_games} games played</span>
          </div>
          <div className="progress-bar-track">
            <div className="progress-bar-win" style={{ width: `${winRate}%` }} />
            <div className="progress-bar-draw" style={{ width: `${Math.round((draws / total_games) * 100)}%` }} />
          </div>
          <div className="progress-legend">
            <span className="legend-win">■ Wins {wins}</span>
            <span className="legend-draw">■ Draws {draws}</span>
            <span className="legend-loss">■ Losses {losses}</span>
          </div>
        </div>
      )}
    </div>
  );
}
