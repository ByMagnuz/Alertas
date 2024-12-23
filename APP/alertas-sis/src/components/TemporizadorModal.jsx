import React, { useState, useEffect } from "react";
import "../styles/Temporizador.css";

const Temporizador = ({ initialMinutes, initialSeconds, onTimerEnd }) => {
  const [minutos, setMinutos] = useState(initialMinutes);
  const [segundos, setSegundos] = useState(initialSeconds);

  useEffect(() => {
    const interval = setInterval(() => {
      if (segundos === 0 && minutos === 0) {
        clearInterval(interval);
        if (onTimerEnd) onTimerEnd();
      } else if (segundos === 0) {
        setSegundos(59);
        setMinutos((prevMinutos) => prevMinutos - 1);
      } else {
        setSegundos((prevSegundos) => prevSegundos - 1);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [segundos, minutos, onTimerEnd]);

  const formatTime = (unit) => (unit < 10 ? `0${unit}` : unit);

  return (
    <div className="temporizador-container">
      <div className="bloque">
        <div className="tiempo">{formatTime(minutos)}</div>
        <p>MINUTOS</p>
      </div>
      <div className="bloque">
        <div className="tiempo">{formatTime(segundos)}</div>
        <p>SEGUNDOS</p>
      </div>
    </div>
  );
};

export default Temporizador;
