import React, { useState, useEffect } from 'react';
import BlackjackTable from './BlackjackTable';
import './App.css';

function App() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [balance, setBalance] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isAuth, setIsAuth] = useState(false);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const urlUserId = urlParams.get('userId');
    const urlToken = urlParams.get('token');
    const urlBalance = urlParams.get('balance');
    const urlUserName = urlParams.get('userName');

    if (urlUserId && urlToken) {
      const userData = { id: parseInt(urlUserId), nev: urlUserName || 'Játékos' };
      const userToken = decodeURIComponent(urlToken);
      const userBalance = parseFloat(urlBalance) || 0;

      setToken(userToken);
      setUser(userData);
      setBalance(userBalance);
      setIsAuth(true);

      localStorage.setItem('token', userToken);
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
          setIsAuth(true);
          fetchBalance(parsedUser.id, storedToken);
        } catch (e) {
          setLoading(false);
        }
      } else {
        setLoading(false);
      }
    }
  }, []);

  const fetchBalance = async (userId, authToken) => {
    try {
      const res = await fetch(`https://casino_ba.vizsgaremek.xyz/api/felhasznalok/${userId}`, {
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
      if (res.ok) {
        const data = await res.json();
        setBalance(data.egyenleg || 0);
      }
    } catch (err) {
      console.error('Egyenleg lekérés hiba:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading-screen">🎰 Betöltés...</div>;
  if (!isAuth) {
    return (
      <div className="auth-error-screen">
        <h2>Kérlek, jelentkezz be a főoldalon!</h2>
        <a href="https://casino_fr_fo.vizsgaremek.xyz">Vissza a főoldalra</a>
      </div>
    );
  }

  return (
    <BlackjackTable
      user={user}
      token={token}
      balance={balance}
      onBalanceUpdate={setBalance}
    />
  );
}

export default App;