import React from 'react';
import '../styles/Login.css'; 

const ParameterConfigModal = ({ onClose }) => {
  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <button className="close-button" onClick={onClose}>X</button>
        <h2>Configuración de Parámetros</h2>
        
        <div className="parameter-table">
          <div className="parameter-header">
          <div className="parameter-title"></div>
            <div className="parameter-title">Máxima</div>
            <div className="parameter-title">Media</div>
            <div className="parameter-title">Mínima</div>
          </div>
          
          {/* Fila de Magnitud */}
          <div className="parameter-row">
            <div className="parameter-label">Magnitud</div>
            <input type="number" className="parameter-input" placeholder="Máx" />
            <input type="number" className="parameter-input" placeholder="Med" />
            <input type="number" className="parameter-input" placeholder="Mín" />
          </div>

          {/* Fila de Radio */}
          <div className="parameter-row">
            <div className="parameter-label">Radio</div>
            <input type="number" className="parameter-input" placeholder="Máx" />
            <input type="number" className="parameter-input" placeholder="Med" />
            <input type="number" className="parameter-input" placeholder="Mín" />
          </div>
          
          <button className="update-button">Actualizar</button>
        </div>
      </div>
    </div>
  );
};

export default ParameterConfigModal;
