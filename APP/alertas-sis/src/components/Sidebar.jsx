import React, { useState } from 'react';
import * as FaIcons from 'react-icons/fa';
import * as AiIcons from 'react-icons/ai';
import { SidebarData } from './SidebarData';
import SubMenu from './SubMenu';
import { IconContext } from 'react-icons/lib';
import '../styles/Sidebar.css';

const Sidebar = ({ onSelectOption, onToggleSidebar }) => {
  const [sidebar, setSidebar] = useState(false);

  const toggleSidebar = () => {
    setSidebar(!sidebar);
    onToggleSidebar();
  };

  const isCompact = window.innerWidth <= 480;

  return (
    <>
      <IconContext.Provider value={{ color: '#fff' }}>
        <div className="nav-icon" onClick={toggleSidebar}>
          <FaIcons.FaBars />
        </div>
        <nav className={`sidebar-nav ${sidebar ? 'active' : ''} ${isCompact ? 'compact' : ''}`}>
          <div className="sidebar-wrap">
            <div className="sidebar-close-icon" onClick={toggleSidebar}>
              <AiIcons.AiOutlineClose />
            </div>
            {SidebarData.map((item, index) => (
              <SubMenu item={item} key={index} onOptionClick={onSelectOption} />
            ))}
          </div>
        </nav>
      </IconContext.Provider>
    </>
  );
};

export default Sidebar;
