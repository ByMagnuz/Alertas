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
      <div className="alarm-content">
        <div className="alarm-icon-container">
          <RiAlarmWarningFill className={`alarm-icon ${isActive ? 'active' : ''}`} />
          {!isActive && (
            <div className="warning">
              ⚠️ Alarma desactivada ⚠️
            </div>
          )}
        </div>
        <button className="toggle-button" onClick={toggleAlarm}>
          {isActive ? 'Apagar Alarma' : 'Encender Alarma'}
        </button>
      </div>
    </div>
  );
};

export default AlarmPage;
