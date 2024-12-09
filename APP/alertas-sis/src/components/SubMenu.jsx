import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import '../styles/Sidebar.css';

const SubMenu = ({ item, onOptionClick }) => {
  const [subnav, setSubnav] = useState(false);

  const showSubnav = () => setSubnav(!subnav);

  return (
    <>
      <Link
        to={item.path}
        className="sidebar-link"
        onClick={() => {
          if (item.subNav) showSubnav();
          onOptionClick(item.title);
        }}
      >
        <div>
          {item.icon}
          <span className="sidebar-label">{item.title}</span>
        </div>
        <div>
          {item.subNav && subnav
            ? item.iconOpened
            : item.subNav
            ? item.iconClosed
            : null}
        </div>
      </Link>
      {subnav &&
        item.subNav.map((subItem, index) => (
          <Link to={subItem.path} className="dropdown-link" key={index}>
            {subItem.icon}
            <span className="sidebar-label">{subItem.title}</span>
          </Link>
        ))}
    </>
  );
};

export default SubMenu;
