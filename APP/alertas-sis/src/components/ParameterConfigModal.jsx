import React, { useState } from 'react';
import '../styles/Login.css'; 
import axios from 'axios'; // Necesario para realizar solicitudes HTTP

const ParameterConfigModal = ({ onClose }) => {
  // Estado para almacenar los valores de Magnitud y Radio
  const [magnitudes, setMagnitudes] = useState({ max: '', med: '', min: '' });
  const [radios, setRadios] = useState({ max: '', med: '', min: '' });

  // Función para manejar el cambio de los inputs
  const handleInputChange = (e, type, field) => {
    const value = e.target.value;
    if (type === 'magnitud') {
      setMagnitudes((prev) => ({ ...prev, [field]: value }));
    } else {
      setRadios((prev) => ({ ...prev, [field]: value }));
    }
  };

  // Función para validar los datos
  const validateInputs = () => {
    const allValues = [
      ...Object.values(magnitudes),
      ...Object.values(radios),
    ];

    // Verificar si algún valor está vacío o es menor que 0
    for (let value of allValues) {
      if (value === '' || parseFloat(value) < 0) {
        return false;
      }
    }
    return true;
  };

  // Función para enviar los datos al servidor
  const handleUpdate = async () => {
    if (!validateInputs()) {
      alert('Por favor ingrese valores positivos y no deje campos vacíos.');
      return;
    }

    try {
      await axios.post('http://localhost:5000/api/actualizar-parametros', {
        magnitudes,
        radios,
      });
      alert('Parámetros actualizados correctamente');
      onClose(); // Cerrar el modal después de actualizar
    } catch (err) {
      console.error('Error al actualizar los parámetros:', err);
      alert('Error al actualizar los parámetros');
    }
  };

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
            <input
              type="number"
              min="0"
              className="parameter-input"
              placeholder="Máx"
              value={magnitudes.max}
              onChange={(e) => handleInputChange(e, 'magnitud', 'max')}
            />
            <input
              type="number"
              min="0"
              className="parameter-input"
              placeholder="Med"
              value={magnitudes.med}
              onChange={(e) => handleInputChange(e, 'magnitud', 'med')}
            />
            <input
              type="number"
              min="0"
              className="parameter-input"
              placeholder="Mín"
              value={magnitudes.min}
              onChange={(e) => handleInputChange(e, 'magnitud', 'min')}
            />
          </div>

          {/* Fila de Radio */}
          <div className="parameter-row">
            <div className="parameter-label">Radio</div>
            <input
              type="number"
              min="0"
              className="parameter-input"
              placeholder="Máx"
              value={radios.max}
              onChange={(e) => handleInputChange(e, 'radio', 'max')}
            />
            <input
              type="number"
              min="0"
              className="parameter-input"
              placeholder="Med"
              value={radios.med}
              onChange={(e) => handleInputChange(e, 'radio', 'med')}
            />
            <input
              type="number"
              min="0"
              className="parameter-input"
              placeholder="Mín"
              value={radios.min}
              onChange={(e) => handleInputChange(e, 'radio', 'min')}
            />
          </div>
          
          <button className="update-button" onClick={handleUpdate}>Actualizar</button>
        </div>
      </div>
    </div>
  );
};

export default ParameterConfigModal;
