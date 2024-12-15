import React, { useEffect, useState } from 'react';
import '../styles/Sismos.css';
import { SiGooglemaps } from 'react-icons/si';
import SismoMapModal from './SismoMapModal';

const SismosHistory = () => {
  const [sismos, setSismos] = useState([]);
  const [rango, setRango] = useState('todos');
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    const fetchSismosData = async () => {
      try {
        const response = await fetch(`http://localhost:5000/api/sismos?rango=${rango}`);
        const data = await response.json();
        setSismos(data);
      } catch (error) {
        console.error('Error fetching sismos data:', error);
      }
    };
    fetchSismosData();
  }, [rango]);

  const handleRangoChange = (nuevoRango) => {
    setRango(nuevoRango);
  };

  return (
    <div className={`dynamic-sismos ${showModal ? 'modal-open' : ''}`}>
      <div className="sismos-history">
        <h2>Historial de Sismos</h2>

        <div className="filters">
          <select onChange={(e) => handleRangoChange(e.target.value)} value={rango}>
            <option value="todos">Todos</option>
            <option value="1">Último mes</option>
            <option value="3">Últimos 3 meses</option>
            <option value="6">Últimos 6 meses</option>
            <option value="12">Últimos 12 meses</option>
          </select>
        </div>

        <div className="table-containerSIS">
          <table>
            <thead>
              <tr>
                <th>Magnitud</th>
                <th>Fecha</th>
                <th>Hora</th>
                <th>Epicentro</th>
                <th>Profundidad</th>
              </tr>
            </thead>
            <tbody>
              {sismos.map((sismo, index) => (
                <tr key={index}>
                  <td>{sismo.magnitud}</td>
                  <td>{sismo.fecha}</td>
                  <td>{sismo.hora}</td>
                  <td>{sismo.epicentro}</td>
                  <td>{sismo.profundidad}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <SiGooglemaps
          className={`map-star-icon ${showModal ? 'active' : ''}`}
          onClick={() => setShowModal((prev) => !prev)}
        />
      </div>
        {showModal && <SismoMapModal onClose={() => setShowModal(false)} />}
    </div>
  );
};

export default SismosHistory;
