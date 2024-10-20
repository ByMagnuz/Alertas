import React from 'react';
import '../styles/Login.css'; // Usamos el mismo estilo de Login

const ParameterConfigModal = ({ onClose }) => {
  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <button className="close-button" onClick={onClose}>X</button>
        <h2>Configuración de Parámetros</h2>
        {/* Aquí puedes agregar los formularios o contenido */}
      </div>
    </div>
  );
};

export default ParameterConfigModal;
