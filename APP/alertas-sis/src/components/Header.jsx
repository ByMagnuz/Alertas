import React, { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { FaUser } from 'react-icons/fa';
import '../styles/Header.css'; 

const Header = () => {
  const { user, logout } = useContext(AuthContext);

  return (
    <header className="header">
      <h1>SismoTron</h1>
      {user && (
        <div className="session-info">
          <FaUser className="user-icon" />
          <span>Sesión: {user.name}</span>
          <button onClick={logout} className="logout-button">
            Cerrar Sesión
          </button>
        </div>
      )}
    </header>
  );
};

export default Header;
