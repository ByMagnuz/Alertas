import React, { useEffect, useState } from 'react';
import '../styles/Login.css'; 

const SismosHistoryModal = ({ onClose }) => {
  const [sismos, setSismos] = useState([]);


  const fetchSismosData = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/sismos');
      const data = await response.json();
      setSismos(data);
    } catch (error) {
      console.error('Error fetching sismos data:', error);
    }
  };

  useEffect(() => {
    fetchSismosData();
  }, []);

  return (
    <div className="modal-overlay">
      <div className="modal-contentSIs">
        <button className="close-button" onClick={onClose}>X</button>
        <h2>Historial de Sismos</h2>
        <table>
          <thead>
            <tr>
              <th>Magnitud</th>
              <th>Fecha</th>
              <th>Hora</th>
              <th>Epicentro</th>
              <th>Profundidad</th>
            </tr>
          </thead>
          <tbody>
            {sismos.map((sismo, index) => (
              <tr key={index}>
                <td>{sismo.magnitud}</td>
                <td>{sismo.fecha}</td>
                <td>{sismo.hora}</td>
                <td>{sismo.epicentro}</td>
                <td>{sismo.profundidad}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default SismosHistoryModal;
