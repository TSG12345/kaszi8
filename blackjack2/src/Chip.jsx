import React from 'react';
import './Chip.css';

const Chip = ({ value, selected, onClick }) => {
  return (
    <div className={`chip ${selected ? 'selected' : ''}`} onClick={onClick}>
      <div className="chip-inner">
        <span className="chip-value">{value}</span>
        <span className="chip-currency">Ft</span>
      </div>
    </div>
  );
};

export default Chip;