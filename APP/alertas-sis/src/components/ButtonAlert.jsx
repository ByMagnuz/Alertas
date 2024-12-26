import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { CiPower } from "react-icons/ci";
import '../styles/ButtonAlert.css';
import Temporizador from "../components/TemporizadorModal";
import corpo from '../assets/corpo.png';
import specificImage1 from '../assets/Elevador_sis.png';
import specificImage2 from '../assets/Elevador_Admin.png';
import specificImage3 from '../assets/2PisoRecepcion.png';
import specificImage4 from '../assets/2PisoOficina.png';
import specificImage5 from '../assets/Recepcion.png';
import specificImage6 from '../assets/Caseta_L.V.png';
import specificImage7 from '../assets/Caseta_A.G.png';
import specificImage8 from '../assets/corpo.png';

const excludeNames = ['ESP32_Inicial'];

const ButtonAlert = () => {
  const [activeDiv, setActiveDiv] = useState(null);
  const [divStatus, setDivStatus] = useState({
    Sistemas: { status: 'Inactivo', activacion: '---' },
    Administración: { status: 'Inactivo', activacion: '---' },
    Recepción1: { status: 'Inactivo', activacion: '---' },
    Oficina: { status: 'Inactivo', activacion: '---' },
    Recepción2: { status: 'Inactivo', activacion: '---' },
    Caseta_LV: { status: 'Inactivo', activacion: '---' },
    Caseta_AG: { status: 'Inactivo', activacion: '---' },
    Finajil: { status: 'Inactivo', activacion: '---' },
  });

  const [timerConfig, setTimerConfig] = useState(null); 
  const [showTimer, setShowTimer] = useState(false)

  const images = useMemo(() => ({
    Sistemas: specificImage1,
    Administración: specificImage2,
    Recepción1: specificImage3,
    Oficina: specificImage4,
    Recepción2: specificImage5,
    Caseta_LV: specificImage6,
    Caseta_AG: specificImage7,
    Finajil: specificImage8,
    default: corpo,
  }), []);

  const getImageForDiv = useCallback((divName) => {
    return images[divName] || images.default;
  }, [images]);

  useEffect(() => {
    let socket;
    const timers = {};

    const reconnect = () => {
      console.log("Intentando reconectar WebSocket...");
      setTimeout(() => {
        initializeWebSocket();
      }, 5000);
    };

    const initializeWebSocket = () => {
      socket = new WebSocket('ws://localhost:8080');

      socket.onopen = () => {
        console.log("WebSocket conectado.");
      };

      socket.onmessage = (event) => {
        const data = JSON.parse(event.data);
        const { nombre, alertType, tipo } = data;

        if (!excludeNames.includes(nombre)) {
          setDivStatus(prevStatus => {
            const updatedStatus = { ...prevStatus };

            if (alertType === 'check-in') {
              updatedStatus[nombre] = {
                ...updatedStatus[nombre],
                status: 'Activado',
              };
            } else if (alertType === 'no-check-in') {
              updatedStatus[nombre] = {
                ...updatedStatus[nombre],
                status: 'Inactivo',
                activacion: '---',
              };
            }

            if (tipo) {
              updatedStatus[nombre] = {
                ...updatedStatus[nombre],
                activacion: tipo,
              };

              if (timers[nombre]) {
                clearTimeout(timers[nombre]);
              }

              if (tipo === "Evacuacion") {
                setTimerConfig({ minutes: 0, seconds: 30 });
                setShowTimer(true);
              } else if (tipo === "Alertamiento") {
                setTimerConfig({ minutes: 1, seconds: 30 });
                setShowTimer(true);
              }

              timers[nombre] = setTimeout(() => {
                setDivStatus(prevStatus => ({
                  ...prevStatus,
                  [nombre]: {
                    ...prevStatus[nombre],
                    activacion: '---',
                  },
                }));
                delete timers[nombre];
              }, 5 * 60 * 1000); 


            }

            return updatedStatus;
          });
        }
      };

      socket.onclose = () => {
        console.log("WebSocket desconectado. Reconectando...");
        reconnect();
      };

      socket.onerror = (error) => {
        console.error("WebSocket error:", error);
        socket.close();
      };
    };

    initializeWebSocket();

    return () => {
      Object.values(timers).forEach(clearTimeout);
      if (socket) {
        socket.close();
        console.log("WebSocket cerrado.");
      }
    };
  }, []);

  const openDiv = (divName) => {
    setActiveDiv(divName);
  };

  const closeDiv = () => {
    setActiveDiv(null);
  };

  return (
    <div className="button-alert-container">
      {Object.keys(divStatus).map((name) => (
        <div key={name} className="button-alert" onClick={() => openDiv(name)}>

          <div className="button-info">
            <p><strong>Name:</strong> {name}</p>
            <p><strong>Status:</strong> {divStatus[name]?.status || 'Desconocido'}</p>
            <p><strong>Activación:</strong> {divStatus[name]?.activacion || '---'}</p>
          </div>
          <CiPower
            className="power-icon"
            style={{ color: divStatus[name]?.status === 'Activado' ? 'green' : 'red' }}
          />
        </div>
      ))}

      {activeDiv && (
        <div className="modal-overlay2" onClick={closeDiv}>
          <div
            className="modal-content2"
            style={{ backgroundImage: `url(${getImageForDiv(activeDiv)})` }}
          >
            <h3>{activeDiv}</h3>
          </div>
        </div>
      )}
      {showTimer && timerConfig && (
        <Temporizador
          initialMinutes={timerConfig.minutes}
          initialSeconds={timerConfig.seconds}
          onTimerEnd={() => setShowTimer(false)}
        />
        
      )}
    </div>
  );
};

export default ButtonAlert;
