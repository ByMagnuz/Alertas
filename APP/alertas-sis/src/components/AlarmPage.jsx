import React, { useState, useEffect } from 'react';
import { RiAlarmWarningFill } from "react-icons/ri";
import '../styles/AlarmPage.css';

const AlarmPage = () => {
  const [alarmState, setAlarmState] = useState('desactivada'); // 'desactivada', 'encendida', 'activada'

  useEffect(() => {
    // Conectar al servidor WebSocket
    const socket = new WebSocket('ws://localhost:8080');

    // Manejar la recepción de mensajes desde el servidor WebSocket
    socket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.alarmState) {
        setAlarmState(data.alarmState);
      }
    };

    // Limpiar la conexión al desmontar el componente
    return () => {
      socket.close();
    };
  }, []);

  // Función para alternar entre desactivada y encendida
  const toggleAlarm = () => {
    if (alarmState === 'desactivada') {
      setAlarmState('encendida');
    } else if (alarmState === 'encendida') {
      setAlarmState('desactivada');
    }
  };

  // Función para activar la alarma
  const activateAlarm = () => {
    if (alarmState === 'encendida') {
      setAlarmState('activada');
    }
  };

  return (
    <div className="alarm-container">
      {/* Div para el botón de encender/apagar */}
      <div className="button-container">
        <button className="toggle-button" onClick={toggleAlarm}>
          {alarmState === 'desactivada' ? 'Encender Alarma' : 'Apagar Alarma'}
        </button>
      </div>

      {/* Div para el icono de la alarma */}
      <div className="alarm-icon-container" onClick={activateAlarm}>
        <RiAlarmWarningFill className={`alarm-icon ${alarmState === 'activada' ? 'active' : alarmState === 'encendida' ? 'encendida' : ''}`} />
      </div>

      {/* Div para la alerta */}
      <div className="alert-container">
        {alarmState === 'desactivada' && (
          <div className="warning">
            ⚠️ Alarma desactivada ⚠️
          </div>
        )}
        {alarmState === 'activada' && (
          <div className="warning" style={{ backgroundColor: 'green', color: 'white', animation: 'pulse 1.5s infinite' }}>
            🚨 Alarma Activada 🚨
          </div>
        )}
      </div>
    </div>
  );
};

export default AlarmPage;
