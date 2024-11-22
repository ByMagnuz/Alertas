import React, { useEffect, useState } from 'react';
import '../styles/Login.css';
import axios from 'axios';

const ParametersTableModal = ({ onClose }) => {
  const [parameters, setParameters] = useState([]); 

  useEffect(() => {
    const fetchParameters = async () => {
        try {
          const response = await axios.get('http://localhost:5000/api/parametros');
          setParameters(response.data); 
        } catch (err) {
          console.error('Error al obtener los parámetros:', err);
        }
      };
    fetchParameters();
  }, []);

  return (
    <div className="modal-overlay">
      <div className="modal-contentPARA">
        <button className="close-button" onClick={onClose}>
          X
        </button>
        <h2>Parámetros</h2>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Intensidad 1</th>
                <th>Intensidad 2</th>
                <th>Intensidad 3</th>
                <th>Radio</th>
              </tr>
            </thead>
            <tbody>
              {parameters.map((param, index) => (
                <tr key={index}>
                  <td>{param.id}</td>
                  <td>{param.Intensidad1}</td>
                  <td>{param.Intensidad2}</td>
                  <td>{param.Intensidad3}</td>
                  <td>{param.radio}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ParametersTableModal;
