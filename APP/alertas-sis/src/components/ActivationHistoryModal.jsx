import React from 'react';
import '../styles/Login.css'; 

const ActivationHistoryModal = ({ onClose }) => {
  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <button className="close-button" onClick={onClose}>X</button>
        <h2>Historial de Activaciones</h2>
        {/* Aquí puedes agregar los contenidos relacionados */}
      </div>
    </div>
  );
};

export default ActivationHistoryModal;
