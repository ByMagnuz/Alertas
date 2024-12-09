import React from 'react';

const Content = ({ selectedOption }) => {
  const renderContent = () => {
    switch (selectedOption) {
      case 'Dashboard':
        return <p>Bienvenido al Dashboard</p>;
      case 'Historial de Activaciones':
        return <p>Aquí puedes ver el historial de activaciones.</p>;
      case 'Configuración':
        return <p>Ajusta las configuraciones del sistema.</p>;
      case 'Reportes de Sismos':
        return <p>Consulta los reportes de sismos recientes.</p>;
      default:
        return <p>Selecciona una opción del menú.</p>;
    }
  };

  return <div className="dynamic-content">{renderContent()}</div>;
};

export default Content;
