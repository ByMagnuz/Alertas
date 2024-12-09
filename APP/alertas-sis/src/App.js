import React, { useState } from 'react';
import Header from './components/Header';
import AlarmPage from './components/AlarmPage';
import LoginModal from './components/LoginModal';
import ButtonAlert from './components/ButtonAlert';
import Sidebar from './components/Sidebar';
import Content from './components/Content';
import '../src/App.css';

const App = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [username, setUsername] = useState('');
  const [selectedOption, setSelectedOption] = useState('');
  const [sidebarActive, setSidebarActive] = useState(false); 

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

  const toggleSidebar = () => {
    setSidebarActive(!sidebarActive); 
    console.log('Sidebar activo:', !sidebarActive);
  };

  return (
    <div className={`app-container ${sidebarActive ? 'sidebar-active' : ''}`}>
      <Header
        isLoggedIn={isLoggedIn}
        onLogin={() => setShowLoginModal(true)}
        username={username}
        onLogout={handleLogout}
      />

      <div className="main-container">
        {isLoggedIn && (
          <Sidebar
            onSelectOption={(option) => setSelectedOption(option)}
            onToggleSidebar={toggleSidebar} 
          />
        )}

        <div className="main-content">
          {showLoginModal && (
            <LoginModal onLogin={handleLogin} onClose={handleCloseModal} />
          )}
          <div className="alarm-section">
            <AlarmPage />
          </div>
          <div className="dynamic-content-section">
            <Content selectedOption={selectedOption} />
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
