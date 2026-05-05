// src/App.js
import React, { useState, useEffect } from 'react';
import DoubleDice from './components/DoubleDice';

// Dinamikus API_BASE – ha localhost, akkor helyi, egyébként is (egyelőre) helyi,
// mert a backend a saját gépeden fut. Később könnyen átírható egy éles URL-re.
const API_BASE = (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1")
  ? "http://localhost:5069"
  : "http://localhost:5069";

function App() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [balance, setBalance] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const urlUserId = urlParams.get('userId');
    const urlToken = urlParams.get('token');
    const urlBalance = urlParams.get('balance');
    const urlUserName = urlParams.get('userName');

    if (urlUserId && urlToken) {
      const userData = {
        id: parseInt(urlUserId),
        nev: urlUserName || 'Felhasználó'
      };
      
      setToken(decodeURIComponent(urlToken));
      setUser(userData);
      setBalance(parseFloat(urlBalance) || 0);
      setIsAuthenticated(true);
      
      localStorage.setItem('token', decodeURIComponent(urlToken));
      localStorage.setItem('user', JSON.stringify(userData));
      
      setLoading(false);
    } else {
      const storedToken = localStorage.getItem('token');
      const storedUser = localStorage.getItem('user');
      
      if (storedToken && storedUser) {
        try {
          const parsedUser = JSON.parse(storedUser);
          setToken(storedToken);
          setUser(parsedUser);
          setIsAuthenticated(true);
          fetchUserBalance(parsedUser.id, storedToken);
        } catch (error) {
          console.error('Hiba a felhasználói adatok betöltésekor:', error);
          setLoading(false);
        }
      } else {
        setLoading(false);
      }
    }
  }, []);

  const fetchUserBalance = async (userId, authToken) => {
    try {
      const res = await fetch(`${API_BASE}/api/felhasználók/${userId}`, {
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
      
      if (res.ok) {
        const data = await res.json();
        setBalance(data.egyenleg || data.Egyenleg || 0);
      }
    } catch (error) {
      console.error('Egyenleg lekérése sikertelen:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBalanceUpdate = (newBalance) => {
    setBalance(newBalance);
  };

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        background: '#0a0a0a',
        color: '#d4af37'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '3rem', marginBottom: '20px' }}>🎰</div>
          <p>Betöltés...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        background: 'linear-gradient(135deg, #000000 0%, #0a0a0a 50%, #000000 100%)',
        color: '#d4af37',
        fontFamily: 'Times New Roman, serif'
      }}>
        <div style={{ 
          textAlign: 'center', 
          padding: '40px',
          border: '1px solid #d4af37',
          background: 'rgba(0, 0, 0, 0.8)',
          maxWidth: '500px'
        }}>
          <div style={{ fontSize: '4rem', marginBottom: '20px' }}>♛</div>
          <h1 style={{ 
            fontSize: '2.5rem', 
            letterSpacing: '10px',
            marginBottom: '20px',
            textTransform: 'uppercase'
          }}>CASINO ROYALE</h1>
          <p style={{ 
            color: '#888', 
            marginBottom: '30px',
            letterSpacing: '3px'
          }}>
            Kérjük, a főoldalról indítsa a játékot
          </p>
          <a 
            href="https://casino_fr_fo.vizsgaremek.xyz"
            style={{
              display: 'inline-block',
              padding: '15px 40px',
              background: 'transparent',
              border: '1px solid #d4af37',
              color: '#d4af37',
              fontSize: '1.1rem',
              letterSpacing: '5px',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              textTransform: 'uppercase',
              textDecoration: 'none'
            }}
            onMouseEnter={(e) => {
              e.target.style.background = '#d4af37';
              e.target.style.color = '#000';
            }}
            onMouseLeave={(e) => {
              e.target.style.background = 'transparent';
              e.target.style.color = '#d4af37';
            }}
          >
            Vissza a főoldalra
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="App">
      <DoubleDice 
        user={user}
        token={token}
        balance={balance}
        onBalanceUpdate={handleBalanceUpdate}
      />
    </div>
  );
}

export default App;