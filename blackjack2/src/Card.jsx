import React from 'react';
import './Card.css';

const Card = ({ card, hidden }) => {
  if (hidden) {
    return (
      <div className="card hidden">
        <div className="card-back">🂠</div>
      </div>
    );
  }
  if (!card) return null;
  const isRed = card.suit === 'hearts' || card.suit === 'diamonds';
  return (
    <div className={`card ${isRed ? 'red' : 'black'}`}>
      <div className="card-corner top-left">
        <span className="card-value">{card.value}</span>
        <span className="card-suit">{card.suitSymbol}</span>
      </div>
      <div className="card-center">
        <span className="big-suit">{card.suitSymbol}</span>
      </div>
      <div className="card-corner bottom-right">
        <span className="card-value">{card.value}</span>
        <span className="card-suit">{card.suitSymbol}</span>
      </div>
    </div>
  );
};

export default Card;