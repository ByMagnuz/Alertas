import React, { useState } from 'react';
import '../styles/Parameter.css';
import { MapContainer, TileLayer, Circle } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

const MapsModal = ({ onClose }) => {
  const [center] = useState([19.294905673892874, -99.6402682600406]); 
  const [radius, setRadius] = useState(100); 

  const handleRadiusChange = (e) => {
    setRadius(e.target.value);
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <button className="close-button" onClick={onClose}>
          X
        </button>
        <h2>Distancia del Radio</h2>

        <div style={{ width: '100%', height: '400px', marginBottom: '20px' }}>
          <MapContainer
            center={center}
            zoom={7}
            style={{ width: '100%', height: '100%' }}
          >
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            />
            <Circle
              center={center}
              radius={radius * 1000} 
              pathOptions={{ color: 'blue', fillColor: 'blue', fillOpacity: 0.2 }}
            />
          </MapContainer>
        </div>

        <div className="slider-container">
          <label htmlFor="radius-slider">
            Radio: <strong>{radius} km</strong>
          </label>
          <input
            id="radius-slider"
            type="range"
            min="0.001"
            max="1000"
            step="10"
            value={radius}
            onChange={handleRadiusChange}
          />
        </div>
      </div>
    </div>
  );
};

export default MapsModal;
