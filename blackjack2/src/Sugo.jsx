import React from 'react';
import './Sugo.css';

const Sugo = ({ onClose }) => {
  return (
    <div className="sugo-overlay" onClick={onClose}>
      <div className="sugo-modal" onClick={e => e.stopPropagation()}>
        <div className="sugo-header">
          <h2>
            <span className="pixel-question-large">?</span>
            BLACKJACK SÚGÓ
          </h2>
          <button className="close-button" onClick={onClose}>✕</button>
        </div>
        
        <div className="sugo-content">
          <div className="sugo-section">
            <h3>ALAPSZABÁLYOK</h3>
            <ul>
              <li>CÉL: 21, vagy minél közelebb, de nem túllépni</li>
              <li>Számozott lapok: névérték</li>
              <li>Képes lapok (J,Q,K): 10 pont</li>
              <li>Ász (A): 1 vagy 11 pont</li>
            </ul>
          </div>

          <div className="sugo-section">
            <h3>JÁTÉK MENETE</h3>
            <ul>
              <li>Tegyél tétet a zsetonokkal</li>
              <li>Minden játékos 2 lapot kap</li>
              <li>Bankár 1 lapot felfordítva mutat</li>
              <li>Sorban mindenki játszik</li>
            </ul>
          </div>

          <div className="sugo-section">
            <h3>VEZÉRLÉS</h3>
            <ul>
              <li>HÚZ - Új lap kérése</li>
              <li>MEGÁLL - Maradsz a lapjaiddal</li>
              <li>DUPLÁZ - Tét duplázása, egy lap</li>
            </ul>
          </div>

          <div className="sugo-section">
            <h3>NYEREMÉNYEK</h3>
            <ul>
              <li>BLACKJACK: 3:2</li>
              <li>GYŐZELEM: 1:1</li>
              <li>DÖNTETLEN: Visszakapod a téted</li>
              <li>VESZTÉS: Elveszted a téted</li>
            </ul>
          </div>

          <div className="sugo-section">
            <h3>BANKÁR</h3>
            <ul>
              <li>16-ig mindig húz</li>
              <li>17-től megáll</li>
              <li>Ha túllépi, mindenki nyer</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sugo;