import React, { useState } from 'react';
import { RiAlarmWarningFill } from "react-icons/ri"; 
import '../styles/AlarmPage.css'; 

const AlarmPage = () => {
  const [isActive, setIsActive] = useState(false);

  const toggleAlarm = () => {
    setIsActive(!isActive);
  };

  return (
    <div className="alarm-container">
      {/* Div para el botón de encender */}
      <div className="button-container">
        <button className="toggle-button" onClick={toggleAlarm}>
          {isActive ? 'Apagar Alarma' : 'Encender Alarma'}
        </button>
      </div>

      {/* Div para el icono de la alarma */}
      <div className="alarm-icon-container">
        <RiAlarmWarningFill className={`alarm-icon ${isActive ? 'active' : ''}`} />
      </div>

      {/* Div para la alerta */}
      <div className="alert-container">
        {!isActive && (
          <div className="warning">
            ⚠️ Alarma desactivada ⚠️
          </div>
        )}
      </div>
    </div>
  );
};

export default AlarmPage;
