import React, { useState, useEffect } from 'react';
import ParameterConfigModal from './ParameterConfigModal';
import EarthquakeHistoryModal from './SismosHistoryModal';
import ActivationHistoryModal from './ActivationHistoryModal';
import '../styles/Sidebar.css';

const Content = ({ selectedOption }) => {
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [showEarthquakeModal, setShowEarthquakeModal] = useState(false);
  const [showActivationModal, setShowActivationModal] = useState(false);

  useEffect(() => {
    if (selectedOption === 'Configuración') {
      setShowConfigModal(true);
    } else if (selectedOption === 'Historial de Sismos') {
      setShowEarthquakeModal(true);
    } else if (selectedOption === 'Historial de Activaciones') {
      setShowActivationModal(true);
    } else {

      setShowConfigModal(false);
      setShowEarthquakeModal(false);
      setShowActivationModal(false);
    }
  }, [selectedOption]); 

  return (
    <div className="dynamic-content">
      {/* Modals */}
      {showConfigModal && (
        <ParameterConfigModal onClose={() => setShowConfigModal(false)} />
      )}
      {showEarthquakeModal && (
        <EarthquakeHistoryModal onClose={() => setShowEarthquakeModal(false)} />
      )}
      {showActivationModal && (
        <ActivationHistoryModal onClose={() => setShowActivationModal(false)} />
      )}
    </div>
  );
};

export default Content;
