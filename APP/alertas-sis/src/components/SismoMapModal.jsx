import React, { useEffect, useState } from 'react';
import '../styles/Login.css';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

const SismoMapModal = ({ onClose }) => {
  const [sismos, setSismos] = useState([]);

  useEffect(() => {
    const fetchSismosData = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/sismos/latlong');
        const data = await response.json();
        setSismos(data);
      } catch (error) {
        console.error('Error al obtener los datos de sismos:', error);
      }
    };

    fetchSismosData();
  }, []);

  return (
    <div className="modal-overlayM">
      <div className="modal-contentM">
        <button className="close-button" onClick={onClose}>
          X
        </button>
        <h2>Mapa de Sismos</h2>

        <div style={{ width: '100%', height: '400px', marginTop: '20px' }}>
          <MapContainer
            center={[19.294905673892874, -99.6402682600406]}
            zoom={5}
            style={{ width: '100%', height: '100%' }}
          >
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            />
            {sismos.map((sismo, index) => (
              <CircleMarker
                key={index}
                center={[sismo.latitud, sismo.longitud]}
                radius={6} 
                pathOptions={{
                  color: 'red',
                  fillColor: 'red',
                  fillOpacity: 0.7,
                }}
              >
                <Popup>
                  <strong>Magnitud:</strong> {sismo.magnitud} <br />
                  <strong>Fecha:</strong> {sismo.fecha} <br />
                  <strong>Hora:</strong> {sismo.hora} <br />
                  <strong>Epicentro:</strong> {sismo.epicentro} <br />
                  <strong>Profundidad:</strong> {sismo.profundidad} km
                </Popup>
              </CircleMarker>
            ))}
          </MapContainer>
        </div>
      </div>
    </div>
  );
};

export default SismoMapModal;
