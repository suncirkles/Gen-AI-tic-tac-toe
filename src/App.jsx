import React, { useState, useCallback } from 'react';
import { X, Circle, RotateCcw } from 'lucide-react';

const Square = ({ value, onClick, isWinner }) => {
  return (
    <button
      className={`square ${isWinner ? 'winner' : ''}`}
      onClick={onClick}
      disabled={value !== null}
    >
      {value === 'X' && <X size={48} strokeWidth={3} className="icon-x" />}
      {value === 'O' && <Circle size={40} strokeWidth={4} className="icon-o" />}
    </button>
  );
};

const App = () => {
  const [squares, setSquares] = useState(Array(9).fill(null));
  const [xIsNext, setXIsNext] = useState(true);
  const [scores, setScores] = useState(() => {
    const saved = localStorage.getItem('ttt-scores');
    return saved ? JSON.parse(saved) : { X: 0, O: 0, Draws: 0 };
  });
  const [notification, setNotification] = useState(null);

  const pithyMessages = {
    X: ["X absolute-ly crushed it!", "X-treme victory!", "X marks the spectacular spot!", "The Empire of X strikes back!"],
    O: ["O-mg, what a play!", "Original winner: O!", "O-utstanding performance!", "O-bliterated the competition!"],
    Draw: ["A stalemate! Great minds think alike.", "It's a tie! Both of you are too good.", "Deadlock! Try again?", "Perfectly balanced, as all things should be."]
  };

  const calculateWinner = (squares) => {
    const lines = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8],
      [0, 3, 6], [1, 4, 7], [2, 5, 8],
      [0, 4, 8], [2, 4, 6],
    ];
    for (let i = 0; i < lines.length; i++) {
      const [a, b, c] = lines[i];
      if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
        return { winner: squares[a], line: [a, b, c] };
      }
    }
    return null;
  };

  const winInfo = calculateWinner(squares);
  const winner = winInfo ? winInfo.winner : null;
  const isDraw = !winner && squares.every(sq => sq !== null);

  const handleClick = (i) => {
    if (squares[i] || winner) return;
    const nextSquares = squares.slice();
    nextSquares[i] = xIsNext ? 'X' : 'O';
    setSquares(nextSquares);

    const newWinInfo = calculateWinner(nextSquares);
    if (newWinInfo) {
      updateScore(newWinInfo.winner);
    } else if (nextSquares.every(sq => sq !== null)) {
      updateScore('Draw');
    } else {
      setXIsNext(!xIsNext);
    }
  };

  const updateScore = (type) => {
    const newScores = { ...scores, [type === 'Draw' ? 'Draws' : type]: scores[type === 'Draw' ? 'Draws' : type] + 1 };
    setScores(newScores);
    localStorage.setItem('ttt-scores', JSON.stringify(newScores));

    const messages = pithyMessages[type];
    setNotification({
      type,
      message: messages[Math.floor(Math.random() * messages.length)]
    });
  };

  const resetGame = () => {
    setSquares(Array(9).fill(null));
    setXIsNext(true);
    setNotification(null);
  };

  const resetScores = () => {
    const initial = { X: 0, O: 0, Draws: 0 };
    setScores(initial);
    localStorage.setItem('ttt-scores', JSON.stringify(initial));
  };

  let status;
  if (winner) {
    status = `Winner: ${winner}`;
  } else if (isDraw) {
    status = "Draw!";
  } else {
    status = `Turn: ${xIsNext ? 'X' : 'O'}`;
  }

  return (
    <div className="game-container">
      <h1 className="title">Tic Tac Toe</h1>

      <div className="status-bar">
        <span style={{ color: winner || isDraw ? '#f8fafc' : (xIsNext ? 'var(--accent-x)' : 'var(--accent-o)') }}>
          {status}
        </span>
        <div style={{ display: 'flex', gap: '8px' }}>
          <div style={{ padding: '4px 8px', borderRadius: '4px', background: xIsNext ? 'rgba(16, 185, 129, 0.1)' : 'transparent' }}>X</div>
          <div style={{ padding: '4px 8px', borderRadius: '4px', background: !xIsNext ? 'rgba(244, 63, 94, 0.1)' : 'transparent' }}>O</div>
        </div>
      </div>

      <div className="scoreboard">
        <div className="score-card">
          <div className="score-label">X Wins</div>
          <div className="score-value" style={{ color: 'var(--accent-x)' }}>{scores.X}</div>
        </div>
        <div className="score-card">
          <div className="score-label">Draws</div>
          <div className="score-value">{scores.Draws}</div>
        </div>
        <div className="score-card">
          <div className="score-label">O Wins</div>
          <div className="score-value" style={{ color: 'var(--accent-o)' }}>{scores.O}</div>
        </div>
      </div>

      <div className="grid">
        {squares.map((sq, i) => (
          <Square
            key={i}
            value={sq}
            onClick={() => handleClick(i)}
            isWinner={winInfo?.line.includes(i)}
          />
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
        <button className="reset-btn" onClick={resetGame}>
          <RotateCcw size={20} />
          Reset Game
        </button>
        <button className="reset-scores-btn" onClick={resetScores}>
          Clear All Scores
        </button>
      </div>

      {notification && (
        <div className="notification-overlay" onClick={resetGame}>
          <div className="notification-content">
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>
              {notification.type === 'X' && <X size={64} className="icon-x" />}
              {notification.type === 'O' && <Circle size={64} className="icon-o" />}
              {notification.type === 'Draw' && "🤝"}
            </div>
            <h2 className="notification-pithy">{notification.message}</h2>
            <button className="reset-btn" style={{ margin: '0 auto' }}>
              Play Again
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
