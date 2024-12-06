import React, { useState } from 'react';
import Header from './components/Header';
import AlarmPage from './components/AlarmPage';
import LoginModal from './components/LoginModal';
import ButtonAlert from './components/ButtonAlert';
import Sidebar from './components/Sidebar';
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

  const handleCloseModal = () => {
    setShowLoginModal(false);
  };

  return (
    <div className="app-container">
      <Header
        isLoggedIn={isLoggedIn}
        onLogin={() => setShowLoginModal(true)}
        username={username}
        onLogout={handleLogout}
      />

      <div className="main-container">
        {isLoggedIn && <Sidebar />}

        <div className="main-content">
          {showLoginModal && (
            <LoginModal onLogin={handleLogin} onClose={handleCloseModal} />
          )}
          <div className="alarm-section">
            <AlarmPage />
          </div>
          <div className="button-alert-section">
            <ButtonAlert />
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;
