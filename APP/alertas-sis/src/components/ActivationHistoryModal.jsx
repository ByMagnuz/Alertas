import React, { useEffect, useState } from 'react';
import '../styles/Login.css'; 

const ActivationHistoryModal = ({ onClose }) => {
  const [activaciones, setActivaciones] = useState([]);

  // Función para obtener los datos de la API
  const fetchActivacionesData = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/activaciones');
      const data = await response.json();
      setActivaciones(data);
    } catch (error) {
      console.error('Error fetching activaciones data:', error);
    }
  };

  useEffect(() => {
    fetchActivacionesData();
  }, []);

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <button className="close-button" onClick={onClose}>X</button>
        <h2>Historial de Activaciones</h2>
        <table>
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Tipo</th>
              <th>Fecha</th>
              <th>Hora</th>
            </tr>
          </thead>
          <tbody>
            {activaciones.map((activacion, index) => (
              <tr key={index}>
                <td>{activacion.nombre}</td>
                <td>{activacion.tipo}</td>
                <td>{activacion.fecha}</td>
                <td>{activacion.hora}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ActivationHistoryModal;
