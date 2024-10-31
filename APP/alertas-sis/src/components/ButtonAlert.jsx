import React, { useState, useEffect } from 'react';
import { CiPower } from "react-icons/ci"; 
import '../styles/ButtonAlert.css'; 
import corpo from '../assets/corpo.png'; 
import specificImage1 from '../assets/corpo.png'; 
import specificImage2 from '../assets/corpo.png'; 
// Importa otras imágenes según los divs

const ButtonAlert = () => {
  const [activeDiv, setActiveDiv] = useState(null); 
  const [divStatus, setDivStatus] = useState({
    1: 'desactivado', 2: 'desactivado', 3: 'desactivado', 4: 'desactivado',
    5: 'desactivado', 6: 'desactivado', 7: 'desactivado', 8: 'desactivado'
  }); 

  useEffect(() => {
    // Conexión con el servidor WebSocket
    const socket = new WebSocket('ws://localhost:8080');

    // Manejador de mensajes recibidos
    socket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      const { nombre, alertType } = data;

      // Activar o desactivar el div basado en el nombre del ESP32 que envía la señal
      setDivStatus(prevStatus => ({
        ...prevStatus,
        [nombre]: alertType === 'check-in' ? 'activado' : 'desactivado'
      }));
    };

    return () => {
      socket.close();
    };
  }, []);

  // Función para abrir el modal con el div seleccionado
  const openDiv = (divIndex) => {
    setActiveDiv(divIndex);
  };

  // Función para cerrar el modal
  const closeDiv = () => {
    setActiveDiv(null);
  };

  // Selección de imagen según el div activo
  const getImageForDiv = (divIndex) => {
    switch (divIndex) {
      case 1: return specificImage1;
      case 2: return specificImage2;
      
      default: return corpo; 
    }
  };

  return (
    <div className="button-alert-container">
      {/* Div 1 */}
      <div className="button-alert" onClick={() => openDiv(1)}>
        <CiPower className="power-icon" style={{ color: divStatus[1] === 'activado' ? 'green' : 'red' }} />
        <span>Elevador</span>
      </div>
      {/* Div 2 */}
      <div className="button-alert" onClick={() => openDiv(2)}>
        <CiPower className="power-icon" style={{ color: divStatus[2] === 'activado' ? 'green' : 'red' }} />
        <span>Caseta 1</span>
      </div>
      {/* Div 3 */}
      <div className="button-alert" onClick={() => openDiv(3)}>
        <CiPower className="power-icon" style={{ color: divStatus[3] === 'activado' ? 'green' : 'red' }} />
        <span>Caseta 2</span>
      </div>
      {/* Div 4 */}
      <div className="button-alert" onClick={() => openDiv(4)}>
        <CiPower className="power-icon" style={{ color: divStatus[4] === 'activado' ? 'green' : 'red' }} />
        <span>Caseta 3</span>
      </div>
      {/* Div 5 */}
      <div className="button-alert" onClick={() => openDiv(5)}>
        <CiPower className="power-icon" style={{ color: divStatus[5] === 'activado' ? 'green' : 'red' }} />
        <span>Caseta 4</span>
      </div>
      {/* Div 6 */}
      <div className="button-alert" onClick={() => openDiv(6)}>
        <CiPower className="power-icon" style={{ color: divStatus[6] === 'activado' ? 'green' : 'red' }} />
        <span>Caseta 5</span>
      </div>
      {/* Div 7 */}
      <div className="button-alert" onClick={() => openDiv(7)}>
        <CiPower className="power-icon" style={{ color: divStatus[7] === 'activado' ? 'green' : 'red' }} />
        <span>Caseta 6</span>
      </div>
      {/* Div 8 */}
      <div className="button-alert" onClick={() => openDiv(8)}>
        <CiPower className="power-icon" style={{ color: divStatus[8] === 'activado' ? 'green' : 'red' }} />
        <span>Caseta 7</span>
      </div>

      {/* Modal para cada div */}
      {activeDiv && (
        <div className="modal-overlay2" onClick={closeDiv}>
          <div className="modal-content2" style={{ backgroundImage: `url(${getImageForDiv(activeDiv)})` }}>
            
          </div>
        </div>
      )}
    </div>
  );
};

export default ButtonAlert;
