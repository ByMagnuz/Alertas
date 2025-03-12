import React from 'react';
import ActivationHistory from './ActivationHistoryModal';
import EarthquakeHistory from './SismosHistoryModal';
import ParameterConfig from './ParameterConfigModal';
import Registro from './RegisterUser';

const Content = ({ selectedOption }) => {
  const contentMap = {
    'Historial de Activaciones': <ActivationHistory />,
    'Historial de Sismos': <EarthquakeHistory />,
    'Configuración': <ParameterConfig />,
    'Registro de Usuarios': <Registro />,
  };
  
  return <div className="dynamic-content">{contentMap[selectedOption]}</div>;
};

export default Content;
