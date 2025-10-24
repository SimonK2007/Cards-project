import React, { useState, useEffect } from 'react';
import './App.css';
import Login from './components/Login';
import Register from './components/Register';
import Dashboard from './components/Dashboard';

function App() {
  const [user, setUser] = useState(null);
  const [showRegister, setShowRegister] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');

    if (token && savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  if (!user) {
    return (
      <div className="App">
        <div className="auth-container">
          <h1>🎴 Card Sharing App</h1>
          <p className="subtitle">Teile Nachrichten mit deinen Freunden</p>

          {showRegister ? (
            <div>
              <Register onRegister={handleLogin} />
              <button
                onClick={() => setShowRegister(false)}
                className="switch-btn"
              >
                Bereits ein Konto? Zum Login
              </button>
            </div>
          ) : (
            <div>
              <Login onLogin={handleLogin} />
              <button
                onClick={() => setShowRegister(true)}
                className="switch-btn"
              >
                Noch kein Konto? Registrieren
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="App">
      <Dashboard user={user} onLogout={handleLogout} />
    </div>
  );
}

export default App;
