import React, { useState, useEffect } from 'react';
import './App.css';
import BlackjackTable from './components/BlackjackTable';

function App() {
  const [gameState, setGameState] = useState({
    playerChips: 10000,
    currentBet: 0,
    gameStatus: 'betting', // betting, playing, dealerTurn, gameOver
    handId: 0
  });

  return (
    <div className="App">
      <div className="casino-container">
        <div className="header">
          <h1>🎰 ADVANCED BLACKJACK 🎰</h1>
          <div className="chips-total">
            <span>Your Chips: </span>
            <span className="chips-amount">{gameState.playerChips.toLocaleString()} Ft</span>
          </div>
        </div>
        <BlackjackTable 
          gameState={gameState}
          setGameState={setGameState}
        />
      </div>
    </div>
  );
}

export default App;