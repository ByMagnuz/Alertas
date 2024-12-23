import React, { useEffect, useState, useCallback } from 'react';
import '../styles/historialACT.css';

const ActivationHistory = () => {
  const [activaciones, setActivaciones] = useState([]);
  const [rango, setRango] = useState('10');
  const [nombreFiltro, setNombreFiltro] = useState('');
  const [tipoFiltro, setTipoFiltro] = useState('');

  const fetchActivacionesData = useCallback(async () => {
    try {
      const response = await fetch(
        `http://localhost:5000/api/activaciones?rango=${rango}&nombre=${nombreFiltro}&tipo=${tipoFiltro}`
      );
      const data = await response.json();
      setActivaciones(data);
    } catch (error) {
      console.error('Error fetching activaciones data:', error);
    }
  }, [rango, nombreFiltro, tipoFiltro]);

  useEffect(() => {
    fetchActivacionesData();
  }, [fetchActivacionesData]);

  const handleRangoChange = (nuevoRango) => {
    setRango(nuevoRango);
  };

  const handleNombreChange = (event) => {
    setNombreFiltro(event.target.value);
  };

  const handleTipoChange = (event) => {
    setTipoFiltro(event.target.value);
  };

  return (
    <div className="activation-history">
      <h2>Historial de Activaciones</h2>
      <div className="filters">
        <select onChange={(e) => handleRangoChange(e.target.value)} value={rango}>
          <option value="todos">Todos</option>
          <option value="1">Último mes</option>
          <option value="3">Últimos 3 meses</option>
          <option value="6">Últimos 6 meses</option>
          <option value="12">Últimos 12 meses</option>
        </select>

        <select onChange={handleNombreChange} value={nombreFiltro}>
          <option value="">Ubicación</option>
          <option value="Elevador">Elevador</option>
          <option value="Laboratorio">Laboratorio</option>
          <option value="Sismo">Sismo</option>
        </select>

        <select onChange={handleTipoChange} value={tipoFiltro}>
          <option value="">Alerta</option>
          <option value="Alertamiento">Alertamiento</option>
          <option value="Evacuación">Evacuación</option>
        </select>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Tipo</th>
              <th>Fecha</th>
              <th>Hora</th>
            </tr>
          </thead>
          <tbody>
            {activaciones.map((activacion, index) => (
              <tr key={index}>
                <td>{activacion.nombre}</td>
                <td>{activacion.tipo}</td>
                <td>{activacion.fecha}</td>
                <td>{activacion.hora}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ActivationHistory;
