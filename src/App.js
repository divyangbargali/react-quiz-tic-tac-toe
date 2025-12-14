import React, { useState, useEffect } from 'react';
import { reactQuestions } from './reactQuestions';
import './App.css';

const App = () => {
  const [board, setBoard] = useState(Array(9).fill(null));
  const [currentPlayer, setCurrentPlayer] = useState('X');
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [gameOver, setGameOver] = useState(false);
  const [winner, setWinner] = useState(null);
  const [usedQuestions, setUsedQuestions] = useState([]);
  const [canPlaceSymbol, setCanPlaceSymbol] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [showResult, setShowResult] = useState(false);

  useEffect(() => {
    getRandomQuestion();
  }, []);

  const getRandomQuestion = () => {
    const availableQuestions = reactQuestions.filter(q => !usedQuestions.includes(q.id));
    if (availableQuestions.length === 0) {
      setUsedQuestions([]);
      setCurrentQuestion(reactQuestions[Math.floor(Math.random() * reactQuestions.length)]);
    } else {
      const randomQuestion = availableQuestions[Math.floor(Math.random() * availableQuestions.length)];
      setCurrentQuestion(randomQuestion);
    }
    setSelectedAnswer(null);
    setShowResult(false);
  };

  const checkWinner = (squares) => {
    const lines = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8],
      [0, 3, 6], [1, 4, 7], [2, 5, 8],
      [0, 4, 8], [2, 4, 6]
    ];
    
    for (let line of lines) {
      const [a, b, c] = line;
      if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
        return squares[a];
      }
    }
    return null;
  };

  const handleAnswerClick = (answerIndex) => {
    if (selectedAnswer !== null || gameOver) return;
    
    setSelectedAnswer(answerIndex);
    setShowResult(true);
    
    if (answerIndex === currentQuestion.correctAnswerIndex) {
      setCanPlaceSymbol(true);
      setUsedQuestions([...usedQuestions, currentQuestion.id]);
    } else {
      setTimeout(() => {
        setCurrentPlayer(currentPlayer === 'X' ? 'O' : 'X');
        getRandomQuestion();
        setCanPlaceSymbol(false);
      }, 1500);
    }
  };

  const handleCellClick = (index) => {
    if (board[index] || !canPlaceSymbol || gameOver) return;

    const newBoard = [...board];
    newBoard[index] = currentPlayer;
    setBoard(newBoard);

    const gameWinner = checkWinner(newBoard);
    if (gameWinner) {
      setWinner(gameWinner);
      setGameOver(true);
    } else if (newBoard.every(cell => cell !== null)) {
      setGameOver(true);
      setWinner('Draw');
    } else {
      setCurrentPlayer(currentPlayer === 'X' ? 'O' : 'X');
      getRandomQuestion();
    }
    
    setCanPlaceSymbol(false);
  };

  const resetGame = () => {
    setBoard(Array(9).fill(null));
    setCurrentPlayer('X');
    setGameOver(false);
    setWinner(null);
    setUsedQuestions([]);
    setCanPlaceSymbol(false);
    setSelectedAnswer(null);
    setShowResult(false);
    getRandomQuestion();
  };

  const renderCell = (index) => (
    <div
      key={index}
      className={`cell ${canPlaceSymbol && !board[index] ? 'clickable' : ''}`}
      onClick={() => handleCellClick(index)}
    >
      {board[index]}
    </div>
  );

  if (gameOver && winner !== 'Draw') {
    return (
      <div className="app">
        <div className="winner-screen">
          <div className="winner-content">
            <h1 className="winner-title">🎉 Game Over! 🎉</h1>
            <div className="winner-announcement">
              <span className="winner-text">Player {winner} Wins!</span>
            </div>
            <div className="winner-symbol">{winner}</div>
            <button className="play-again-btn" onClick={resetGame}>
              Play Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (gameOver && winner === 'Draw') {
    return (
      <div className="app">
        <div className="winner-screen">
          <div className="winner-content">
            <h1 className="winner-title">🤝 It's a Draw! 🤝</h1>
            <div className="winner-announcement">
              <span className="winner-text">Good Game!</span>
            </div>
            <button className="play-again-btn" onClick={resetGame}>
              Play Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <div className="game-container">
        <div className="left-section">
          <h1>React Quiz Tic-Tac-Toe</h1>
          
          <div className="players-info">
            <div className={`player ${currentPlayer === 'X' ? 'active' : ''}`}>
              Player X
            </div>
            <div className={`player ${currentPlayer === 'O' ? 'active' : ''}`}>
              Player O
            </div>
          </div>

          <div className="game-status">
            Player {currentPlayer}'s Turn
            {canPlaceSymbol && <span className="place-symbol"> - Click a cell!</span>}
          </div>

          <div className="board">
            {Array(9).fill(null).map((_, index) => renderCell(index))}
          </div>

          <button className="reset-btn" onClick={resetGame}>
            New Game
          </button>
        </div>

        <div className="right-section">
          <div className="question-panel">
            {currentQuestion && (
              <>
                <h3>Question:</h3>
                <p className="question-text">{currentQuestion.question}</p>
                
                <div className="options">
                  {currentQuestion.options.map((option, index) => (
                    <button
                      key={index}
                      className={`option-btn ${
                        selectedAnswer === index
                          ? index === currentQuestion.correctAnswerIndex
                            ? 'correct'
                            : 'incorrect'
                          : showResult && index === currentQuestion.correctAnswerIndex
                          ? 'correct'
                          : ''
                      }`}
                      onClick={() => handleAnswerClick(index)}
                      disabled={selectedAnswer !== null}
                    >
                      {option}
                    </button>
                  ))}
                </div>

                {showResult && (
                  <div className="result-message">
                    {selectedAnswer === currentQuestion.correctAnswerIndex
                      ? '✅ Correct! Click a cell to place your symbol.'
                      : '❌ Wrong answer. Turn switches to next player.'}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;