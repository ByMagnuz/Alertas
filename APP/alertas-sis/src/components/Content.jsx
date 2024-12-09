import React from 'react';

const Content = ({ selectedOption }) => {
  const renderContent = () => {
    switch (selectedOption) {
      case 'Inicio':
        return <p>Inicio</p>;
      case 'Historial de Activaciones':
        return <p>Historial de activaciones.</p>;
      case 'Configuración':
        return <p>Configuraciones del Parametros.</p>;
      case 'Historial de Sismos':
        return <p>historial de sismos recientes.</p>;
      default:
        return <p>.......</p>;
    }
  };

  return <div className="dynamic-content">{renderContent()}</div>;
};

export default Content;
