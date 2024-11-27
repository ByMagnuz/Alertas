import React, { useState, useEffect } from 'react';
import '../styles/Parameter.css';
import { BsFillXCircleFill } from 'react-icons/bs';
import { TbMapStar } from 'react-icons/tb';
import axios from 'axios';
import SecondaryModal from './MapsModal'; 

const ParameterConfigModal = ({ onClose }) => {
  const [parametros, setParametros] = useState([]);
  const [showSecondaryModal, setShowMapsModal] = useState(false); 


  useEffect(() => {
    const fetchParameters = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/parametros');
        const data = response.data.map((parametro) => ({
          ...parametro,
          fuerte: parametro.Intensidad1 === 'Rojo',
          moderado: parametro.Intensidad2 === 'Amarillo',
          ligero: parametro.Intensidad3 === 'Azul',
        }));
        setParametros(data);
      } catch (err) {
        console.error('Error al obtener los parámetros:', err);
      }
    };
    fetchParameters();
  }, []);

  // Agregar nuevo filtro
  const handleAddFilter = () => {
    const nextId = parametros.length > 0 ? Math.max(...parametros.map((p) => p.id)) + 1 : 1;
    setParametros((prev) => [
      ...prev,
      { id: nextId, radio: '', fuerte: false, moderado: false, ligero: false, isNew: true },
    ]);
  };

  // Eliminar un filtro
  const handleDeleteFilter = async (id) => {
    const parametroToDelete = parametros.find((param) => param.id === id);
    if (!parametroToDelete.isNew) {
      try {
        await axios.delete(`http://localhost:5000/api/parametros/d/${id}`);
      } catch (err) {
        console.error('Error al eliminar el parámetro:', err);
        return;
      }
    }
    setParametros((prev) => prev.filter((parametro) => parametro.id !== id));
  };

  // Manejo de cambio en los inputs
  const handleInputChange = (id, field, value) => {
    setParametros((prev) =>
      prev.map((parametro) =>
        parametro.id === id ? { ...parametro, [field]: value } : parametro
      )
    );
  };

  // Manejo de cambio en los switches
  const handleSwitchChange = (id, field) => {
    setParametros((prev) =>
      prev.map((parametro) =>
        parametro.id === id ? { ...parametro, [field]: !parametro[field] } : parametro
      )
    );
  };

  const handleUpdate = async () => {
    try {
      for (const param of parametros) {
        const updatedParam = {
          Intensidad1: param.fuerte ? 'Rojo' : 'null',
          Intensidad2: param.moderado ? 'Amarillo' : 'null',
          Intensidad3: param.ligero ? 'Azul' : 'null',
          radio: param.radio || '0',
        };

        if (param.isNew) {
          await axios.post('http://localhost:5000/api/parametros/insert', updatedParam);
        } else {
          await axios.put(`http://localhost:5000/api/parametros/${param.id}`, updatedParam);
        }
      }

      alert('Parámetros actualizados correctamente');
      onClose();
    } catch (err) {
      console.error('Error al actualizar los parámetros:', err);
      alert('Error al actualizar los parámetros');
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-contentP">
        <button className="close-button" onClick={onClose}>
          X
        </button>
        <h2>Configuración de Parámetros</h2>

        <div className="parameter-table">
          <div className="parameter-header">
            <div className="parameter-title"></div>
            <div className="parameter-title">ID</div>
            <div className="parameter-title">Radio (km)</div>
            <div className="parameter-titleF">Fuerte</div>
            <div className="parameter-titleM">Moderado</div>
            <div className="parameter-titleL">Ligero</div>
          </div>

          {parametros.map((parametro) => (
            <div key={parametro.id} className="parameter-row">
              {/* Botón de eliminar */}
              <div className="parameter-label">
                <BsFillXCircleFill
                  onClick={() => handleDeleteFilter(parametro.id)}
                  style={{ cursor: 'pointer', color: 'red' }}
                />
              </div>
              {/* ID */}
              <div className="parameter-label">{parametro.id}</div>
              {/* Input de radio */}
              <input
                type="number"
                min="0"
                className="parameter-input"
                placeholder="Radio"
                value={parametro.radio}
                onChange={(e) => handleInputChange(parametro.id, 'radio', e.target.value)}
              />
              {/* Switch Fuerte */}
              <label className="switch">
                <input
                  type="checkbox"
                  checked={parametro.fuerte}
                  onChange={() => handleSwitchChange(parametro.id, 'fuerte')}
                />
                <span className="slider"></span>
              </label>
              {/* Switch Moderado */}
              <label className="switch">
                <input
                  type="checkbox"
                  checked={parametro.moderado}
                  onChange={() => handleSwitchChange(parametro.id, 'moderado')}
                />
                <span className="slider"></span>
              </label>
              {/* Switch Ligero */}
              <label className="switch">
                <input
                  type="checkbox"
                  checked={parametro.ligero}
                  onChange={() => handleSwitchChange(parametro.id, 'ligero')}
                />
                <span className="slider"></span>
              </label>
            </div>
          ))}

          {/* Botón para agregar filtros */}
          <button className="add-button" onClick={handleAddFilter}>
            +
          </button>
          {/* Botón para actualizar */}
          <button className="update-button" onClick={handleUpdate}>
            Actualizar
          </button>
          {/* Botón para abrir el modal secundario */}
          <TbMapStar
            className="map-star-icon"
            onClick={() => setShowMapsModal(true)}
          />
        </div>

        {/* Modal secundario */}
        {showSecondaryModal && <SecondaryModal onClose={() => setShowMapsModal(false)} />}
      </div>
    </div>
  );
};

export default ParameterConfigModal;
