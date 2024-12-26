import React, { useState, useEffect, useCallback } from 'react';
import { RiAlarmWarningFill } from "react-icons/ri";
import '../styles/AlarmPage.css';
import Temporizador from "../components/TemporizadorModal";

const AlarmPage = () => {
  const [alarmState, setAlarmState] = useState('desactivada'); // 'desactivada', 'encendida', 'activada', 'sismo'
  const [sismoMessage, setSismoMessage] = useState('');
  const [isSismoActive, setIsSismoActive] = useState(false); 
  const [timer, setTimer] = useState(null);
  const [timerConfig, setTimerConfig] = useState(null); 
  const [showTimer, setShowTimer] = useState(false)

  // Función para limpiar el temporizador
  const clearTimer = useCallback(() => {
    if (timer) {
      clearTimeout(timer);
      setTimer(null);
    }
  }, [timer]);
  //Funcion para iniciar el Temporizador 
  const startTimer = useCallback(() => {
    clearTimer();
    setShowTimer(true);
    setTimerConfig({ minutes: 0, seconds: 30 });
    
    const newTimer = setTimeout(() => {
      setIsSismoActive(false);
      setAlarmState("desactivada");
      setShowTimer(false);
    }, 30000);

   setTimer(newTimer); 
  }, [clearTimer]);

  useEffect(() => {
    const socket = new WebSocket('ws://localhost:8080');

    socket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      console.log("Datos recibidos:", data);

      // Si la señal es 'Sismo' y no está activa otra señal de sismo
      if (data.alertType === 'Sismo' && !isSismoActive) {
        setIsSismoActive(true); 
        setAlarmState('Sismo');
        setSismoMessage(data.mensaje || '¡SISMO EN PROGRESO!');
        startTimer(); 
      } 
      
      // Si otra señal llega y no hay prioridad de sismo
      else if (!isSismoActive) {
        if (data.alertType === 'ControlConectado') {
          clearTimer();
          setAlarmState('desactivada');
        } else if (data.alertType === 'EncendidoTorreta') {
          clearTimer();
          setAlarmState('encendida');
        } else if (data.alertType === 'Sirena') {
          clearTimer();
          setAlarmState('activada');
        } else if (data.alertType === 'no-check-in' && data.nombre === 'ESP32_Inicial') {
          clearTimer();
          setAlarmState('desactivada');
          console.log('No se recibió el check-in de ESP32_Inicial');
        }
      }
    };

    socket.onclose = () => {
      console.log('Conexión WebSocket cerrada');
    };

    return () => {
      socket.close();
      clearTimer();
    };
  }, [isSismoActive, startTimer, clearTimer]);

  return (
    <div className="alarm-container">
      {/* Div para el icono de la alarma */}
      <div className="alarm-icon-timer">
        <div className="alarm-icon-container">
          <RiAlarmWarningFill className={`alarm-icon ${alarmState === 'activada' ? 'active' :
            alarmState === 'encendida' ? 'encendida' : alarmState === 'Sismo' ? 'Sismo' : ''}`} />
        </div>
      {/* Temporizador */}
      {showTimer && timerConfig && (
          <Temporizador
            initialMinutes={timerConfig.minutes}
            initialSeconds={timerConfig.seconds}
            onTimerEnd={() => setShowTimer(false)}
          />
        )}
      </div>

      {/* Div para la alerta */}
      <div className="alert-container">
        {alarmState === 'desactivada' && (
          <div className="warning">
            ⚠️ Alarma desactivada ⚠️
          </div>
        )}
        {alarmState === 'encendida' && (
          <div >
          </div>
        )}
        {alarmState === 'activada' && (
          <div className="warning" style={{ backgroundColor: 'green', color: 'white', animation: 'pulse 1.5s infinite' }}>
            🚨 Sirena Activada 🚨
          </div>
        )}
        {alarmState === 'Sismo' && (
          <div className="warning" style={{ backgroundColor: 'green', color: 'white', animation: 'pulse 1.5s infinite' }}>
            {sismoMessage}
          </div>
        )}
      </div>
    </div>
  );
};

export default AlarmPage;
