import React, { useState, useEffect, useRef, useCallback } from 'react';
import Card from './Card';
import Chip from './Chip';
import './BlackjackTable.css';

// 52 lapos pakli
const SUITS = [
  { name: 'hearts', symbol: '♥', color: 'red' },
  { name: 'diamonds', symbol: '♦', color: 'red' },
  { name: 'clubs', symbol: '♣', color: 'black' },
  { name: 'spades', symbol: '♠', color: 'black' },
];

const VALUES = [
  { value: 'A', points: 11 },
  { value: '2', points: 2 },
  { value: '3', points: 3 },
  { value: '4', points: 4 },
  { value: '5', points: 5 },
  { value: '6', points: 6 },
  { value: '7', points: 7 },
  { value: '8', points: 8 },
  { value: '9', points: 9 },
  { value: '10', points: 10 },
  { value: 'J', points: 10 },
  { value: 'Q', points: 10 },
  { value: 'K', points: 10 },
];

function buildDeck() {
  const deck = [];
  for (let suit of SUITS) {
    for (let val of VALUES) {
      deck.push({
        id: `${val.value}-${suit.name}`,
        suit: suit.name,
        suitSymbol: suit.symbol,
        color: suit.color,
        value: val.value,
        points: val.points,
      });
    }
  }
  return deck;
}

