import React, { useState, useEffect } from 'react';
import { CiPower } from "react-icons/ci"; 
import '../styles/ButtonAlert.css'; 
import corpo from '../assets/corpo.png'; 
import specificImage1 from '../assets/corpo.png'; 
import specificImage2 from '../assets/corpo.png'; 

const ButtonAlert = () => {
  const [activeDiv, setActiveDiv] = useState(null); 
  const [divStatus, setDivStatus] = useState({
    Elevador: 'desactivado', Caseta1: 'desactivado', Caseta2: 'desactivado', Caseta3: 'desactivado',
    Finajil: 'desactivado', Laboratorio: 'desactivado', Caseta6: 'desactivado', Caseta7: 'desactivado'
  }); 

  useEffect(() => {
    // Conexión con el servidor WebSocket
    const socket = new WebSocket('ws://localhost:8080');

    // Manejador de mensajes recibidos
    socket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      console.log("Datos recibidos:", data); 
      const { nombre, alertType } = data;

      
      setDivStatus(prevStatus => ({
        ...prevStatus,
        [nombre]: alertType === 'check-in' ? 'activado' : 'desactivado'
      }));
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

  // Función para cerrar el modal
  const closeDiv = () => {
    setActiveDiv(null);
  };

  // Selección de imagen según el div activo
  const getImageForDiv = (divName) => {
    switch (divName) {
      case 'Elevador': return specificImage1;
      case 'Caseta1': return specificImage2;
      default: return corpo; 
    }
  };

  return (
    <div className="button-alert-container">
      {/* Div Elevador */}
      <div className="button-alert" onClick={() => openDiv('Elevador')}>
        <CiPower className="power-icon" style={{ color: divStatus['Elevador'] === 'activado' ? 'green' : 'red' }} />
        <span>Elevador</span>
      </div>
      {/* Div Caseta 1 */}
      <div className="button-alert" onClick={() => openDiv('Caseta1')}>
        <CiPower className="power-icon" style={{ color: divStatus['Caseta1'] === 'activado' ? 'green' : 'red' }} />
        <span>Caseta 1</span>
      </div>
      {/* Div Caseta 2 */}
      <div className="button-alert" onClick={() => openDiv('Caseta2')}>
        <CiPower className="power-icon" style={{ color: divStatus['Caseta2'] === 'activado' ? 'green' : 'red' }} />
        <span>Caseta 2</span>
      </div>
      {/* Div Caseta 3 */}
      <div className="button-alert" onClick={() => openDiv('Caseta3')}>
        <CiPower className="power-icon" style={{ color: divStatus['Caseta3'] === 'activado' ? 'green' : 'red' }} />
        <span>Caseta 3</span>
      </div>
      {/* Div Finajil */}
      <div className="button-alert" onClick={() => openDiv('Finajil')}>
        <CiPower className="power-icon" style={{ color: divStatus['Finajil'] === 'activado' ? 'green' : 'red' }} />
        <span>Finajil</span>
      </div>
      {/* Div Laboratorio */}
      <div className="button-alert" onClick={() => openDiv('Laboratorio')}>
        <CiPower className="power-icon" style={{ color: divStatus['Laboratorio'] === 'activado' ? 'green' : 'red' }} />
        <span>Laboratorio</span>
      </div>
      {/* Div Caseta 6 */}
      <div className="button-alert" onClick={() => openDiv('Caseta6')}>
        <CiPower className="power-icon" style={{ color: divStatus['Caseta6'] === 'activado' ? 'green' : 'red' }} />
        <span>Caseta 6</span>
      </div>
      {/* Div Caseta 7 */}
      <div className="button-alert" onClick={() => openDiv('Caseta7')}>
        <CiPower className="power-icon" style={{ color: divStatus['Caseta7'] === 'activado' ? 'green' : 'red' }} />
        <span>Caseta 7</span>
      </div>

      {/* Modal para cada div */}
      {activeDiv && (
        <div className="modal-overlay2" onClick={closeDiv}>
          <div className="modal-content2" style={{ backgroundImage: `url(${getImageForDiv(activeDiv)})` }}>
            <h2>{activeDiv}</h2>
          </div>
        </div>
      )}
    </div>
  );
};

export default ButtonAlert;
