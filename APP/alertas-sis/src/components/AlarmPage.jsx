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
  // const [alarmState, setAlarmState] = useState('Sismo'); 
  // const [sismoMessage, setSismoMessage] = useState('¡SISMO EN PROGRESO!');
  // const [isSismoActive, setIsSismoActive] = useState(true); 
  // const [timer, setTimer] = useState(null);
  // const [timerConfig, setTimerConfig] = useState({ minutes: 10, seconds: 30 }); 
  // const [showTimer, setShowTimer] = useState(true); 
  
   // Función para limpiar el temporizador
   const clearTimer = useCallback(() => {
    if (timer) {
      clearTimeout(timer);
      setTimer(null);
    }
  }, [timer]);

  // Función para manejar el temporizador para Evacuacion y Alertamiento
  const handleTimer = useCallback(
    (tipo) => {
      clearTimer();

      if (tipo === "Evacuacion") {
        setTimerConfig({ minutes: 0, seconds: 30 });
        setShowTimer(true);

        const newTimer = setTimeout(() => {
          setShowTimer(false);
        }, 30000); 
        setTimer(newTimer);
      } else if (tipo === "Alertamiento") {
        setTimerConfig({ minutes: 1, seconds: 30 });
        setShowTimer(true);

        const newTimer = setTimeout(() => {
          setShowTimer(false);
        }, 90000); // 1 minuto 30 segundos
        setTimer(newTimer);
      }
    },
    [clearTimer]
  );

  // Función para manejar la lógica completa para Sismo
  const handleSismo = useCallback(
    (data) => {
      clearTimer();

      setIsSismoActive(true);
      setAlarmState("Sismo");
      setSismoMessage(data.mensaje || "¡SISMO EN PROGRESO!");
      setTimerConfig({ minutes: 0, seconds: 30 });
      setShowTimer(true);

      const newTimer = setTimeout(() => {
        setIsSismoActive(false);
        setAlarmState("desactivada");
        setShowTimer(false);
      }, 30000); 
      setTimer(newTimer);
    },
    [clearTimer]
  );

  useEffect(() => {
    const socket = new WebSocket("ws://localhost:8080");

    socket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      console.log("Datos recibidos:", data);

      const { alertType, tipo } = data;

      // Manejar alertas de tipo 'Sismo'
      if (alertType === "Sismo" && !isSismoActive) {
        handleSismo(data);
      }
      // Manejar alertas de tipo 'Evacuacion' o 'Alertamiento'
      else if (tipo === "Evacuacion" || tipo === "Alertamiento") {
        handleTimer(tipo);
      }
      // Manejar otras señales cuando no hay prioridad de sismo
      else if (!isSismoActive) {
        if (alertType === "ControlConectado") {
          clearTimer();
          setAlarmState("desactivada");
        } else if (alertType === "EncendidoTorreta") {
          clearTimer();
          setAlarmState("encendida");
        } else if (alertType === "Sirena") {
          clearTimer();
          setAlarmState("activada");
        } else if (alertType === "no-check-in" && data.nombre === "ESP32_Inicial") {
          clearTimer();
          setAlarmState("desactivada");
          console.log("No se recibió el check-in de ESP32_Inicial");
        }
      }
    };

    socket.onclose = () => {
      console.log("Conexión WebSocket cerrada");
    };

    return () => {
      socket.close();
      clearTimer();
    };
  }, [isSismoActive, handleSismo, handleTimer, clearTimer]);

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
