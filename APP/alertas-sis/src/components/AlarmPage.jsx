import React, { useState, useEffect } from 'react';
import { RiAlarmWarningFill } from "react-icons/ri";
import '../styles/AlarmPage.css';

const AlarmPage = () => {
  const [alarmState, setAlarmState] = useState('desactivada'); // 'desactivada', 'encendida', 'activada', 'sismo'
  const [sismoMessage, setSismoMessage] = useState('');

  useEffect(() => {
    // Conectar al servidor WebSocket
    const socket = new WebSocket('ws://localhost:8080');

    
    socket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      console.log("Datos recibidos:", data);

      // Actualizar el estado de la alarma según la señal recibida
      if (data.alertType === 'ControlConectado') {
        setAlarmState('desactivada');
      } else if (data.alertType === 'EncendidoTorreta') {
        setAlarmState('encendida');
      } else if (data.alertType === 'Sirena') {
        setAlarmState('activada');
      }else if (data.alertType === 'Sismo') {
        setAlarmState('sismo');
        setSismoMessage(data.mensaje || '¡SISMO EN PROGRESO!');
      }else if (data.alertType === 'no-check-in' && data.nombre === 'ESP32_Inicial'){
        setAlarmState('desactivada');
        console.log('No se recibio el check-in de ESP32_Inicial');
      }
    };

    socket.onclose = () => {
      console.log('Conexión WebSocket cerrada');
    };
    return () => {
      socket.close();
    };
  }, []);

  return (
    <div className="alarm-container">
      {/* Div para el icono de la alarma */}
      <div className="alarm-icon-container">
        <RiAlarmWarningFill className={`alarm-icon ${alarmState === 'activada' ? 'active' : alarmState === 'encendida' ? 'encendida' : ''}`} />
      </div>

      {/* Div para la alerta */}
      <div className="alert-container">
        {alarmState === 'desactivada' && (
          <div className="warning">
            ⚠️ Alarma desactivada ⚠️
            
          </div>
        )}
        {alarmState === 'encendida' && (
          // <div className="warning" style={{ backgroundColor: 'reen', color: 'black' }}>
          //   🔔 Alarma Encendida 🔔
          // </div>
          <div  >
        </div>
        )}
        {alarmState === 'activada' && (
          <div className="warning" style={{ backgroundColor: 'green', color: 'white', animation: 'pulse 1.5s infinite' }}>
            🚨 Sirena Activada 🚨
          </div>
        )}
        {alarmState === 'sismo' && (
          <div className="warning" style={{backgroundColor: 'green', color: 'white', animation: 'pulse 1.5s infinite' }}>
            {sismoMessage}
          </div>
        )}
      </div>
    </div>
  );
};

export default AlarmPage;
