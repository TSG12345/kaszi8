import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate } from 'react-router-dom';
import './App.css';

// Dinamikus API_BASE
 const API_BASE = 'https://casino_ba.vizsgaremek.xyz';


function RedirectToGame({ user, token, balance }) {
  useEffect(() => {
    if (user && token) {
      const gameUrl = `https://casino_fr_slot.vizsgaremek.xyz?userId=${user.id}&token=${encodeURIComponent(token)}&balance=${balance}&userName=${encodeURIComponent(user.nev || '')}`;
      window.location.href = gameUrl;
    }
  }, [user, token, balance]);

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
        <p>Átirányítás a játékhoz...</p>
      </div>
    </div>
  );
}

const RedirectToBlackjack = ({ user, token, balance }) => {
  useEffect(() => {
    if (user && token) {
      const gameUrl = `https://casino_fr_bj.vizsgaremek.xyz?userId=${user.id}&token=${encodeURIComponent(token)}&balance=${balance}&userName=${encodeURIComponent(user.nev || '')}`;
      window.location.href = gameUrl;
    }
  }, [user, token, balance]);
  
  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      height: '100vh',
      background: '#0a1c2f',
      color: '#ffd700'
    }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: '3rem', marginBottom: '20px' }}>🃏</div>
        <p>Átirányítás a Blackjack játékhoz...</p>
      </div>
    </div>
  );
};

const api = {
  getAllUsers: async () => {
    try {
      const res = await fetch(`${API_BASE}/api/felhasznalok`);
      if (!res.ok) return [];
      const data = await res.json();
      return Array.isArray(data) ? data : [];
    } catch (error) {
      console.error('getAllUsers error:', error);
      return [];
    }
  },

  register: async (nev, email, jelszo, eletkor) => {
    const allUsers = await api.getAllUsers();
    
    const nevExists = allUsers.some(u => 
      (u.nev?.toLowerCase() === nev.toLowerCase()) || 
      (u.Nev?.toLowerCase() === nev.toLowerCase())
    );
    const emailExists = allUsers.some(u => 
      (u.email?.toLowerCase() === email.toLowerCase()) || 
      (u.Email?.toLowerCase() === email.toLowerCase())
    );
    
    if (nevExists) throw new Error('Ez a felhasználónév már foglalt');
    if (emailExists) throw new Error('Ezzel az email címmel már regisztráltak');
    
    const res = await fetch(`${API_BASE}/api/felhasznalok/regisztracio`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        Nev: nev, 
        Email: email, 
        Jelszo: jelszo, 
        Eletkor: parseInt(eletkor), 
        Egyenleg: 10000,
        Admin: false
      })
    });
    
    if (!res.ok) {
      const errorText = await res.text();
      throw new Error(errorText || 'Sikertelen regisztráció');
    }
    
    return await res.json().catch(() => ({ success: true }));
  },

  login: async (nevVagyEmail, jelszo) => {
    const res = await fetch(`${API_BASE}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ NevVagyEmail: nevVagyEmail, Jelszo: jelszo })
    });
    
    if (!res.ok) throw new Error('Hibás felhasználónév vagy jelszó');
    
    const data = await res.json();
    if (!data.token) throw new Error('Érvénytelen válasz: hiányzó token');
    return data;
  },

  getUserById: async (id, token) => {
    try {
      const allUsers = await api.getAllUsers();
      const user = allUsers.find(u => 
        (u.id === parseInt(id)) || (u.Id === parseInt(id))
      );
      
      if (user) {
        return {
          id: user.id || user.Id,
          nev: user.nev || user.Nev,
          email: user.email || user.Email,
          egyenleg: user.egyenleg || user.Egyenleg || 0,
          eletkor: user.eletkor || user.Eletkor,
          admin: user.admin || user.Admin || false
        };
      }
      return null;
    } catch (error) {
      console.error('getUserById error:', error);
      return null;
    }
  },

  getUsersForAdmin: async (token) => {
    try {
      const res = await fetch(`${API_BASE}/api/felhasznalok`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        return Array.isArray(data) ? data : [];
      }
    } catch (error) {
      console.error('Admin getUsers error:', error);
    }
    return await api.getAllUsers();
  },

  deleteUser: async (id, token) => {
    const res = await fetch(`${API_BASE}/api/felhasznalok/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!res.ok) throw new Error('Törlés sikertelen');
    return true;
  },

  updateBalance: async (id, amount, token) => {
    try {
      const res = await fetch(`${API_BASE}/api/felhasznalok/${id}/egyenleg`, {
        method: 'PUT',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ osszeg: amount })
      });
      
      if (res.ok) {
        const data = await res.json().catch(() => null);
        return data;
      }
    } catch (error) {
      console.log('Egyenleg frissítés endpoint nem elérhető');
    }
    
    const user = await api.getUserById(id, token);
    const newBalance = (user?.egyenleg || 0) + amount;
    return { egyenleg: newBalance };
  },

 getUserStats: async (id, token) => {
  try {
    console.log('📊 Statisztikák lekérése, user ID:', id);
    
    const res = await fetch(`${API_BASE}/api/felhasznalok/${id}/statisztikak`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    if (res.ok) {
      const data = await res.json();
      console.log('📊 Statisztikák válasz:', data);
      return data;
    } else {
      const error = await res.text();
      console.error('❌ Statisztikák lekérése sikertelen:', error);
    }
  } catch (error) {
    console.error('❌ getUserStats error:', error);
  }
  
  return {
    totalWon: 0,
    totalBet: 0,
    gamesPlayed: 0,
    winRate: 0,
    netProfit: 0,
    biggestWin: 0,
    favoriteGame: '-',
    recentGames: []
  };
},

  updateProfile: async (id, data, token) => {
    return { success: true };
  }
};

