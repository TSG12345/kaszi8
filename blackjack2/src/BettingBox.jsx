import React from 'react';
import './BettingBox.css';

const BettingBox = ({ playerId, onDrop, currentBet }) => {
  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const amount = parseInt(e.dataTransfer.getData('text/plain'));
    if (!isNaN(amount) && amount > 0) {
      onDrop(amount);
    }
  };

  return (
    <div
      className={`betting-box ${currentBet > 0 ? 'has-bet' : ''}`}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <div className="betting-box-content">
        {currentBet > 0 ? (
          <span className="bet-amount">{currentBet.toLocaleString()} Ft</span>
        ) : (
          <>
            <span className="bet-label">TÉT</span>
            <span className="bet-instruction">Húzd ide a zsetont</span>
          </>
        )}
      </div>
    </div>
  );
};

export default BettingBox;