function shuffle(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function BlackjackTable({ user, token, balance, onBalanceUpdate }) {
  const API = 'https://casino_ba.vizsgaremek.xyz';

  const deckRef = useRef(shuffle(buildDeck()));
  const discardPile = useRef([]);
  const usedCards = useRef(new Set());

  const [playerHands, setPlayerHands] = useState([]);
  const [dealerHand, setDealerHand] = useState([]);
  const [currentHandIndex, setCurrentHandIndex] = useState(0);
  const [gamePhase, setGamePhase] = useState('betting');
  const [message, setMessage] = useState('');
  const [resultAnimation, setResultAnimation] = useState(null);
  const [selectedChip, setSelectedChip] = useState(500);
  const [currentBet, setCurrentBet] = useState(0);
  const [insuranceBet, setInsuranceBet] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [showDealerCard, setShowDealerCard] = useState(false);

  const chipValues = [200, 500, 1000, 2000, 5000, 10000];
  const balanceBeforeRound = useRef(0);

  useEffect(() => {
    if (message || resultAnimation) {
      const t = setTimeout(() => {
        setMessage('');
        setResultAnimation(null);
      }, 2500);
      return () => clearTimeout(t);
    }
  }, [message, resultAnimation]);

  useEffect(() => {
    if (balance <= 0 && gamePhase === 'betting') setGameOver(true);
  }, [balance, gamePhase]);

  const drawCard = useCallback(() => {
    if (deckRef.current.length === 0) {
      if (discardPile.current.length === 0) {
        deckRef.current = shuffle(buildDeck());
      } else {
        deckRef.current = shuffle([...discardPile.current]);
        discardPile.current = [];
      }
      usedCards.current.clear();
    }
    const card = deckRef.current.pop();
    if (usedCards.current.has(card.id)) {
      discardPile.current.push(card);
      return drawCard();
    }
    usedCards.current.add(card.id);
    return card;
  }, []);

  const handValue = (cards) => {
    let sum = 0, aces = 0;
    cards.forEach(c => {
      if (c.value === 'A') { aces++; sum += 11; }
      else sum += c.points;
    });
    while (sum > 21 && aces > 0) { sum -= 10; aces--; }
    return sum;
  };

  // API hívás robusztus token ellenőrzéssel
  const apiCall = async (url, method, body) => {
    if (!token) throw new Error('Nincs token');
    const res = await fetch(url, {
      method,
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: body ? JSON.stringify(body) : undefined
    });
    if (!res.ok) {
      const err = await res.text();
      throw new Error(`${res.status} - ${err}`);
    }
    return res.json();
  };

  const updateBalanceAPI = async (amount) => {
    try {
      const data = await apiCall(`${API}/api/felhasznalok/${user.id}/egyenleg`, 'PUT', { osszeg: amount });
      onBalanceUpdate(data.egyenleg);
    } catch (err) {
      console.warn('Backend hiba, lokális egyenleg:', err.message);
    }
  };

  const saveGame = async (bet, win) => {
    try {
      await apiCall(`${API}/api/jatekok/mentes`, 'POST', {
        FelhasznaloId: user.id,
        JatekTipus: 'blackjack',
        Tet: bet,
        Nyeremeny: win,
        EgyenlegJatekElott: balanceBeforeRound.current,
        EgyenlegJatekUtan: balance + win - bet,
        Felhasznalo: null
      });
      console.log('💾 Blackjack mentve');
    } catch (err) {
      console.warn('Mentés hiba:', err.message);
    }
  };

  const placeBet = async (amount) => {
    if (gamePhase !== 'betting' || balance < amount) {
      if (balance < amount) setMessage('Nincs elég egyenleg!');
      return;
    }
    await updateBalanceAPI(-amount);
    setCurrentBet(prev => prev + amount);
  };

  const clearBet = async () => {
    if (currentBet > 0 && gamePhase === 'betting') {
      await updateBalanceAPI(currentBet);
      setCurrentBet(0);
    }
  };

  const deal = () => {
    if (currentBet <= 0) {
      setMessage('Tegyél fel tétet!');
      return;
    }
    balanceBeforeRound.current = balance;
    usedCards.current.clear();
    setShowDealerCard(false);

    const playerCards = [drawCard(), drawCard()];
    const dealerCards = [drawCard(), drawCard()];

    setPlayerHands([{ cards: playerCards, bet: currentBet, status: 'active' }]);
    setDealerHand(dealerCards);
    setCurrentHandIndex(0);
    setGamePhase('playing');

    if (dealerCards[0].value === 'A') {
      setGamePhase('insurance');
      setMessage('Biztosítás?');
    } else if (handValue(playerCards) === 21) {
      setMessage('BLACKJACK!');
      setGamePhase('dealerTurn');
      setTimeout(() => playDealerTurn(), 800);
    }
  };

  const buyInsurance = async () => {
    const amount = Math.floor(currentBet / 2);
    if (balance < amount) { setMessage('Nincs elég egyenleg!'); return; }
    await updateBalanceAPI(-amount);
    setInsuranceBet(amount);
    setGamePhase('playing');
    setMessage('Biztosítás megkötve.');
  };

  const declineInsurance = () => {
    setGamePhase('playing');
    setMessage('');
  };

  const hit = () => {
    if (gamePhase !== 'playing') return;
    const hands = [...playerHands];
    const hand = hands[currentHandIndex];
    const newCard = drawCard();
    hand.cards.push(newCard);
    const value = handValue(hand.cards);
    if (value > 21) {
      hand.status = 'busted';
      setPlayerHands(hands);
      setMessage('Túlütöttél!');
      nextHandOrDealer();
    } else if (value === 21) {
      hand.status = 'stood';
      setPlayerHands(hands);
      setMessage('21!');
      nextHandOrDealer();
    } else {
      setPlayerHands(hands);
    }
  };

  const stand = () => {
    if (gamePhase !== 'playing') return;
    const hands = [...playerHands];
    hands[currentHandIndex].status = 'stood';
    setPlayerHands(hands);
    nextHandOrDealer();
  };

  const doubleDown = async () => {
    if (gamePhase !== 'playing') return;
    const hand = playerHands[currentHandIndex];
    if (hand.cards.length !== 2) return;
    if (balance < hand.bet) { setMessage('Nincs elég egyenleg!'); return; }
    await updateBalanceAPI(-hand.bet);
    hand.bet *= 2;
    const newCard = drawCard();
    hand.cards.push(newCard);
    hand.status = 'stood';
    const value = handValue(hand.cards);
    setPlayerHands([...playerHands]);
    if (value > 21) {
      hand.status = 'busted';
      setMessage('Túlütöttél!');
    } else {
      setMessage('Dupláztál!');
    }
    nextHandOrDealer();
  };

  const splitHand = async () => {
    if (gamePhase !== 'playing') return;
    const hands = [...playerHands];
    const hand = hands[currentHandIndex];
    if (hand.cards.length !== 2 || hand.cards[0].value !== hand.cards[1].value) return;
    if (balance < hand.bet) { setMessage('Nincs elég egyenleg!'); return; }
    await updateBalanceAPI(-hand.bet);
    const hand1 = { cards: [hand.cards[0], drawCard()], bet: hand.bet, status: 'active' };
    const hand2 = { cards: [hand.cards[1], drawCard()], bet: hand.bet, status: 'active' };
    hands.splice(currentHandIndex, 1, hand1, hand2);
    setPlayerHands(hands);
    setMessage('Split!');
  };

  const nextHandOrDealer = () => {
    const hands = playerHands;
    for (let i = currentHandIndex + 1; i < hands.length; i++) {
      if (hands[i].status === 'active') {
        setCurrentHandIndex(i);
        return;
      }
    }
    setCurrentHandIndex(-1);
    setGamePhase('dealerTurn');
    setTimeout(() => playDealerTurn(), 700);
  };

  const playDealerTurn = () => {
    setShowDealerCard(true);
    let dHand = [...dealerHand];
    let dValue = handValue(dHand);
    const hitDealer = () => {
      if (dValue < 17) {
        const card = drawCard();
        dHand.push(card);
        setDealerHand([...dHand]);
        dValue = handValue(dHand);
        setTimeout(() => hitDealer(), 600);
      } else {
        endRound(dHand);
      }
    };
    hitDealer();
  };

  const endRound = async (finalDealerHand) => {
    const dealerValue = handValue(finalDealerHand);
    const dealerBJ = finalDealerHand.length === 2 && dealerValue === 21;
    let totalWin = 0;
    const hands = playerHands;
    let playerHasWin = false;
    let playerHasPush = false;

    hands.forEach(hand => {
      const playerValue = handValue(hand.cards);
      const playerBJ = hand.cards.length === 2 && playerValue === 21 && !hand.isSplit;
      let win = 0;
      if (hand.status === 'busted') {
        win = 0;
      } else if (dealerValue > 21) {
        win = hand.bet * 2;
        playerHasWin = true;
      } else if (playerBJ && !dealerBJ) {
        win = hand.bet + Math.floor(hand.bet * 1.5);
        playerHasWin = true;
      } else if (dealerBJ && !playerBJ) {
        win = 0;
      } else if (playerBJ && dealerBJ) {
        win = hand.bet;
        playerHasPush = true;
      } else if (playerValue > dealerValue) {
        win = hand.bet * 2;
        playerHasWin = true;
      } else if (playerValue < dealerValue) {
        win = 0;
      } else {
        win = hand.bet;
        playerHasPush = true;
      }
      totalWin += win;
    });

    if (insuranceBet > 0 && dealerBJ) {
      totalWin += insuranceBet * 2;
      playerHasWin = true;
    }

    const netChange = totalWin - currentBet * hands.length;
    if (totalWin > 0) {
      await updateBalanceAPI(totalWin);
    }

    const totalBet = hands.reduce((s, h) => s + h.bet, 0);
    await saveGame(totalBet, totalWin);

    if (totalWin > 0 || playerHasPush) {
      const winAmount = totalWin - totalBet;
      setResultAnimation(playerHasWin ? 'win' : 'push');
      if (playerHasPush && winAmount === 0) {
        setMessage('Döntetlen (+0 Ft)');
      } else {
        setMessage(`Nyertél: +${totalWin.toLocaleString()} Ft`);
      }
    } else {
      setResultAnimation('lose');
      setMessage('Vesztettél!');
    }

    discardPile.current.push(...finalDealerHand, ...hands.flatMap(h => h.cards));
    setPlayerHands([]);
    setDealerHand([]);
    setCurrentBet(0);
    setInsuranceBet(0);
    setGamePhase('betting');
    setShowDealerCard(false);
    if (balance + netChange <= 0) setGameOver(true);
  };

  const canSplit = () => {
    if (gamePhase !== 'playing') return false;
    const hand = playerHands[currentHandIndex];
    return hand && hand.cards.length === 2 && hand.cards[0].value === hand.cards[1].value && balance >= hand.bet;
  };

  const canDouble = () => {
    if (gamePhase !== 'playing') return false;
    const hand = playerHands[currentHandIndex];
    return hand && hand.cards.length === 2 && balance >= hand.bet;
  };

  const newGame = () => {
    deckRef.current = shuffle(buildDeck());
    discardPile.current = [];
    usedCards.current.clear();
    setPlayerHands([]);
    setDealerHand([]);
    setCurrentBet(0);
    setGamePhase('betting');
    setGameOver(false);
    setShowDealerCard(false);
  };

  if (!user || !token) return null;

  return (
    <div className="blackjack-container">
      <div className="bj-header">
        <span className="bj-title">♠ BLACKJACK ♣</span>
        <span className="bj-user">👤 {user.nev} | {balance.toLocaleString()} Ft</span>
        <button className="exit-btn" onClick={() => window.location.href = 'https://casino_fr_fo.vizsgaremek.xyz'}>Kilépés</button>
      </div>

      <div className="bj-table">
        <div className="dealer-area">
          <h3>Bankár</h3>
          <div className="cards">
            {dealerHand.map((c, i) => (
              <Card key={c.id} card={c} hidden={i === 1 && !showDealerCard} />
            ))}
          </div>
          {showDealerCard && dealerHand.length > 0 && (
            <div className="hand-value">{handValue(dealerHand)}</div>
          )}
        </div>

        <div className="player-area">
          <h3>Te</h3>
          {playerHands.map((hand, idx) => (
            <div key={idx} className={`player-hand ${idx === currentHandIndex ? 'active' : ''} ${hand.status}`}>
              <div className="cards">
                {hand.cards.map((c, i) => <Card key={c.id} card={c} />)}
              </div>
              <div className="hand-info">
                <span className="value">{handValue(hand.cards)}</span>
                {hand.bet > 0 && <span className="bet">Tét: {hand.bet} Ft</span>}
                {hand.status === 'busted' && <span className="bust">BUST</span>}
              </div>
            </div>
          ))}
        </div>
      </div>

      {gamePhase === 'betting' && !gameOver && (
        <div className="betting-area">
          <div className="chip-selector">
            {chipValues.map(v => (
              <Chip key={v} value={v} selected={selectedChip === v} onClick={() => setSelectedChip(v)} />
            ))}
          </div>
          <div className="bet-controls">
            <span className="bet-display">Tét: {currentBet} Ft</span>
            <button onClick={() => placeBet(selectedChip)} disabled={balance < selectedChip}>+</button>
            <button onClick={clearBet} disabled={currentBet === 0}>Törlés</button>
          </div>
          <button className="deal-btn" onClick={deal} disabled={currentBet <= 0}>OSZTÁS</button>
        </div>
      )}

      {gamePhase === 'insurance' && (
        <div className="insurance-popup">
          <p>Biztosítás? ({Math.floor(currentBet / 2)} Ft)</p>
          <button onClick={buyInsurance}>Igen</button>
          <button onClick={declineInsurance}>Nem</button>
        </div>
      )}

      {gamePhase === 'playing' && (
        <div className="actions">
          <button onClick={hit}>Húz</button>
          <button onClick={stand}>Megáll</button>
          <button onClick={doubleDown} disabled={!canDouble()}>Dupláz</button>
          <button onClick={splitHand} disabled={!canSplit()}>Split</button>
        </div>
      )}

      {gameOver && (
        <div className="gameover">
          <h2>GAME OVER</h2>
          <button onClick={newGame}>Új játék</button>
        </div>
      )}

      {(message || resultAnimation) && (
        <div className={`result-animation ${resultAnimation || ''}`}>
          <span className="result-text">
            {resultAnimation === 'win' && '🎉 NYERTÉL! 🎉'}
            {resultAnimation === 'lose' && '💔 VESZTETTÉL 💔'}
            {resultAnimation === 'push' && '🤝 DÖNTETLEN 🤝'}
          </span>
          {message && <span className="result-message">{message}</span>}
        </div>
      )}
    </div>
  );
}

export default BlackjackTable;