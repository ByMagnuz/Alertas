import React from 'react';
import * as AiIcons from 'react-icons/ai';
import * as IoIcons from 'react-icons/io';

export const SidebarData = [
  {
    title: 'Inicio',
    path: '/dashboard',
    icon: <AiIcons.AiFillHome />,
  },
  {
    title: 'Historial de Activaciones',
    path: '/activaciones',
    icon: <IoIcons.IoIosPaper />,
  },
  {
    title: 'Historial de Sismos',
    path: '/reportes',
    icon: <IoIcons.IoMdAnalytics />,
  },
  {
    title: 'Configuración',
    path: '/configuracion',
    icon: <IoIcons.IoMdSettings />,
  },
  {
    title: 'Registro de Usuarios',
    path: '/registro',
    icon: <IoIcons.IoIosPersonAdd/>,
  },
];
