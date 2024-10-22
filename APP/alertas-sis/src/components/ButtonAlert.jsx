import React, { useState } from 'react';
import { CiPower } from "react-icons/ci"; 
import '../styles/ButtonAlert.css'; 
import corpo from '../assets/corpo.png'; //

const ButtonAlert = () => {
  const [activeDiv, setActiveDiv] = useState(null); 
  const [divStatus, setDivStatus] = useState({
    1: false, 2: false, 3: false, 4: false, 5: false, 6: false, 7: false, 8: false
  }); 

  // Función para abrir el modal con el div seleccionado
  const openDiv = (divIndex) => {
    setActiveDiv(divIndex);
  };

  // Función para cerrar el modal
  const closeDiv = () => {
    setActiveDiv(null);
  };

  // Función para cambiar el estado de un div (true/false)
  const toggleDivStatus = (divIndex) => {
    setDivStatus(prevStatus => ({
      ...prevStatus,
      [divIndex]: !prevStatus[divIndex]
    }));
  };

  return (
    <div className="button-alert-container">
      {/* Div 1 */}
      <div className="button-alert" onClick={() => openDiv(1)}>
        <CiPower className="power-icon" style={{ color: divStatus[1] ? 'green' : 'red' }} />
        <button onClick={(e) => { e.stopPropagation(); toggleDivStatus(1); }}>Activar Div 1</button>
      </div>
      {/* Div 2 */}
      <div className="button-alert" onClick={() => openDiv(2)}>
        <CiPower className="power-icon" style={{ color: divStatus[2] ? 'green' : 'red' }} />
        <button onClick={(e) => { e.stopPropagation(); toggleDivStatus(2); }}>Activar Div 2</button>
      </div>
      {/* Div 3 */}
      <div className="button-alert" onClick={() => openDiv(3)}>
        <CiPower className="power-icon" style={{ color: divStatus[3] ? 'green' : 'red' }} />
        <button onClick={(e) => { e.stopPropagation(); toggleDivStatus(3); }}>Activar Div 3</button>
      </div>
      {/* Div 4 */}
      <div className="button-alert" onClick={() => openDiv(4)}>
        <CiPower className="power-icon" style={{ color: divStatus[4] ? 'green' : 'red' }} />
        <button onClick={(e) => { e.stopPropagation(); toggleDivStatus(4); }}>Activar Div 4</button>
      </div>
      {/* Div 5 */}
      <div className="button-alert" onClick={() => openDiv(5)}>
        <CiPower className="power-icon" style={{ color: divStatus[5] ? 'green' : 'red' }} />
        <button onClick={(e) => { e.stopPropagation(); toggleDivStatus(5); }}>Activar Div 5</button>
      </div>
      {/* Div 6 */}
      <div className="button-alert" onClick={() => openDiv(6)}>
        <CiPower className="power-icon" style={{ color: divStatus[6] ? 'green' : 'red' }} />
        <button onClick={(e) => { e.stopPropagation(); toggleDivStatus(6); }}>Activar Div 6</button>
      </div>
      {/* Div 7 */}
      <div className="button-alert" onClick={() => openDiv(7)}>
        <CiPower className="power-icon" style={{ color: divStatus[7] ? 'green' : 'red' }} />
        <button onClick={(e) => { e.stopPropagation(); toggleDivStatus(7); }}>Activar Div 7</button>
      </div>
      {/* Div 8 */}
      <div className="button-alert" onClick={() => openDiv(8)}>
        <CiPower className="power-icon" style={{ color: divStatus[8] ? 'green' : 'red' }} />
        <button onClick={(e) => { e.stopPropagation(); toggleDivStatus(8); }}>Activar Div 8</button>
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