function AuthPage({ setToken }) {
  const [isLogin, setIsLogin] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [focusedField, setFocusedField] = useState(null);
  const [formData, setFormData] = useState({
    nev: '',
    email: '',
    jelszo: '',
    jelszo2: '',
    eletkor: '',
    nevVagyEmail: ''
  });

  const validateEmail = (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };

  const validateForm = () => {
    if (!isLogin) {
      if (formData.nev.length < 3) {
        setError('A felhasználónév legalább 3 karakter hosszú legyen');
        return false;
      }
      if (!validateEmail(formData.email)) {
        setError('Kérjük valós email címet adjon meg');
        return false;
      }
      if (formData.jelszo.length < 6) {
        setError('A jelszó legalább 6 karakter hosszú legyen');
        return false;
      }
      if (formData.jelszo !== formData.jelszo2) {
        setError('A jelszavak nem egyeznek');
        return false;
      }
      if (formData.eletkor < 18) {
        setError('Csak 18 éven felüliek regisztrálhatnak');
        return false;
      }
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!validateForm()) return;
    
    setLoading(true);

    try {
      if (isLogin) {
        const loginData = formData.nevVagyEmail || formData.email;
        if (!loginData) throw new Error('Kérjük adja meg a felhasználónevét vagy email címét');
        const data = await api.login(loginData, formData.jelszo);
        setToken(data.token);
      } else {
        await api.register(formData.nev, formData.email, formData.jelszo, formData.eletkor);
        const data = await api.login(formData.nev, formData.jelszo);
        setToken(data.token);
      }
    } catch (err) {
      setError(err.message || 'Hiba történt a művelet során');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const switchMode = () => {
    setIsLogin(!isLogin);
    setError('');
    setFormData({
      nev: '',
      email: '',
      jelszo: '',
      jelszo2: '',
      eletkor: '',
      nevVagyEmail: ''
    });
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-background">
        <div className="auth-pattern"></div>
        <div className="auth-overlay"></div>
      </div>

      <div className="auth-left">
        <div className="auth-left-content">
          <div className="crown-icon">♛</div>
          <h1 className="auth-title">CASINO</h1>
          <h1 className="auth-title-secondary">ROYALE</h1>
          <div className="auth-divider">
            <span></span>
            <span className="divider-icon">◆</span>
            <span></span>
          </div>
          <p className="auth-subtitle">EXKLUZÍV JÁTÉKÉLMÉNY</p>
          <div className="auth-features">
            <div className="feature-item">
              <span className="feature-icon">♠</span>
              <span>Prémium Játékok</span>
            </div>
            <div className="feature-item">
              <span className="feature-icon">♣</span>
              <span>VIP Bánásmód</span>
            </div>
            <div className="feature-item">
              <span className="feature-icon">♥</span>
              <span>24/7 Támogatás</span>
            </div>
            <div className="feature-item">
              <span className="feature-icon">♦</span>
              <span>Azonnali Kifizetés</span>
            </div>
          </div>
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-form-container">
          <div className="auth-form-header">
            <div className="auth-tabs-premium">
              <button 
                className={`auth-tab-premium ${isLogin ? 'active' : ''}`}
                onClick={() => setIsLogin(true)}
                type="button"
              >
                <span>BEJELENTKEZÉS</span>
                <span className="tab-indicator"></span>
              </button>
              <button 
                className={`auth-tab-premium ${!isLogin ? 'active' : ''}`}
                onClick={() => setIsLogin(false)}
                type="button"
              >
                <span>REGISZTRÁCIÓ</span>
                <span className="tab-indicator"></span>
              </button>
            </div>
            <p className="auth-welcome">
              {isLogin ? 'Üdvözöljük újra' : 'Csatlakozzon az elithez'}
            </p>
          </div>

          {error && (
            <div className="auth-error-premium">
              <span className="error-icon">⚠</span>
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="auth-form-premium">
            {!isLogin && (
              <>
                <div className={`input-group-premium ${focusedField === 'nev' ? 'focused' : ''}`}>
                  <label htmlFor="nev">FELHASZNÁLÓNÉV *</label>
                  <input 
                    id="nev"
                    name="nev"
                    value={formData.nev}
                    onChange={(e) => handleInputChange('nev', e.target.value)}
                    placeholder="pl. JohnDoe"
                    required 
                    minLength="3"
                    onFocus={() => setFocusedField('nev')}
                    onBlur={() => setFocusedField(null)}
                  />
                  <span className="input-icon">👤</span>
                </div>

                <div className={`input-group-premium ${focusedField === 'email' ? 'focused' : ''}`}>
                  <label htmlFor="email">EMAIL CÍM *</label>
                  <input 
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    placeholder="pelda@email.com"
                    required 
                    onFocus={() => setFocusedField('email')}
                    onBlur={() => setFocusedField(null)}
                  />
                  <span className="input-icon">✉</span>
                </div>

                <div className={`input-group-premium ${focusedField === 'eletkor' ? 'focused' : ''}`}>
                  <label htmlFor="eletkor">ÉLETKOR *</label>
                  <input 
                    id="eletkor"
                    name="eletkor"
                    type="number"
                    value={formData.eletkor}
                    onChange={(e) => handleInputChange('eletkor', e.target.value)}
                    min="18"
                    max="120"
                    placeholder="18+"
                    required 
                    onFocus={() => setFocusedField('eletkor')}
                    onBlur={() => setFocusedField(null)}
                  />
                  <span className="input-icon">📅</span>
                </div>
              </>
            )}

            {isLogin && (
              <div className={`input-group-premium ${focusedField === 'login' ? 'focused' : ''}`}>
                <label htmlFor="nevVagyEmail">FELHASZNÁLÓNÉV VAGY EMAIL</label>
                <input 
                  id="nevVagyEmail"
                  name="nevVagyEmail"
                  value={formData.nevVagyEmail}
                  onChange={(e) => handleInputChange('nevVagyEmail', e.target.value)}
                  placeholder="pl. JohnDoe vagy pelda@email.com"
                  required 
                  onFocus={() => setFocusedField('login')}
                  onBlur={() => setFocusedField(null)}
                />
                <span className="input-icon">👤</span>
              </div>
            )}

            <div className={`input-group-premium ${focusedField === 'jelszo' ? 'focused' : ''}`}>
              <label htmlFor="jelszo">JELSZÓ *</label>
              <input 
                id="jelszo"
                name="jelszo"
                type="password"
                value={formData.jelszo}
                onChange={(e) => handleInputChange('jelszo', e.target.value)}
                placeholder="••••••••"
                required 
                minLength="6"
                onFocus={() => setFocusedField('jelszo')}
                onBlur={() => setFocusedField(null)}
              />
              <span className="input-icon">🔒</span>
            </div>

            {!isLogin && (
              <div className={`input-group-premium ${focusedField === 'jelszo2' ? 'focused' : ''}`}>
                <label htmlFor="jelszo2">JELSZÓ MEGERŐSÍTÉSE *</label>
                <input 
                  id="jelszo2"
                  name="jelszo2"
                  type="password"
                  value={formData.jelszo2}
                  onChange={(e) => handleInputChange('jelszo2', e.target.value)}
                  placeholder="••••••••"
                  required 
                  onFocus={() => setFocusedField('jelszo2')}
                  onBlur={() => setFocusedField(null)}
                />
                <span className="input-icon">🔒</span>
              </div>
            )}

            <button 
              type="submit" 
              className={`auth-submit-premium ${loading ? 'loading' : ''}`}
              disabled={loading}
            >
              {loading ? (
                <span className="loading-spinner"></span>
              ) : (
                <>
                  <span>{isLogin ? 'BELÉPÉS' : 'REGISZTRÁCIÓ'}</span>
                  <span className="btn-arrow">→</span>
                </>
              )}
            </button>
          </form>

          <div className="auth-footer-premium">
            <p>
              {isLogin ? 'Még nincs fiókja?' : 'Már van fiókja?'}
              <button onClick={switchMode} className="auth-switch-btn" type="button">
                {isLogin ? 'Regisztráljon most' : 'Jelentkezzen be'}
              </button>
            </p>
            <div className="security-badge">
              <span>🔐</span>
              <span>256-bit SSL titkosítás</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ProfilePage({ user, token, onBalanceUpdate }) {
  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState({
    totalWon: 0,
    totalBet: 0,
    gamesPlayed: 0,
    winRate: 0,
    netProfit: 0,
    biggestWin: 0,
    favoriteGame: '-',
    recentGames: []
  });
  const [loading, setLoading] = useState(true);
  const [showDeposit, setShowDeposit] = useState(false);
  const [showWithdraw, setShowWithdraw] = useState(false);
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [profileImage, setProfileImage] = useState(null);

  const loadProfileData = async () => {
    try {
      setLoading(true);
      setError('');
      
      console.log('Profil betöltése, user ID:', user?.id);
      
      const userData = await api.getUserById(user.id, token);
      
      if (userData) {
        setProfile(userData);
        setProfileImage(userData.profilKep || null);
        if (userData.egyenleg !== undefined) {
          onBalanceUpdate(userData.egyenleg);
        }
      } else {
        setError('Nem található felhasználó az adatbázisban');
        setLoading(false);
        return;
      }
      
      try {
        const statsData = await api.getUserStats(user.id, token);
        console.log('Lekért statisztikák:', statsData);
        
        if (statsData) {
          setStats({
            totalWon: statsData.totalWon || 0,
            totalBet: statsData.totalBet || 0,
            gamesPlayed: statsData.gamesPlayed || 0,
            winRate: statsData.winRate || 0,
            netProfit: (statsData.totalWon || 0) - (statsData.totalBet || 0),
            biggestWin: statsData.biggestWin || statsData.biggestWin || 0,
            favoriteGame: statsData.favoriteGame || '-',
            recentGames: Array.isArray(statsData.recentGames) ? statsData.recentGames : []
          });
        } else {
          setStats({
            totalWon: 0,
            totalBet: 0,
            gamesPlayed: 0,
            winRate: 0,
            netProfit: 0,
            biggestWin: 0,
            favoriteGame: '-',
            recentGames: []
          });
        }
      } catch (statsError) {
        console.error('Statisztikák lekérése sikertelen:', statsError);
        setStats({
          totalWon: 0,
          totalBet: 0,
          gamesPlayed: 0,
          winRate: 0,
          netProfit: 0,
          biggestWin: 0,
          favoriteGame: '-',
          recentGames: []
        });
      }
      
    } catch (error) {
      console.error('Hiba a profil betöltésekor:', error);
      setError('Nem sikerült betölteni a profil adatokat: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.id && token) {
      loadProfileData();
    }
  }, [user?.id, token]);

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError('A kép mérete maximum 5MB lehet');
        return;
      }
      
      const reader = new FileReader();
      reader.onloadend = async () => {
        try {
          await api.updateProfile(user.id, { profilKep: reader.result }, token);
          setProfileImage(reader.result);
          setSuccess('Profilkép sikeresen frissítve');
          setTimeout(() => setSuccess(''), 3000);
        } catch (error) {
          setError('Nem sikerült feltölteni a képet');
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDeposit = async (e) => {
    e.preventDefault();
    setError('');
    const depositAmount = parseFloat(amount);
    
    if (depositAmount <= 0 || isNaN(depositAmount)) {
      setError('Az összegnek nagyobbnak kell lennie 0-nál');
      return;
    }
    
    try {
      const updated = await api.updateBalance(user.id, depositAmount, token);
      const newBalance = updated?.egyenleg ?? (profile?.egyenleg || 0) + depositAmount;
      
      setProfile(prev => ({ ...prev, egyenleg: newBalance }));
      onBalanceUpdate(newBalance);
      setAmount('');
      setShowDeposit(false);
      setSuccess(`Sikeres feltöltés: ${depositAmount.toLocaleString()} Ft`);
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      setError('Sikertelen feltöltés: ' + (error.message || 'Ismeretlen hiba'));
    }
  };

  const handleWithdraw = async (e) => {
    e.preventDefault();
    setError('');
    const withdrawAmount = parseFloat(amount);
    
    if (withdrawAmount <= 0 || isNaN(withdrawAmount)) {
      setError('Az összegnek nagyobbnak kell lennie 0-nál');
      return;
    }
    if (withdrawAmount > (profile?.egyenleg || 0)) {
      setError('Nincs elegendő egyenleg');
      return;
    }
    
    try {
      const updated = await api.updateBalance(user.id, -withdrawAmount, token);
      const newBalance = updated?.egyenleg ?? (profile?.egyenleg || 0) - withdrawAmount;
      
      setProfile(prev => ({ ...prev, egyenleg: newBalance }));
      onBalanceUpdate(newBalance);
      setAmount('');
      setShowWithdraw(false);
      setSuccess(`Sikeres kifizetés: ${withdrawAmount.toLocaleString()} Ft`);
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      setError('Sikertelen kifizetés: ' + (error.message || 'Ismeretlen hiba'));
    }
  };

  const refreshBalance = async () => {
    await loadProfileData();
  };

  const calculateROI = () => {
    if (stats.totalBet === 0) return 0;
    return ((stats.totalWon - stats.totalBet) / stats.totalBet) * 100;
  };

  if (loading) {
    return (
      <div className="profile-loading">
        <div className="loading-spinner-large"></div>
        <p>Profil betöltése...</p>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="profile-error">
        <p>Nem sikerült betölteni a profilt</p>
        <button onClick={loadProfileData} className="retry-btn">Újrapróbálkozás</button>
        <Link to="/" className="back-button-premium">Vissza a főoldalra</Link>
      </div>
    );
  }

  return (
    <div className="profile-page-premium">
      {error && (
        <div className="global-error">
          <span>{error}</span>
          <button onClick={() => setError('')}>×</button>
        </div>
      )}
      {success && (
        <div className="global-success">
          <span>{success}</span>
          <button onClick={() => setSuccess('')}>×</button>
        </div>
      )}

      <div className="profile-header">
        <Link to="/" className="back-button-premium">
          <span className="back-arrow">←</span>
          <span>VISSZA A FŐOLDALRA</span>
        </Link>
        <h1 className="profile-title">PROFILOM</h1>
        <button onClick={refreshBalance} className="refresh-balance-btn" title="Egyenleg frissítése">
          🔄
        </button>
      </div>

      <div className="profile-container">
        <div className="profile-sidebar">
          <div className="profile-avatar-section">
            <div className="profile-avatar" onClick={() => document.getElementById('imageUpload').click()}>
              {profileImage ? (
                <img src={profileImage} alt="Profil" />
              ) : (
                <span>👤</span>
              )}
            </div>
            <input
              id="imageUpload"
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              style={{ display: 'none' }}
            />
            <h2>{profile.nev || 'Felhasználó'}</h2>
            <span className="vip-badge">{profile.vipSzint || 'BRONZE'}</span>
            <p className="avatar-hint">Kattints a képre a változtatáshoz</p>
          </div>

          <div className="profile-info">
            <div className="info-item">
              <span className="info-label">EMAIL</span>
              <span className="info-value">{profile.email || '-'}</span>
            </div>
            <div className="info-item">
              <span className="info-label">REGISZTRÁCIÓ</span>
              <span className="info-value">
                {profile.regisztracioDatuma 
                  ? new Date(profile.regisztracioDatuma).toLocaleDateString('hu-HU') 
                  : '-'}
              </span>
            </div>
            <div className="info-item">
              <span className="info-label">ÉLETKOR</span>
              <span className="info-value">{profile.eletkor || '-'} év</span>
            </div>
            <div className="info-item">
              <span className="info-label">AZONOSÍTÓ</span>
              <span className="info-value">#{profile.id || user?.id}</span>
            </div>
          </div>

          <div className="profile-balance-card">
            <span className="balance-title">AKTUÁLIS EGYENLEG</span>
            <span className="balance-value">
              {profile.egyenleg?.toLocaleString() || 0} Ft
            </span>
            <div className="balance-actions">
              <button className="deposit-btn" onClick={() => setShowDeposit(true)}>
                <span>💎</span>
                BEFIZETÉS
              </button>
              <button className="withdraw-btn" onClick={() => setShowWithdraw(true)}>
                <span>💵</span>
                KIFIZETÉS
              </button>
            </div>
          </div>
        </div>

        <div className="profile-main">
          <div className="stats-section">
            <h3>STATISZTIKÁK</h3>
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon">🏆</div>
                <div className="stat-content">
                  <span className="stat-label">ÖSSZES NYEREMÉNY</span>
                  <span className="stat-value">{stats.totalWon?.toLocaleString() || 0} Ft</span>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon">💰</div>
                <div className="stat-content">
                  <span className="stat-label">ÖSSZES TÉT</span>
                  <span className="stat-value">{stats.totalBet?.toLocaleString() || 0} Ft</span>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon">🎮</div>
                <div className="stat-content">
                  <span className="stat-label">JÁTÉKOK SZÁMA</span>
                  <span className="stat-value">{stats.gamesPlayed || 0}</span>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon">⭐</div>
                <div className="stat-content">
                  <span className="stat-label">NYERÉSI ARÁNY</span>
                  <span className="stat-value">{stats.winRate?.toFixed(1) || 0}%</span>
                </div>
              </div>
            </div>
          </div>

          <div className="profit-section">
            <h3>PROFIT ELEMZÉS</h3>
            <div className="profit-card">
              <div className="profit-bar">
                <div className="profit-label">
                  <span>NETTÓ PROFIT</span>
                  <span className={(stats.netProfit || 0) >= 0 ? 'profit-positive' : 'profit-negative'}>
                    {(stats.netProfit || 0).toLocaleString()} Ft
                  </span>
                </div>
                <div className="progress-bar">
                  <div 
                    className="progress-fill"
                    style={{ 
                      width: `${stats.totalWon + stats.totalBet > 0 
                        ? Math.min((stats.totalWon / (stats.totalBet + stats.totalWon)) * 100, 100) 
                        : 0}%` 
                    }}
                  ></div>
                </div>
              </div>
              <div className="profit-details">
                <div className="profit-item">
                  <span>Legnagyobb nyeremény</span>
                  <span className="profit-positive">{stats.biggestWin?.toLocaleString() || 0} Ft</span>
                </div>
                <div className="profit-item">
                  <span>Kedvenc játék</span>
                  <span>{stats.favoriteGame || '-'}</span>
                </div>
                <div className="profit-item">
                  <span>ROI</span>
                  <span className={calculateROI() >= 0 ? 'profit-positive' : 'profit-negative'}>
                    {calculateROI().toFixed(1)}%
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="recent-activity">
            <h3>UTOLSÓ JÁTÉKOK</h3>
            <div className="activity-list">
              {stats.recentGames?.length > 0 ? (
                stats.recentGames.map((game, index) => (
                  <div key={index} className="activity-item">
                    <span className="activity-game">
                      {game.gameType === 'slots' ? '🎰 Slots' : game.gameType === 'blackjack' ? '🃏 Blackjack' : '🎲 Double Dice'}
                    </span>
                    <span className={`activity-result ${game.result >= 0 ? 'win' : 'loss'}`}>
                      {game.result >= 0 ? '+' : ''}{game.result.toLocaleString()} Ft
                    </span>
                    <span className="activity-time">
                      {new Date(game.date).toLocaleString('hu-HU')}
                    </span>
                  </div>
                ))
              ) : (
                <p className="no-activity">Még nincsenek játékok</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {showDeposit && (
        <div className="modal-overlay-premium" onClick={() => setShowDeposit(false)}>
          <div className="modal-premium" onClick={e => e.stopPropagation()}>
            <button className="modal-close-premium" onClick={() => setShowDeposit(false)}>×</button>
            <h2>BEFIZETÉS</h2>
            <p className="modal-subtitle">Válasszon összeget</p>
            
            <form onSubmit={handleDeposit}>
              <div className="amount-presets">
                {[5000, 10000, 25000, 50000].map(preset => (
                  <button 
                    key={preset}
                    type="button" 
                    onClick={() => setAmount(preset.toString())}
                  >
                    {preset.toLocaleString()} Ft
                  </button>
                ))}
              </div>
              
              <div className="custom-amount">
                <label>EGYÉNI ÖSSZEG</label>
                <div className="amount-input-wrapper">
                  <input 
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="Összeg"
                    min="1000"
                    step="1000"
                    required
                  />
                  <span className="currency-symbol">Ft</span>
                </div>
              </div>

              <div className="payment-methods">
                <label>FIZETÉSI MÓD</label>
                <div className="payment-options">
                  <label className="payment-option">
                    <input type="radio" name="payment" defaultChecked />
                    <span>💳 Bankkártya</span>
                  </label>
                  <label className="payment-option">
                    <input type="radio" name="payment" />
                    <span>🏦 Banki átutalás</span>
                  </label>
                </div>
              </div>

              <button type="submit" className="submit-deposit-btn">
                BEFIZETÉS
              </button>
            </form>
          </div>
        </div>
      )}

      {showWithdraw && (
        <div className="modal-overlay-premium" onClick={() => setShowWithdraw(false)}>
          <div className="modal-premium" onClick={e => e.stopPropagation()}>
            <button className="modal-close-premium" onClick={() => setShowWithdraw(false)}>×</button>
            <h2>KIFIZETÉS</h2>
            <p className="modal-subtitle">Adja meg a kifizetni kívánt összeget</p>
            <p className="available-balance">Elérhető egyenleg: {profile.egyenleg?.toLocaleString() || 0} Ft</p>
            
            <form onSubmit={handleWithdraw}>
              <div className="custom-amount">
                <label>KIFIZETÉSI ÖSSZEG</label>
                <div className="amount-input-wrapper">
                  <input 
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="Összeg"
                    min="1000"
                    max={profile.egyenleg}
                    step="1000"
                    required
                  />
                  <span className="currency-symbol">Ft</span>
                </div>
              </div>

              <div className="withdraw-info">
                <div className="info-row">
                  <span>Banki átutalás</span>
                  <span>1-3 munkanap</span>
                </div>
                <div className="info-row">
                  <span>Minimális összeg</span>
                  <span>1 000 Ft</span>
                </div>
              </div>

              <button type="submit" className="submit-withdraw-btn">
                KIFIZETÉS INDÍTÁSA
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function HomePage({ userName }) {
  return (
    <div className="homepage-premium">
      <section className="hero-premium">
        <div className="hero-overlay"></div>
        <div className="hero-content-premium">
          <div className="hero-crown">♛</div>
          <h1 className="hero-title">CASINO</h1>
          <h1 className="hero-title-secondary">ROYALE</h1>
          <div className="hero-divider">
            <span></span>
            <span className="hero-divider-icon">◆</span>
            <span></span>
          </div>
          <p className="hero-subtitle">ÜDVÖZÖLJÜK, {userName?.toUpperCase() || 'VENDÉG'}</p>
        </div>
      </section>

      <section className="games-premium">
        <div className="games-container">
          <div className="section-header">
            <span className="section-tag">EXKLUZÍV AJÁNLAT</span>
            <h2 className="section-title">PRÉMIUM JÁTÉKOK</h2>
            <div className="section-line"></div>
          </div>

          <div className="games-grid-premium">
            <Link to="/slot-machine" className="game-card-premium">
              <div className="game-card-inner">
                <div className="game-card-bg"></div>
                <div className="game-card-content">
                  <div className="game-icon-wrapper">
                    <span className="game-icon-premium">🎰</span>
                  </div>
                  <h3 className="game-title-premium">SLOT MACHINE</h3>
                  <div className="game-preview">
                    <div className="slot-symbols">
                      <span className="symbol gold">7</span>
                      <span className="symbol">🍒</span>
                      <span className="symbol gold">💎</span>
                    </div>
                  </div>
                  <p className="game-description">Pörgessen és nyerjen jackpotot</p>
                  <div className="game-card-footer">
                    <span className="play-button">
                      JÁTÉK INDÍTÁSA
                      <span className="play-arrow">→</span>
                    </span>
                  </div>
                </div>
                <div className="card-corner top-left"></div>
                <div className="card-corner top-right"></div>
                <div className="card-corner bottom-left"></div>
                <div className="card-corner bottom-right"></div>
              </div>
            </Link>

            <Link to="/blackjack" className="game-card-premium">
              <div className="game-card-inner">
                <div className="game-card-bg"></div>
                <div className="game-card-content">
                  <div className="game-icon-wrapper">
                    <span className="game-icon-premium">🃏</span>
                  </div>
                  <h3 className="game-title-premium">BLACKJACK</h3>
                  <div className="game-preview">
                    <div className="card-preview">
                      <div className="playing-card">
                        <span className="card-suit">A</span>
                        <span className="card-suit-symbol">♠</span>
                      </div>
                      <div className="playing-card">
                        <span className="card-suit">K</span>
                        <span className="card-suit-symbol">♥</span>
                      </div>
                    </div>
                  </div>
                  <p className="game-description">Győzze le az osztót 21-gyel</p>
                  <div className="game-card-footer">
                    <span className="play-button">
                      JÁTÉK INDÍTÁSA
                      <span className="play-arrow">→</span>
                    </span>
                  </div>
                </div>
                <div className="card-corner top-left"></div>
                <div className="card-corner top-right"></div>
                <div className="card-corner bottom-left"></div>
                <div className="card-corner bottom-right"></div>
              </div>
            </Link>
          </div>
        </div>
      </section>

      <section className="features-premium">
        <div className="features-container">
          <div className="feature-card-premium">
            <div className="feature-icon-premium">♛</div>
            <h4>VIP KLUB</h4>
            <p>Exkluzív bónuszok és személyes asszisztens</p>
          </div>
          <div className="feature-card-premium">
            <div className="feature-icon-premium">💎</div>
            <h4>AZONNALI KIFIZETÉS</h4>
            <p>Nyereménye azonnal a számláján</p>
          </div>
          <div className="feature-card-premium">
            <div className="feature-icon-premium">🔒</div>
            <h4>256-BIT SSL</h4>
            <p>Banki szintű biztonság</p>
          </div>
          <div className="feature-card-premium">
            <div className="feature-icon-premium">📞</div>
            <h4>24/7 TÁMOGATÁS</h4>
            <p>Éjjel-nappal rendelkezésre állunk</p>
          </div>
        </div>
      </section>
    </div>
  );
}

function Blackjack({ balance }) {
  return (
    <div className="game-page-premium">
      <div className="game-page-header">
        <Link to="/" className="back-button-premium">
          <span className="back-arrow">←</span>
          <span>VISSZA A FŐOLDALRA</span>
        </Link>
        <div className="game-page-title">
          <div className="title-decoration">♠</div>
          <h1>16-BIT BLACKJACK</h1>
          <div className="title-decoration">♣</div>
        </div>
        <div className="game-balance">
          <span className="balance-label">EGYENLEG</span>
          <span className="balance-amount">{balance?.toLocaleString() || 0} Ft</span>
        </div>
      </div>
      
      <div className="game-frame-premium">
        <div className="frame-decoration top"></div>
        <iframe 
          src="https://casino_fr_bj.vizsgaremek.xyz"
          title="Blackjack"
          className="game-iframe-premium"
          sandbox="allow-same-origin allow-scripts allow-popups allow-forms"
        />
        <div className="frame-decoration bottom"></div>
      </div>
    </div>
  );
}

function AdminPanel({ token }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadUsers = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await api.getUsersForAdmin(token);
      setUsers(data);
    } catch (err) {
      console.error('Admin panel error:', err);
      setError('Nincs jogosultság az admin felülethez');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Biztosan törlöd a felhasználót?')) return;
    try {
      await api.deleteUser(id, token);
      setUsers(users.filter(u => (u.id || u.Id) !== id));
    } catch (err) {
      alert('Törlés sikertelen: ' + (err.message || 'Ismeretlen hiba'));
    }
  };

  useEffect(() => {
    if (token) loadUsers();
  }, [token]);

  if (loading) return (
    <div className="admin-loading-premium">
      <div className="loading-spinner-large"></div>
      <p>Betöltés...</p>
    </div>
  );
  
  if (error) return (
    <div className="admin-error-premium">
      <span className="error-icon">⚠</span>
      <p>{error}</p>
      <button onClick={loadUsers} className="retry-btn">Újrapróbálkozás</button>
    </div>
  );

  return (
    <div className="admin-panel-premium">
      <div className="admin-header">
        <div className="admin-title-wrapper">
          <div className="title-decoration">♛</div>
          <h2>ADMINISZTRÁCIÓS PANEL</h2>
          <div className="title-decoration">♛</div>
        </div>
        <p className="admin-subtitle">Felhasználók kezelése</p>
        <button onClick={loadUsers} className="refresh-btn">🔄 Frissítés</button>
      </div>
      
      <div className="admin-table-wrapper">
        <table className="user-table-premium">
          <thead>
            <tr>
              <th>ID</th>
              <th>NÉV</th>
              <th>EMAIL</th>
              <th>ÉLETKOR</th>
              <th>EGYENLEG</th>
              <th>ADMIN</th>
              <th>MŰVELETEK</th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 ? (
              <tr><td colSpan="7" style={{ textAlign: 'center', padding: '30px' }}>Nincsenek felhasználók</td></tr>
            ) : (
              users.map(u => {
                const userId = u.id || u.Id;
                const userName = u.nev || u.Nev || '-';
                const userEmail = u.email || u.Email || '-';
                const userEletkor = u.eletkor || u.Eletkor || '-';
                const userEgyenleg = u.egyenleg || u.Egyenleg || 0;
                const isAdmin = u.admin || u.Admin || false;
                
                return (
                  <tr key={userId}>
                    <td className="user-id">#{userId}</td>
                    <td>{userName}</td>
                    <td>{userEmail}</td>
                    <td>{userEletkor}</td>
                    <td className="user-balance">{userEgyenleg.toLocaleString()} Ft</td>
                    <td className="admin-badge">{isAdmin ? '✅' : '❌'}</td>
                    <td>
                      <button onClick={() => handleDelete(userId)} className="delete-btn-premium">Törlés</button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function MainLayout({ user, isAdmin, onLogout, balance, onBalanceUpdate }) {
  const [userData, setUserData] = useState(null);

  const loadUserData = async () => {
    if (user?.id) {
      try {
        const token = localStorage.getItem('token');
        const data = await api.getUserById(user.id, token);
        if (data) {
          setUserData(data);
          onBalanceUpdate(data.egyenleg || 0);
        }
      } catch (error) {
        console.error('Hiba a felhasználói adatok betöltésekor:', error);
      }
    }
  };

  useEffect(() => {
    loadUserData();
  }, [user?.id]);

  return (
    <>
      <nav className="navbar-premium">
        <div className="nav-left">
          <Link to="/" className="logo-premium">CR</Link>
          <Link to="/profile" className="profile-link-premium">
            <span className="profile-icon">👤</span>
            {userData?.nev || 'PROFIL'}
          </Link>
          {isAdmin && (
            <Link to="/admin" className="admin-link-premium">
              <span className="admin-icon">♛</span>
              ADMIN PANEL
            </Link>
          )}
        </div>
        <div className="nav-right">
          <div className="nav-balance">
            <span className="balance-icon">💎</span>
            <span className="balance-text">{balance?.toLocaleString() || 0} Ft</span>
          </div>
          <button className="logout-btn-premium" onClick={onLogout}>
            <span>KILÉPÉS</span>
            <span className="logout-arrow">→</span>
          </button>
        </div>
      </nav>

      <main>
        <Routes>
          <Route index element={<HomePage userName={userData?.nev} />} />
          <Route path="profile" element={
            <ProfilePage user={user} token={localStorage.getItem('token')} onBalanceUpdate={onBalanceUpdate} />
          } />
          <Route path="slot-machine" element={
            <RedirectToGame user={userData || user} token={localStorage.getItem('token')} balance={balance} />
          } />
          <Route path="blackjack" element={
            <RedirectToBlackjack user={userData || user} token={localStorage.getItem('token')} balance={balance} />
          } />
          <Route path="admin" element={
            isAdmin ? <AdminPanel token={localStorage.getItem('token')} /> : <Navigate to="/" />
          } />
        </Routes>
      </main>

      <footer className="footer-premium">
        <div className="footer-content">
          <div className="footer-left">
            <span className="footer-logo">CASINO ROYALE</span>
          </div>
          <div className="footer-center">
            <span>© 2026 MINDEN JOG FENNTARTVA</span>
          </div>
          <div className="footer-right">
            <span className="footer-badge">♠</span>
            <span className="footer-badge">♣</span>
            <span className="footer-badge">♥</span>
            <span className="footer-badge">♦</span>
          </div>
        </div>
      </footer>
    </>
  );
}

function App() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [balance, setBalance] = useState(0);

  useEffect(() => {
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        console.log('Token payload:', payload);
        
        const isUserAdmin = payload.admin === '1' || payload.admin === 1 || payload.admin === true;
        
        setUser({ id: payload.id, admin: isUserAdmin });
        setIsAdmin(isUserAdmin);
        localStorage.setItem('token', token);
      } catch (error) {
        console.error('Token parsing error:', error);
        localStorage.removeItem('token');
        setToken(null);
      }
    }
  }, [token]);

  const handleLogout = () => {
    setToken(null);
    setUser(null);
    setIsAdmin(false);
    setBalance(0);
    localStorage.removeItem('token');
  };

  const handleBalanceUpdate = (newBalance) => {
    setBalance(newBalance);
  };

  return (
    <Router>
      <div className="app-premium">
        <Routes>
          <Route path="/auth" element={
            token ? <Navigate to="/" /> : <AuthPage setToken={setToken} />
          } />
          
          <Route path="/" element={
            token ? (
              <MainLayout 
                user={user} 
                isAdmin={isAdmin} 
                onLogout={handleLogout}
                balance={balance}
                onBalanceUpdate={handleBalanceUpdate}
              />
            ) : <Navigate to="/auth" />
          }>
            <Route index element={<HomePage />} />
            <Route path="profile" element={
              <ProfilePage user={user} token={token} onBalanceUpdate={handleBalanceUpdate} />
            } />
            <Route path="slot-machine" element={
              <RedirectToGame user={user} token={token} balance={balance} />
            } />
            <Route path="blackjack" element={
              <RedirectToBlackjack user={user} token={token} balance={balance} />
            } />
            <Route path="admin" element={
              isAdmin ? <AdminPanel token={token} /> : <Navigate to="/" />
            } />
          </Route>
        </Routes>
      </div>
    </Router>
  );
}

export default App;