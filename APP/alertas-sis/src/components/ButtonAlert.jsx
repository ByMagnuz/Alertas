import React, { useState } from 'react';
import { CiPower } from "react-icons/ci"; 
import '../styles/ButtonAlert.css'; 
import corpo from '../assets/corpo.png';

const ButtonAlert = () => {
  const [activeDiv, setActiveDiv] = useState(null); // Estado para controlar el div activo

  // Función para abrir el modal con el div seleccionado
  const openDiv = (divIndex) => {
    setActiveDiv(divIndex);
  };

  // Función para cerrar el modal
  const closeDiv = () => {
    setActiveDiv(null);
  };

  return (
    <div className="button-alert-container">
      {/* Div 1 */}
      <div className="button-alert" onClick={() => openDiv(1)}>
        <CiPower className="power-icon" />
        {/* Corpo */}
      </div>
      {/* Div 2 */}
      <div className="button-alert" onClick={() => openDiv(2)}>
        <CiPower className="power-icon" />
        {/* Palm */}
      </div>
      {/* Div 3 */}
      <div className="button-alert" onClick={() => openDiv(3)}>
        <CiPower className="power-icon" />
        {/* Recepción */}
      </div>
      {/* Div 4 */}
      <div className="button-alert" onClick={() => openDiv(4)}>
        <CiPower className="power-icon" />
        {/* Caseta 1 */}
      </div>
      {/* Div 5 */}
      <div className="button-alert" onClick={() => openDiv(5)}>
        <CiPower className="power-icon" />
        {/* Caseta 2 */}
      </div>
      {/* Div 6 */}
      <div className="button-alert" onClick={() => openDiv(6)}>
        <CiPower className="power-icon" />
        {/* Laboratorio */}
      </div>
      {/* Div 7 */}
      <div className="button-alert" onClick={() => openDiv(7)}>
        <CiPower className="power-icon" />
        {/* Otra 1 */}
      </div>
      {/* Div 8 */}
      <div className="button-alert" onClick={() => openDiv(8)}>
        <CiPower className="power-icon" />
        {/* Otra 2 */}
      </div>

      {/* Modal para cada div */}
      {activeDiv === 1 && (
        <div className="modal-overlay2" onClick={closeDiv}>
          <div className="modal-content2" style={{ backgroundImage: `url(${corpo})` }}>
            <h2>Div 1</h2>
          </div>
        </div>
      )}

      {activeDiv === 2 && (
        <div className="modal-overlay2" onClick={closeDiv}>
          <div className="modal-content2" style={{ backgroundImage: `url(${corpo})` }}>
            <h2>Div 2</h2>
          </div>
        </div>
      )}

      {activeDiv === 3 && (
        <div className="modal-overlay2" onClick={closeDiv}>
          <div className="modal-content2" style={{ backgroundImage: `url(${corpo})` }}>
            <h2>Div 3</h2>
          </div>
        </div>
      )}

      {activeDiv === 4 && (
        <div className="modal-overlay2" onClick={closeDiv}>
          <div className="modal-content2" style={{ backgroundImage: `url(${corpo})` }}>
            <h2>Div 4</h2>
          </div>
        </div>
      )}

      {activeDiv === 5 && (
        <div className="modal-overlay2" onClick={closeDiv}>
          <div className="modal-content2" style={{ backgroundImage: `url(${corpo})` }}>
            <h2>Div 5</h2>
          </div>
        </div>
      )}

      {activeDiv === 6 && (
        <div className="modal-overlay2" onClick={closeDiv}>
          <div className="modal-content2" style={{ backgroundImage: `url(${corpo})` }}>
            <h2>Div 6</h2>
          </div>
        </div>
      )}

      {activeDiv === 7 && (
        <div className="modal-overlay2" onClick={closeDiv}>
          <div className="modal-content2" style={{ backgroundImage: `url(${corpo})` }}>
            <h2>Div 7</h2>
          </div>
        </div>
      )}

      {activeDiv === 8 && (
        <div className="modal-overlay2" onClick={closeDiv}>
          <div className="modal-content2" style={{ backgroundImage: `url(${corpo})` }}>
            <h2>Div 8</h2>
          </div>
        </div>
      )}
    </div>
  );
};

export default ButtonAlert;
