import React from 'react';
import { CiLogin, CiLogout } from 'react-icons/ci'; // Importar los iconos
import '../styles/Header.css';

const Header = ({ isLoggedIn, username, onLogin, onLogout }) => {
  return (
    <header className="header">
      <div className="logo">
      </div>

      <div className="header-image-container">
        <img 
          src= "Alarm-project/APP/alertas-sis/src/assets/LaModernaLogoTransp.png"
          alt="Descripción de la imagen" 
          className="header-image" 
        />
      </div>

      <div className="user-section">
        {isLoggedIn ? (
          <div className="user-info">
            <span>Sesión: {username}</span>
            <button onClick={onLogout} className="logout-button">
              <CiLogout size={20} /> Logout 
            </button>
          </div>
        ) : (
          <button onClick={onLogin} className="login-button">
            <CiLogin size={20} /> Login 
          </button>
        )}
      </div>
    </header>
  );
};

export default Header;
