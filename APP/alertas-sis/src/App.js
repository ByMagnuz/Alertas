import React, { useState } from 'react';
import Header from './components/Header';
import AlarmPage from './components/AlarmPage';
import LoginModal from './components/LoginModal'; // Cambié esto
import '../src/App.css';

const App = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [username, setUsername] = useState('');

  const handleLogin = (name) => {
    setUsername(name);
    setIsLoggedIn(true);
    setShowLoginModal(false);
  };

  const handleLogout = () => {
    setUsername('');
    setIsLoggedIn(false);
  };

  return (
    <div className="app-container">
      <Header 
        isLoggedIn={isLoggedIn} 
        onLogin={() => setShowLoginModal(true)} 
        username={username}
        onLogout={handleLogout} 
      />
      {showLoginModal && <LoginModal onLogin={handleLogin} />} {/* Usar el nombre correcto */}
      <div className="content-container">
        <AlarmPage />
      </div>
    </div>
  );
};

export default App;
