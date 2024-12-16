import React, { useEffect, useState } from 'react';
import '../styles/Sismos.css';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

const SismoMap = () => {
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
    <div className="map-containerS">
      <h2>Mapa de Sismos</h2>
      <MapContainer
        center={[19.294905673892874, -99.6402682600406]}
        zoom={4}
        style={{ width: '100%', height: '200px' }}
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
  );
};

export default SismoMap;
