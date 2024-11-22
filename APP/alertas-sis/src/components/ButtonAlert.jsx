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


const ButtonAlert = () => {
  const [activeDiv, setActiveDiv] = useState(null); 
  const [divStatus, setDivStatus] = useState({
    Sistemas: 'desactivado', Administración: 'desactivado', Recepción1: 'desactivado', Oficina: 'desactivado',
    Recepción2: 'desactivado', Caseta_LV: 'desactivado', Caseta_AG: 'desactivado', Finajil: 'desactivado'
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
      case 'Sistemas': return specificImage1;
      case 'Administración': return specificImage2;
      case 'Recepción': return specificImage3;
      case 'Oficina': return specificImage4;
      case 'Recepción.': return specificImage5;
      case 'Caseta_A.G': return specificImage6;
      case 'Caseta_L.V': return specificImage7;
      case 'Finajil': return specificImage8;
      default: return corpo; 
    }
  };

  return (
    <div className="button-alert-container">
      <div className="button-alert" onClick={() => openDiv('Sistemas')}>
        <CiPower className="power-icon" style={{ color: divStatus['Sistemas'] === 'activado' ? 'green' : 'red' }} />
      </div>
      <div className="button-alert" onClick={() => openDiv('Administración')}>
        <CiPower className="power-icon" style={{ color: divStatus['Administración'] === 'activado' ? 'green' : 'red' }} />
      </div>
      <div className="button-alert" onClick={() => openDiv('Recepción')}>
        <CiPower className="power-icon" style={{ color: divStatus['Recepción'] === 'activado' ? 'green' : 'red' }} />
      </div>
      <div className="button-alert" onClick={() => openDiv('Oficina')}>
        <CiPower className="power-icon" style={{ color: divStatus['Oficina'] === 'activado' ? 'green' : 'red' }} />
      </div>
      <div className="button-alert" onClick={() => openDiv('Recepción.')}>
        <CiPower className="power-icon" style={{ color: divStatus['Recepción.'] === 'activado' ? 'green' : 'red' }} />
      </div>
      <div className="button-alert" onClick={() => openDiv('Caseta_A.G')}>
        <CiPower className="power-icon" style={{ color: divStatus['Caseta_A.G'] === 'activado' ? 'green' : 'red' }} />
      </div>
      <div className="button-alert" onClick={() => openDiv('Caseta_L.V')}>
        <CiPower className="power-icon" style={{ color: divStatus['Caseta_L.V'] === 'activado' ? 'green' : 'red' }} />
      </div>
      <div className="button-alert" onClick={() => openDiv('Finajil')}>
        <CiPower className="power-icon" style={{ color: divStatus['Finajil'] === 'activado' ? 'green' : 'red' }} />
      </div>

      {/* Modal para cada div */}
      {activeDiv && (
        <div className="modal-overlay2" onClick={closeDiv}>
          <div className="modal-content2" style={{ backgroundImage: `url(${getImageForDiv(activeDiv)})` }}>
            <h3>{activeDiv}</h3>
          </div>
        </div>
      )}
    </div>
  );
};

export default ButtonAlert;
