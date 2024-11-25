import React, { useState } from 'react';
import '../styles/Login.css';
import axios from 'axios';
import ParametersTableModal from './ParametersTableModal';

const ParameterConfigModal = ({ onClose }) => {
  const [parametros, setParametros] = useState([
    { id: 1, Intensidad1: '', Intensidad2: '', Intensidad3: '', radio: '' },
    { id: 2, Intensidad1: '', Intensidad2: '', Intensidad3: '', radio: '' },
    { id: 3, Intensidad1: '', Intensidad2: '', Intensidad3: '', radio: '' },
  ]);

  const [showParametersModal, setShowParametersModal] = useState(false);

  const opciones = ['Rojo', 'Amarillo', 'Azul', 'null'];

  const handleInputChange = (id, field, value) => {
    setParametros((prev) =>
      prev.map((parametro) =>
        parametro.id === id ? { ...parametro, [field]: value } : parametro
      )
    );
  };

  const validateInputs = () => {
    for (const parametro of parametros) {
      if (
        !parametro.Intensidad1 ||
        !parametro.Intensidad2 ||
        !parametro.Intensidad3 ||
        !parametro.radio
      ) {
        return false;
      }
    }
    return true;
  };

  const handleUpdate = async () => {
    if (!validateInputs()) {
      alert('Por favor seleccione un valor para todos los campos.');
      return;
    }

    try {
      await axios.post('http://localhost:5000/api/actualizar-parametros', {
        parametros,
      });
      alert('Parámetros actualizados correctamente');
      onClose();
    } catch (err) {
      console.error('Error al actualizar los parámetros:', err);
      alert('Error al actualizar los parámetros');
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <button className="close-button" onClick={onClose}>
          X
        </button>
        <h2>Configuración de Parámetros</h2>

        <div className="parameter-table">
          <div className="parameter-header">
            <div className="parameter-title">ID</div>
            <div className="parameter-title">Radio(km)</div>
            <div className="parameter-title">Fuerte</div>
            <div className="parameter-title">Moderado</div>
            <div className="parameter-title">Ligero</div>
            
          </div>

          {parametros.map((parametro) => (
            <div key={parametro.id} className="parameter-row">
              <div className="parameter-label">{parametro.id}</div>

              <input
                type="number"
                min="0"
                className="parameter-input"
                placeholder="Radio"
                value={parametro.radio}
                onChange={(e) =>
                  handleInputChange(parametro.id, 'radio', e.target.value)
                }
              />
              <select
                value={parametro.Intensidad1}
                onChange={(e) =>
                  handleInputChange(parametro.id, 'Intensidad1', e.target.value)
                }
                className="parameter-input"
              >
                <option value="">Seleccionar</option>
                {opciones.map((opcion, index) => (
                  <option key={index} value={opcion}>
                    {opcion}
                  </option>
                ))}
              </select>

              <select
                value={parametro.Intensidad2}
                onChange={(e) =>
                  handleInputChange(parametro.id, 'Intensidad2', e.target.value)
                }
                className="parameter-input"
              >
                <option value="">Seleccionar</option>
                {opciones.map((opcion, index) => (
                  <option key={index} value={opcion}>
                    {opcion}
                  </option>
                ))}
              </select>

              <select
                value={parametro.Intensidad3}
                onChange={(e) =>
                  handleInputChange(parametro.id, 'Intensidad3', e.target.value)
                }
                className="parameter-input"
              >
                <option value="">Seleccionar</option>
                {opciones.map((opcion, index) => (
                  <option key={index} value={opcion}>
                    {opcion}
                  </option>
                ))}
              </select>

              
            </div>
          ))}

          <button className="update-button" onClick={handleUpdate}>
            Actualizar
          </button>
          <button
            className="ver-button"
            onClick={() => setShowParametersModal(true)}
            style={{ position: 'absolute', bottom: '10px', right: '10px' }}
          >
            Ver Parámetros
          </button>
        </div>
      </div>

      {showParametersModal && (
        <ParametersTableModal onClose={() => setShowParametersModal(false)} />
      )}
    </div>
  );
};

export default ParameterConfigModal;
