import React, { useState } from 'react';
import '../styles/DropdownMenu.css';
import ParameterConfigModal from './ParameterConfigModal'; 
import EarthquakeHistoryModal from './EarthquakeHistoryModal'; 
import ActivationHistoryModal from './ActivationHistoryModal'; 

const DropdownMenu = ({ onOptionClick }) => {
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [showEarthquakeModal, setShowEarthquakeModal] = useState(false);
  const [showActivationModal, setShowActivationModal] = useState(false);

  return (
    <div className="dropdown-menu">
      <button className="menu-option" onClick={() => setShowConfigModal(true)}>
        Configuración de Parámetros
      </button>
      <button className="menu-option" onClick={() => setShowEarthquakeModal(true)}>
        Historial de Sismos
      </button>
      <button className="menu-option" onClick={() => setShowActivationModal(true)}>
        Historial de Activaciones
      </button>

      {/* Modal de Configuración de Parámetros */}
      {showConfigModal && (
        <ParameterConfigModal onClose={() => setShowConfigModal(false)} />
      )}

      {/* Modal de Historial de Sismos */}
      {showEarthquakeModal && (
        <EarthquakeHistoryModal onClose={() => setShowEarthquakeModal(false)} />
      )}

      {/* Modal de Historial de Activaciones */}
      {showActivationModal && (
        <ActivationHistoryModal onClose={() => setShowActivationModal(false)} />
      )}
    </div>
  );
};

export default DropdownMenu;
