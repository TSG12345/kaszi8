// src/components/DoubleDice.jsx
import React, { useState, useEffect, useRef } from 'react';
import './DoubleDice.css';

const DoubleDice = ({ user, token, balance, onBalanceUpdate }) => {
  
  // Ellenőrizzük, hogy be van-e jelentkezve a felhasználó
  useEffect(() => {
    if (!user || !token) {
      window.location.href = 'https://casino_fr_fo.vizsgaremek.xyz/auth';
    }
  }, [user, token]);

  // MINDEN HOOK-OT IDE KELL TENNI, A FELTÉTELES RETURN ELÉ!
  const [gameState, setGameState] = useState({
    tetSorankent: 20,
    aktivNyerovonalak: 5,
    ossztet: 100,
    utolsoNyeremeny: 0,
    osszPorgesek: 0,
    porgesFolyamatban: false,
    tartottDobogok: [false, false, false],
    autoplay: false,
    autoplayPorgesek: 0,
    jelenlegiSzimbolumok: [
      ['🍒', '🍋', '🍊'],
      ['🍉', '🍇', '🍈'],
      ['🔔', '7️⃣', '🎲']
    ],
    kockaFunkcioAktiv: false,
    ingyenesPorgesek: 0,
    jelenlegiGlowingKocka: 0
  });

  const [gameClock, setGameClock] = useState(0);
  const [activeWinningLines, setActiveWinningLines] = useState([]);
  const [winningSymbols, setWinningSymbols] = useState([]);
  const [diceGlowing, setDiceGlowing] = useState(Array(6).fill(false));
  const [diceResult, setDiceResult] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  
  const spinTimeoutRef = useRef(null);
  const diceGlowIntervalRef = useRef(null);
  const clockIntervalRef = useRef(null);
  
  // Számlálók a nyerési ciklushoz
  const spinsSinceLastWin = useRef(0);
  const hasGuaranteedWinThisCycle = useRef(false);

  // Dinamikus API_BASE – ha localhost, akkor helyi, egyébként is (mert a backend a gépeden fut)
const API_BASE = 'https://casino_ba.vizsgaremek.xyz';
  const CONFIG = {
    symbols: ['🍒', '🍋', '🍊', '🍉', '🍇', '🍈', '🔔', '7️⃣', '🎲'],
    payouts: {
      '🍒': 2,
      '🍋': 3,
      '🍊': 4,
      '🍉': 5,
      '🍇': 8,
      '🍈': 10,
      '🔔': 20,
      '7️⃣': 50,
      '🎲': 0
    },
    paylines: [
      { neve: "Felső sor", poziciok: [[0,0], [1,0], [2,0]] },
      { neve: "Középső sor", poziciok: [[0,1], [1,1], [2,1]] },
      { neve: "Alsó sor", poziciok: [[0,2], [1,2], [2,2]] },
      { neve: "Átló lefelé", poziciok: [[0,0], [1,1], [2,2]] },
      { neve: "Átló felfelé", poziciok: [[0,2], [1,1], [2,0]] }
    ],
    currency: 'FT'
  };

  // Clock effect
  useEffect(() => {
    clockIntervalRef.current = setInterval(() => {
      setGameClock(prev => prev + 1);
    }, 1000);

    return () => {
      if (clockIntervalRef.current) {
        clearInterval(clockIntervalRef.current);
      }
    };
  }, []);

  // Cleanup timeouts on unmount
  useEffect(() => {
    return () => {
      if (spinTimeoutRef.current) {
        clearTimeout(spinTimeoutRef.current);
      }
      if (diceGlowIntervalRef.current) {
        clearInterval(diceGlowIntervalRef.current);
      }
    };
  }, []);

  // API hívás az egyenleg frissítéséhez
  const updateBalanceAPI = async (amount) => {
    try {
      console.log('💰 Egyenleg frissítése:', amount, 'Ft');
      const res = await fetch(`${API_BASE}/api/felhasznalok/${user.id}/egyenleg`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ osszeg: amount })
      });
      
      if (!res.ok) {
        const errorText = await res.text();
        console.error('❌ Egyenleg frissítési hiba:', errorText);
        throw new Error(errorText || 'Egyenleg frissítése sikertelen');
      }
      
      const data = await res.json();
      console.log('✅ Egyenleg frissítve, új egyenleg:', data.egyenleg);
      return data.egyenleg;
    } catch (error) {
      console.error('❌ API hiba:', error);
      throw error;
    }
  };

  // Játék mentése API hívás - FELHASZNALO OBJEKTUM NÉLKÜL
  const saveGameResult = async (bet, win, balanceBefore, balanceAfter) => {
    try {
      const gameData = {
        FelhasznaloId: parseInt(user.id),
        JatekTipus: 'dice',
        Tet: parseInt(bet),
        Nyeremeny: parseInt(win),
        EgyenlegJatekElott: parseInt(balanceBefore),
        EgyenlegJatekUtan: parseInt(balanceAfter),
        Nyerovonalak: gameState.aktivNyerovonalak
      };
      
      console.log('📤 Játék mentése...');
      
      const res = await fetch(`${API_BASE}/api/jatekok/mentes`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(gameData)
      });
      
      if (res.ok) {
        console.log('✅ Játék eredmény elmentve!');
      } else {
        const error = await res.text();
        console.error('❌ Játék mentése sikertelen!', error);
      }
    } catch (error) {
      console.error('❌ Játék mentése sikertelen:', error);
    }
  };

  const formatTime = () => {
    const hours = Math.floor(gameClock / 3600).toString().padStart(2, '0');
    const minutes = Math.floor((gameClock % 3600) / 60).toString().padStart(2, '0');
    const seconds = (gameClock % 60).toString().padStart(2, '0');
    return `${hours}:${minutes}:${seconds}`;
  };

  const tetValtoztatas = (osszeg) => {
    if (gameState.porgesFolyamatban || gameState.kockaFunkcioAktiv) return;
    
    const ujTet = gameState.tetSorankent + osszeg;
    
    if (ujTet >= 10 && ujTet <= 200) {
      setGameState(prev => ({
        ...prev,
        tetSorankent: ujTet,
        ossztet: ujTet * prev.aktivNyerovonalak
      }));
    }
  };

  const togglePayline = (lineNum) => {
    if (gameState.porgesFolyamatban || gameState.kockaFunkcioAktiv) return;
    
    const paylineElement = document.querySelector(`.payline-number[data-line="${lineNum}"]`);
    if (paylineElement) {
      paylineElement.classList.toggle('active');
    }
    
    const newActiveCount = document.querySelectorAll('.payline-number.active').length;
    setGameState(prev => ({
      ...prev,
      aktivNyerovonalak: newActiveCount,
      ossztet: prev.tetSorankent * newActiveCount
    }));
  };

  const clearHighlights = () => {
    setActiveWinningLines([]);
    setWinningSymbols([]);
  };

  const startSpinning = () => {
    const spinningReels = document.querySelectorAll('.reel:not(.held-reel)');
    spinningReels.forEach(reel => reel.classList.add('spinning'));
  };

  const stopSpinning = () => {
    document.querySelectorAll('.reel').forEach(reel => {
      reel.classList.remove('spinning');
    });
  };

  // JAVÍTOTT generateNewSymbolsOnly - NEM AD FOLYAMATOS NYEREMÉNYT
  const generateNewSymbolsOnly = () => {
    // Teljesen új, üres szimbólum tömb
    const newSymbols = [
      [null, null, null],
      [null, null, null],
      [null, null, null]
    ];
    
    // Növeljük a számlálót
    spinsSinceLastWin.current++;
    
    // ALAPÉRTELMEZETTEN ALACSONY NYERÉSI ESÉLY (5%)
    let shouldWin = Math.random() < 0.05;
    
    // Ha már 9 pörgetés óta nem nyert, akkor GARANTÁLTAN nyer
    if (spinsSinceLastWin.current >= 9 && !hasGuaranteedWinThisCycle.current) {
      shouldWin = true;
      hasGuaranteedWinThisCycle.current = true;
      console.log('🎰 GARANTÁLT NYEREMÉNY - 9 pörgetés óta nem nyert!');
    }
    
    if (shouldWin) {
      console.log('🎰 NYERŐ PÖRGETÉS! Számláló:', spinsSinceLastWin.current);
      
      // CSAK KIS NYEREMÉNYEK (2x, 3x, 4x)
      const smallWinSymbols = ['🍒', '🍋', '🍊'];
      const winningSymbol = smallWinSymbols[Math.floor(Math.random() * smallWinSymbols.length)];
      
      // Véletlen nyerővonal
      const selectedPayline = Math.floor(Math.random() * gameState.aktivNyerovonalak);
      const paylinePositions = CONFIG.paylines[selectedPayline].poziciok;
      
      // Csak a kiválasztott vonalra helyezzük a nyerő szimbólumot
      for (let i = 0; i < 3; i++) {
        const [reel, row] = paylinePositions[i];
        newSymbols[reel][row] = winningSymbol;
      }
      
      console.log(`🎰 Nyeremény: ${winningSymbol} (${CONFIG.payouts[winningSymbol]}x) a ${selectedPayline + 1}. vonalon`);
    }
    
    // Töltsük fel az összes többi pozíciót véletlenszerűen
    for (let reel = 0; reel < 3; reel++) {
      if (!gameState.tartottDobogok[reel]) {
        for (let row = 0; row < 3; row++) {
          if (!newSymbols[reel][row]) {
            const randomIndex = Math.floor(Math.random() * CONFIG.symbols.length);
            newSymbols[reel][row] = CONFIG.symbols[randomIndex];
          }
        }
      } else {
        // Ha a tárcsa tartva van, megtartjuk az előző szimbólumokat
        for (let row = 0; row < 3; row++) {
          newSymbols[reel][row] = gameState.jelenlegiSzimbolumok[reel][row];
        }
      }
    }
    
    return newSymbols;
  };

  const checkForWinsWithSymbols = (symbols) => {
    let totalWin = 0;
    const winningLines = [];
    const newWinningSymbols = [];

    const payline1El = document.querySelector(`.payline-number[data-line="1"]`);
    if (payline1El?.classList.contains('active')) {
      const szimbolumok = [symbols[0][0], symbols[1][0], symbols[2][0]];
      
      if (szimbolumok[0] === szimbolumok[1] && szimbolumok[1] === szimbolumok[2]) {
        if (szimbolumok[0] !== '🎲') {
          const szorzo = CONFIG.payouts[szimbolumok[0]] || 0;
          const nyeremeny = szorzo * gameState.tetSorankent;
          totalWin += nyeremeny;
          winningLines.push(0);
          
          newWinningSymbols.push({ reel: 0, row: 1 });
          newWinningSymbols.push({ reel: 1, row: 1 });
          newWinningSymbols.push({ reel: 2, row: 1 });
        }
      }
    }

    const payline2El = document.querySelector(`.payline-number[data-line="2"]`);
    if (payline2El?.classList.contains('active')) {
      const szimbolumok = [symbols[0][1], symbols[1][1], symbols[2][1]];
      
      if (szimbolumok[0] === szimbolumok[1] && szimbolumok[1] === szimbolumok[2]) {
        if (szimbolumok[0] !== '🎲') {
          const szorzo = CONFIG.payouts[szimbolumok[0]] || 0;
          const nyeremeny = szorzo * gameState.tetSorankent;
          totalWin += nyeremeny;
          winningLines.push(1);
          
          newWinningSymbols.push({ reel: 0, row: 2 });
          newWinningSymbols.push({ reel: 1, row: 2 });
          newWinningSymbols.push({ reel: 2, row: 2 });
        }
      }
    }

    const payline3El = document.querySelector(`.payline-number[data-line="3"]`);
    if (payline3El?.classList.contains('active')) {
      const szimbolumok = [symbols[0][2], symbols[1][2], symbols[2][2]];
      
      if (szimbolumok[0] === szimbolumok[1] && szimbolumok[1] === szimbolumok[2]) {
        if (szimbolumok[0] !== '🎲') {
          const szorzo = CONFIG.payouts[szimbolumok[0]] || 0;
          const nyeremeny = szorzo * gameState.tetSorankent;
          totalWin += nyeremeny;
          winningLines.push(2);
          
          newWinningSymbols.push({ reel: 0, row: 3 });
          newWinningSymbols.push({ reel: 1, row: 3 });
          newWinningSymbols.push({ reel: 2, row: 3 });
        }
      }
    }

    const payline4El = document.querySelector(`.payline-number[data-line="4"]`);
    if (payline4El?.classList.contains('active')) {
      const szimbolumok = [symbols[0][0], symbols[1][1], symbols[2][2]];
      
      if (szimbolumok[0] === szimbolumok[1] && szimbolumok[1] === szimbolumok[2]) {
        if (szimbolumok[0] !== '🎲') {
          const szorzo = CONFIG.payouts[szimbolumok[0]] || 0;
          const nyeremeny = szorzo * gameState.tetSorankent;
          totalWin += nyeremeny;
          winningLines.push(3);
          
          newWinningSymbols.push({ reel: 0, row: 1 });
          newWinningSymbols.push({ reel: 1, row: 2 });
          newWinningSymbols.push({ reel: 2, row: 3 });
        }
      }
    }

    const payline5El = document.querySelector(`.payline-number[data-line="5"]`);
    if (payline5El?.classList.contains('active')) {
      const szimbolumok = [symbols[0][2], symbols[1][1], symbols[2][0]];
      
      if (szimbolumok[0] === szimbolumok[1] && szimbolumok[1] === szimbolumok[2]) {
        if (szimbolumok[0] !== '🎲') {
          const szorzo = CONFIG.payouts[szimbolumok[0]] || 0;
          const nyeremeny = szorzo * gameState.tetSorankent;
          totalWin += nyeremeny;
          winningLines.push(4);
          
          newWinningSymbols.push({ reel: 0, row: 3 });
          newWinningSymbols.push({ reel: 1, row: 2 });
          newWinningSymbols.push({ reel: 2, row: 1 });
        }
      }
    }

    return { totalWin, winningLines, newWinningSymbols };
  };

  const checkForFeaturesWithSymbols = (symbols) => {
    const falsoSor = [symbols[0][0], symbols[1][0], symbols[2][0]];
    if (falsoSor[0] === '🎲' && falsoSor[1] === '🎲' && falsoSor[2] === '🎲') return true;

    const kozepsoSor = [symbols[0][1], symbols[1][1], symbols[2][1]];
    if (kozepsoSor[0] === '🎲' && kozepsoSor[1] === '🎲' && kozepsoSor[2] === '🎲') return true;

    const alsoSor = [symbols[0][2], symbols[1][2], symbols[2][2]];
    if (alsoSor[0] === '🎲' && alsoSor[1] === '🎲' && alsoSor[2] === '🎲') return true;

    const atloLefele = [symbols[0][0], symbols[1][1], symbols[2][2]];
    if (atloLefele[0] === '🎲' && atloLefele[1] === '🎲' && atloLefele[2] === '🎲') return true;

    const atloFelfele = [symbols[0][2], symbols[1][1], symbols[2][0]];
    if (atloFelfele[0] === '🎲' && atloFelfele[1] === '🎲' && atloFelfele[2] === '🎲') return true;

    return false;
  };

  const triggerDiceFeature = () => {
    setGameState(prev => ({ ...prev, kockaFunkcioAktiv: true }));
    setDiceResult("Nyomd meg a STOP gombot a kocka megállításához!");
    startDiceGlow();
  };

  const startDiceGlow = () => {
    let currentGlowIndex = 0;
    
    if (diceGlowIntervalRef.current) {
      clearInterval(diceGlowIntervalRef.current);
    }

    diceGlowIntervalRef.current = setInterval(() => {
      setDiceGlowing(prev => {
        const newGlowing = Array(6).fill(false);
        newGlowing[currentGlowIndex] = true;
        currentGlowIndex = (currentGlowIndex + 1) % 6;
        setGameState(prevState => ({
          ...prevState,
          jelenlegiGlowingKocka: currentGlowIndex
        }));
        return newGlowing;
      });
    }, 100);
  };

  const stopDiceGlow = () => {
    if (!gameState.kockaFunkcioAktiv) return;

    if (diceGlowIntervalRef.current) {
      clearInterval(diceGlowIntervalRef.current);
      diceGlowIntervalRef.current = null;
    }

    const aktualisKockaIndex = gameState.jelenlegiGlowingKocka;
    const vegsoKockaErtek = aktualisKockaIndex === 0 ? 6 : aktualisKockaIndex;
    
    setGameState(prev => ({ ...prev, ingyenesPorgesek: vegsoKockaErtek }));
    
    const newGlowing = Array(6).fill(false);
    newGlowing[vegsoKockaErtek - 1] = true;
    setDiceGlowing(newGlowing);
    setDiceResult(`Nyertél ${vegsoKockaErtek} ingyenes pörgetést! Nyomd meg a COLLECT gombot!`);
  };

  const collectDiceWinnings = () => {
    setGameState(prev => ({ ...prev, kockaFunkcioAktiv: false }));
    setDiceGlowing(Array(6).fill(false));
    setDiceResult('');
    
    if (gameState.ingyenesPorgesek > 0) {
      alert(`${gameState.ingyenesPorgesek} ingyenes pörgetés indul! (Demo mód)`);
      setGameState(prev => ({ ...prev, ingyenesPorgesek: 0 }));
    }
  };

  const spin = async () => {
    if (gameState.porgesFolyamatban || gameState.kockaFunkcioAktiv || isProcessing) return;

    if (balance < gameState.ossztet) {
      alert("Nincs elég kredit! Kérjük, fizessen be vagy csökkentse a tétet.");
      return;
    }

    if (gameState.aktivNyerovonalak === 0) {
      alert("Kérjük, aktiváljon legalább egy nyerővonalat!");
      return;
    }

    setIsProcessing(true);
    
    const balanceBefore = balance;
    console.log('🎮 JÁTÉK KEZDÉSE - Egyenleg:', balanceBefore, 'Tét:', gameState.ossztet);

    try {
      const newBalance = await updateBalanceAPI(-gameState.ossztet);
      onBalanceUpdate(newBalance);
      
      setGameState(prev => ({
        ...prev,
        porgesFolyamatban: true,
        osszPorgesek: prev.osszPorgesek + 1
      }));

      clearHighlights();
      startSpinning();

      spinTimeoutRef.current = setTimeout(async () => {
        const newSymbols = generateNewSymbolsOnly();
        const winResult = checkForWinsWithSymbols(newSymbols);
        const isBonus = checkForFeaturesWithSymbols(newSymbols);
        
        // HA VOLT NYEREMÉNY, NULLÁZZUK A SZÁMLÁLÓT ÉS A CIKLUST
        if (winResult.totalWin > 0) {
          spinsSinceLastWin.current = 0;
          hasGuaranteedWinThisCycle.current = false;
          console.log('🎉 NYERTÉL! Számláló nullázva.');
          
          try {
            const updatedBalance = await updateBalanceAPI(winResult.totalWin);
            onBalanceUpdate(updatedBalance);
          } catch (error) {
            console.error('Nyeremény jóváírása sikertelen:', error);
          }
        } else {
          console.log('😢 Nem nyertél. Számláló:', spinsSinceLastWin.current);
        }
        
        // Játék mentése
        const balanceAfter = balance - gameState.ossztet + winResult.totalWin;
        await saveGameResult(gameState.ossztet, winResult.totalWin, balanceBefore, balanceAfter);
        
        setGameState(prev => ({
          ...prev,
          jelenlegiSzimbolumok: newSymbols,
          utolsoNyeremeny: winResult.totalWin,
          porgesFolyamatban: false,
          tartottDobogok: winResult.totalWin > 0 ? [false, false, false] : prev.tartottDobogok
        }));
        
        setActiveWinningLines(winResult.winningLines);
        setWinningSymbols(winResult.newWinningSymbols);
        
        if (isBonus) {
          triggerDiceFeature();
        }
        
        setTimeout(() => {
          setActiveWinningLines([]);
          setWinningSymbols([]);
        }, 3000);
        
        stopSpinning();
        setIsProcessing(false);

        if (gameState.autoplay && gameState.autoplayPorgesek > 0) {
          setGameState(prev => ({
            ...prev,
            autoplayPorgesek: prev.autoplayPorgesek - 1
          }));

          if (balance >= gameState.ossztet) {
            spinTimeoutRef.current = setTimeout(spin, 1500);
          } else {
            toggleAutoplay();
            setIsProcessing(false);
          }
        }
      }, 1500);
    } catch (error) {
      console.error('❌ Hiba a pörgetés során:', error);
      alert('Hiba történt a pörgetés során: ' + error.message);
      setIsProcessing(false);
      setGameState(prev => ({ ...prev, porgesFolyamatban: false }));
      stopSpinning();
    }
  };

  const handleSpinButton = () => {
    if (gameState.kockaFunkcioAktiv) {
      stopDiceGlow();
    } else {
      spin();
    }
  };

  const toggleAutoplay = () => {
    setGameState(prev => {
      const newAutoplay = !prev.autoplay;
      return {
        ...prev,
        autoplay: newAutoplay,
        autoplayPorgesek: newAutoplay ? 10 : 0
      };
    });

    if (!gameState.autoplay && !gameState.porgesFolyamatban && !gameState.kockaFunkcioAktiv && balance >= gameState.ossztet) {
      spin();
    }
  };

  const showInfo = () => {
    alert(`DOUBLE DICE Játékgép\n\nNyeremények (soronkénti tét):\n🍒 2x | 🍋 3x | 🍊 4x | 🍉 5x\n🍇 8x | 🍈 10x | 🔔 20x | 7️⃣ 50x\n🎲: 3 egy vonalon = Bónusz\n\nTét: ${gameState.tetSorankent} ${CONFIG.currency}\nÖssztét: ${gameState.ossztet} ${CONFIG.currency}`);
  };

  const sugo = () => {
    alert("1. 5 nyerővonal (kattints a számokra)\n2. +/- gombokkal állítsd a tétet\n3. START = pörgetés\n4. 3 egyforma = nyeremény\n5. 3 kocka = BÓNUSZ");
  };

  const kilepes = () => {
    if (window.confirm("Kilép a Double Dice játékból?")) {
      window.location.href = 'https://casino_fr_fo.vizsgaremek.xyz';
    }
  };

  const renderReel = (reelIndex) => {
    const symbols = [];
    const reelSymbols = gameState.jelenlegiSzimbolumok[reelIndex];
    
    for (let i = 0; i < 8; i++) {
      const symbolIndex = i % 3;
      const isWinning = winningSymbols.some(
        ws => ws.reel === reelIndex && ws.row === symbolIndex + 1
      );
      
      symbols.push(
        <div 
          key={`${reelIndex}-${i}`} 
          className={`reel-symbol ${isWinning ? 'winning-symbol' : ''}`}
        >
          {reelSymbols[symbolIndex]}
        </div>
      );
    }
    
    return symbols;
  };

  if (!user || !token) {
    return null;
  }

  return (
    <div style={{ 
      position: 'relative',
      width: '100%',
      maxWidth: '1100px',
      margin: '0 auto'
    }}>
      <div style={{
        position: 'absolute',
        top: -4,
        left: -4,
        right: -4,
        bottom: -4,
        border: '4px solid #d4af37',
        borderRadius: '20px',
        boxShadow: '0 0 15px #d4af37, 0 0 30px #d4af37',
        zIndex: 10,
        pointerEvents: 'none',
        animation: 'borderPulse 2s infinite'
      }} />
      
      <div className="slot-machine" style={{ position: 'relative', zIndex: 1 }}>
        <div className="system-bar">
          <div className="system-left">
            <div className="user-info">
              <span>👤 {user?.nev || 'Felhasználó'}</span>
            </div>
            <div className="machine-id">#92</div>
          </div>
          <div className="system-right">
            <div className="time-display">{formatTime()}</div>
            <div className="help-exit">
              <span onClick={sugo}>SUGÓ</span>
              <span onClick={kilepes}>KILÉPÉS</span>
            </div>
          </div>
        </div>

        <div className="game-header">
          <h1 className="game-title">DOUBLE DICE</h1>
        </div>

        <div className="game-area">
          <div className="paylines-side">
            {[1, 2, 3, 4, 5].map(num => (
              <div
                key={num}
                className="payline-number active"
                data-line={num}
                onClick={() => togglePayline(num)}
              >
                {num}
              </div>
            ))}
          </div>

          <div className="reels-container">
            <div className="reels-display">
              <div className="winning-lines">
                {activeWinningLines.includes(0) && (
                  <div className="win-line active" style={{ top: '55px', left: '5px', width: 'calc(100% - 10px)', height: '4px' }}></div>
                )}
                {activeWinningLines.includes(1) && (
                  <div className="win-line active" style={{ top: '165px', left: '5px', width: 'calc(100% - 10px)', height: '4px' }}></div>
                )}
                {activeWinningLines.includes(2) && (
                  <div className="win-line active" style={{ top: '275px', left: '5px', width: 'calc(100% - 10px)', height: '4px' }}></div>
                )}
                {activeWinningLines.includes(3) && (
                  <div className="win-line active" style={{ top: '55px', left: '5px', width: 'calc(100% - 10px)', height: '4px', transform: 'rotate(-3deg)', transformOrigin: 'left center' }}></div>
                )}
                {activeWinningLines.includes(4) && (
                  <div className="win-line active" style={{ top: '275px', left: '5px', width: 'calc(100% - 10px)', height: '4px', transform: 'rotate(3deg)', transformOrigin: 'left center' }}></div>
                )}
              </div>

              {[0, 1, 2].map(reelIndex => (
                <div
                  key={reelIndex}
                  className={`reel ${gameState.tartottDobogok[reelIndex] ? 'held-reel' : ''}`}
                >
                  <div className="reel-strip">
                    {renderReel(reelIndex)}
                  </div>
                </div>
              ))}
            </div>

            <div className={`dice-feature-area ${gameState.kockaFunkcioAktiv ? 'active' : ''}`}>
              <div className="dice-feature-title">🎲 KOCKAFUNKCIÓ AKTÍV! 🎲</div>
              <div className="dice-row-feature">
                {['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'].map((dice, index) => (
                  <div
                    key={index}
                    className={`feature-dice ${diceGlowing[index] ? 'glowing' : ''}`}
                  >
                    {dice}
                  </div>
                ))}
              </div>
              <div className="dice-result">{diceResult}</div>
              {gameState.kockaFunkcioAktiv && gameState.ingyenesPorgesek > 0 && (
                <button className="collect-btn" onClick={collectDiceWinnings}>
                  COLLECT ({gameState.ingyenesPorgesek} pörgetés)
                </button>
              )}
            </div>
          </div>

          <div className="dice-side">
            <div className="big-dice">⚄</div>
            <div className="suit-symbols">
              <div className="suit-symbol heart">♥</div>
              <div className="suit-symbol spade">♠</div>
            </div>
          </div>
        </div>

        <div className="control-bar">
          <div className="game-info">
            <div className="info-box">
              <div className="info-label">KREDIT</div>
              <div className="info-value">
                {balance?.toLocaleString() || 0} <span className="currency">{CONFIG.currency}</span>
              </div>
            </div>
            <div className="info-box">
              <div className="info-label">UTOLSÓ NYER.</div>
              <div className="info-value">
                {gameState.utolsoNyeremeny.toLocaleString()} <span className="currency">{CONFIG.currency}</span>
              </div>
            </div>
            <div className="info-box">
              <div className="info-label">ÖSSZ. PÖRG.</div>
              <div className="info-value">{gameState.osszPorgesek}</div>
            </div>
            <div className="bet-controls">
              <button className="bet-btn" onClick={() => tetValtoztatas(-10)}>-</button>
              <div className="info-box">
                <div className="info-label">TÉT</div>
                <div className="info-value">
                  {gameState.ossztet.toLocaleString()} <span className="currency">{CONFIG.currency}</span>
                </div>
              </div>
              <button className="bet-btn" onClick={() => tetValtoztatas(10)}>+</button>
            </div>
          </div>

          <div className="control-buttons">
            <button
              className={`game-btn ${gameState.autoplay ? 'active' : ''}`}
              onClick={toggleAutoplay}
              disabled={isProcessing}
            >
              {gameState.autoplay ? `STOP (${gameState.autoplayPorgesek})` : 'AUTOPLAY'}
            </button>
            <button className="game-btn" onClick={showInfo}>INFÓ</button>
            <button
              className="game-btn"
              onClick={handleSpinButton}
              disabled={gameState.porgesFolyamatban && !gameState.kockaFunkcioAktiv}
            >
              {gameState.kockaFunkcioAktiv ? 'STOP' : 'START'}
            </button>
          </div>
        </div>
      </div>
      
      <style>{`
        @keyframes borderPulse {
          0% { box-shadow: 0 0 15px #d4af37, 0 0 30px #d4af37; }
          50% { box-shadow: 0 0 25px #d4af37, 0 0 50px #d4af37; }
          100% { box-shadow: 0 0 15px #d4af37, 0 0 30px #d4af37; }
        }
        
        .collect-btn {
          margin-top: 15px;
          padding: 10px 30px;
          background: #d4af37;
          color: #000;
          border: none;
          border-radius: 5px;
          font-size: 1.1rem;
          font-weight: bold;
          cursor: pointer;
          transition: all 0.3s ease;
        }
        
        .collect-btn:hover {
          background: #ffd700;
          transform: scale(1.05);
        }
        
        .user-info {
          color: #d4af37;
          font-size: 1rem;
          padding: 5px 15px;
          border: 1px solid #d4af37;
          border-radius: 5px;
        }
      `}</style>
    </div>
  );
};

export default DoubleDice;