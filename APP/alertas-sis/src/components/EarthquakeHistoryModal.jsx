import React from 'react';
import '../styles/Login.css'; 

const EarthquakeHistoryModal = ({ onClose }) => {
  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <button className="close-button" onClick={onClose}>X</button>
        <h2>Historial de Sismos</h2>
        {/* Aquí puedes agregar los contenidos relacionados */}
      </div>
    </div>
  );
};

export default EarthquakeHistoryModal;
