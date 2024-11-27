import React from 'react';
import '../styles/Login.css';

const SismoMapModal = ({ onClose }) => {
  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <button className="close-button" onClick={onClose}>
          X
        </button>
        <h2>Mapa de Sismos</h2>
        
      </div>
    </div>
  );
};

export default SismoMapModal;
