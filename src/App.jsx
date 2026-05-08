import { useState, useCallback, useRef } from 'react';
import { CATEGORIES, ALL_ACTIVITIES } from './data/activities';
import './App.css';

function pickRandom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function Confetti() {
  const colors = ['#6366f1', '#f59e0b', '#10b981', '#ef4444', '#ec4899', '#8b5cf6'];
  return (
    <div className="machine__confetti">
      {Array.from({ length: 20 }).map((_, i) => (
        <span
          key={i}
          className="machine__confetti-dot"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 30}%`,
            background: colors[i % colors.length],
            animationDelay: `${Math.random() * 0.4}s`,
            animationDuration: `${0.8 + Math.random() * 0.6}s`,
          }}
        />
      ))}
    </div>
  );
}

export default function App() {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [result, setResult] = useState(null);
  const [rolling, setRolling] = useState(false);
  const [rollingText, setRollingText] = useState('');
  const [showConfetti, setShowConfetti] = useState(false);
  const [history, setHistory] = useState([]);
  const timerRef = useRef(null);

  const getPool = useCallback(() => {
    if (selectedCategory === 'all') return ALL_ACTIVITIES;
    const cat = CATEGORIES.find(c => c.id === selectedCategory);
    if (!cat) return ALL_ACTIVITIES;
    return cat.items.map(item => ({ name: item.name, category: cat.name, emoji: cat.emoji, desc: item.desc }));
  }, [selectedCategory]);

  const handleDraw = useCallback(() => {
    if (rolling) return;
    setResult(null);
    setShowConfetti(false);
    setRolling(true);

    const pool = getPool();
    let count = 0;
    const totalRolls = 18;

    const roll = () => {
      const item = pickRandom(pool);
      setRollingText(`${item.emoji} ${item.name}`);
      count++;

      if (count >= totalRolls) {
        const final = pickRandom(pool);
        setRolling(false);
        setResult(final);
        setShowConfetti(true);
        setHistory(prev => [final, ...prev].slice(0, 20));
        return;
      }

      const delay = 50 + count * 12;
      timerRef.current = setTimeout(roll, delay);
    };

    roll();
  }, [rolling, getPool]);

  const handleClearHistory = () => setHistory([]);

  const activeCount = getPool().length;

  return (
    <div className="app">
      <h1 className="app__title">周末抽签</h1>
      <p className="app__subtitle">随机选一个，告别选择困难</p>

      <div className="filter">
        <button
          className={`filter__btn ${selectedCategory === 'all' ? 'filter__btn--active' : ''}`}
          onClick={() => setSelectedCategory('all')}
        >
          全部 ({ALL_ACTIVITIES.length})
        </button>
        {CATEGORIES.map(c => (
          <button
            key={c.id}
            className={`filter__btn ${selectedCategory === c.id ? 'filter__btn--active' : ''}`}
            onClick={() => setSelectedCategory(c.id)}
          >
            {c.emoji} {c.name}
          </button>
        ))}
      </div>

      <div className="machine">
        {showConfetti && <Confetti />}
        <div className="machine__display">
          {rolling ? (
            <span className="machine__rolling">{rollingText}</span>
          ) : result ? (
            <div className="machine__result">
              <span className="machine__emoji">{result.emoji}</span>
              <span className="machine__name">{result.name}</span>
              <span className="machine__desc">{result.desc}</span>
              <span className="machine__category">{result.category}</span>
            </div>
          ) : (
            <span className="machine__idle">🎲</span>
          )}
        </div>

        <button
          className={`draw-btn ${result && !rolling ? 'draw-btn--result' : ''}`}
          onClick={handleDraw}
          disabled={rolling}
        >
          {rolling ? '抽签中...' : result ? '再来一次' : `开始抽签 (${activeCount}个活动)`}
        </button>
      </div>

      {history.length > 0 && (
        <div className="history">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span className="history__title">抽签记录</span>
            <button className="history__clear" onClick={handleClearHistory}>清空</button>
          </div>
          <div className="history__list">
            {history.map((item, i) => (
              <span key={i} className="history__tag">
                <span className="history__tag-emoji">{item.emoji}</span>
                {item.name}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}