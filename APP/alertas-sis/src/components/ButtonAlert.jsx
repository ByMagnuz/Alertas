import React, { useState, useEffect } from 'react';
import { CiPower } from "react-icons/ci";
import '../styles/ButtonAlert.css';
import corpo from '../assets/corpo.png';
import specificImage1 from '../assets/Elevador_sis.png';
import specificImage2 from '../assets/Elevador_Admin.png';
import specificImage3 from '../assets/2PisoRecepcion.png';
import specificImage4 from '../assets/2PisoOficina.png';
import specificImage5 from '../assets/Recepcion.png';
import specificImage6 from '../assets/Caseta_L.V.png';
import specificImage7 from '../assets/Caseta_A.G.png';
import specificImage8 from '../assets/corpo.png';

const excludeNames = ['ESP32_Inicial']
const ButtonAlert = () => {
  const [activeDiv, setActiveDiv] = useState(null);
  const [divStatus, setDivStatus] = useState({
    Sistemas: { status: 'Desactivado', activacion: '---' },
    Administración: { status: 'Desactivado', activacion: '---' },
    Recepción1: { status: 'Desactivado', activacion: '---' },
    Oficina: { status: 'Desactivado', activacion: '---' },
    Recepción2: { status: 'Desactivado', activacion: '---' },
    Caseta_LV: { status: 'Desactivado', activacion: '---' },
    Caseta_AG: { status: 'Desactivado', activacion: '---' },
    Finajil: { status: 'Desactivado', activacion: '---' },
  });

  useEffect(() => {
    const socket = new WebSocket('ws://localhost:8080');

    socket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      const { nombre, alertType, activacion } = data;


     if(!excludeNames.includes(nombre)){ 
        setDivStatus(prevStatus => ({
          ...prevStatus,
          [nombre]: {
            status: alertType === 'check-in' ? 'Activado' : 'Desactivado',
            activacion: activacion || '---',
          },
        }));
     }
    };

    socket.onclose = () => {
      console.log('Conexión WebSocket cerrada');
    };

    return () => {
      socket.close();
    };
  }, []);

  const openDiv = (divName) => {
    setActiveDiv(divName);
  };

  const closeDiv = () => {
    setActiveDiv(null);
  };

  const images = {
    Sistemas: specificImage1,
    Administración: specificImage2,
    Recepción1: specificImage3,
    Oficina: specificImage4,
    Recepción2: specificImage5,
    Caseta_LV: specificImage6,
    Caseta_AG: specificImage7,
    Finajil: specificImage8,
    default: corpo,
  };

  const getImageForDiv = (divName) => {
    return images[divName] || images.default;
  };

  return (
    <div className="button-alert-container">
      {Object.keys(divStatus).map((name) => (
        <div key={name} className="button-alert" onClick={() => openDiv(name)}>

          <div className="button-info">
            <p><strong>Name:</strong> {name}</p>
            <p><strong>Status:</strong> {divStatus[name].status}</p>
            <p><strong>Activación:</strong> {divStatus[name].activacion}</p>
          </div>
          <CiPower
            className="power-icon"
            style={{ color: divStatus[name].status === 'Activado' ? 'green' : 'red' }}
          />
        </div>
      ))}

      {activeDiv && (
        <div className="modal-overlay2" onClick={closeDiv}>
          <div
            className="modal-content2"
            style={{ backgroundImage: `url(${getImageForDiv(activeDiv)})` }}
          >
            <h3>{activeDiv}</h3>
          </div>
        </div>
      )}
    </div>
  );
};

export default ButtonAlert;
