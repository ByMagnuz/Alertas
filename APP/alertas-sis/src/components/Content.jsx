import React from 'react';
import ActivationHistory from './ActivationHistoryModal';
import EarthquakeHistory from './SismosHistoryModal';
import ParameterConfig from './ParameterConfigModal';

const Content = ({ selectedOption }) => {
  const renderContent = () => {
    switch (selectedOption) {
      case 'Historial de Activaciones':
        return <ActivationHistory />;
      case 'Historial de Sismos':
        return <EarthquakeHistory />;
      case 'Configuración':
        return <ParameterConfig />;
      default:
    }
  };

  return <div className="dynamic-content">{renderContent()}</div>;
};

export default Content;
