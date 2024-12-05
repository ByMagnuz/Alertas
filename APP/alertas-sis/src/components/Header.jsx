import React, { useState, useEffect, useRef } from 'react';
import { CiLogin, CiLogout } from 'react-icons/ci'; 
import { TiThMenu } from 'react-icons/ti'; 
import '../styles/Header.css';
import logo from '../assets/LaModernaLogoTransp.png';
import DropdownMenu from './DropdownMenu'; 

const Header = ({ isLoggedIn, username, onLogin, onLogout }) => {
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef(null); 

  const toggleMenu = () => {
    setShowMenu(!showMenu);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [menuRef]);

  return (
    <header className="header">
      <div className="logo-container">
        <img 
          src={logo} 
          alt="Logo La Moderna" 
          className="header-image" 
        />
      </div>
      <div className="title">
        <div className="loading">
          <svg width="64px" height="48px">
            <polyline points="0.157 23.954, 14 23.954, 21.843 48, 43 0, 50 24, 64 24" id="back"></polyline>
            <polyline points="0.157 23.954, 14 23.954, 21.843 48, 43 0, 50 24, 64 24" id="front"></polyline>
          </svg>
        </div>
      </div>
      

      <div className="user-section">
        {isLoggedIn ? (
          <>
            <div className="user-info">
              <span>Sesión: {username}</span>
            </div>
            <button onClick={onLogout} className="logout-button">
              <CiLogout size={18} /> Logout
            </button>
            <div ref={menuRef}> 
              <TiThMenu size={30} className="menu-icon" onClick={toggleMenu} /> 
              {showMenu && <DropdownMenu onOptionClick={() => setShowMenu(false)} />} 
            </div>
          </>
        ) : (
          <button onClick={onLogin} className="login-button">
            <CiLogin size={18} /> Login
          </button>
        )}
      </div>
    </header>
  );
};

export default Header;
