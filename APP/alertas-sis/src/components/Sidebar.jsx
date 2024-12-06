import React, { useState } from 'react';
import '../styles/Sidebar.css'; 



const Sidebar = () => {
  const [isActive, setIsActive] = useState(false);

  const toggleSidebar = () => {
    setIsActive(!isActive);
  };

  return (
    <div className={`sidebar ${isActive ? 'active' : ''}`}>
      <div className="logo_content">
        <div className="logo">
          <span className="logo_name">Maxima Sensación</span>
        </div>
        <i className="bx bx-menu" id="btn" onClick={toggleSidebar}></i>
      </div>
      <ul className="nav_list">
            <li>
        <button>
            <i className="bx bx-grid-alt"></i>
            <span className="links_name">Dashboard</span>
        </button>
        <span className="tooltip">Dashboard</span>
        </li>
        <li>
        <button>
            <i className="bx bx-user"></i>
            <span className="links_name">User</span>
        </button>
        <span className="tooltip">User</span>
        </li>
        <li>
        <button>
            <i className="bx bx-chat"></i>
            <span className="links_name">Messages</span>
        </button>
        <span className="tooltip">Messages</span>
        </li>
        <li>
        <button>
            <i className="bx bx-cog"></i>
            <span className="links_name">Settings</span>
        </button>
        <span className="tooltip">Settings</span>
        </li>
      </ul>
      <div className="content">
        <div className="user">
          <div className="user_details">
            <img src="https://via.placeholder.com/45" alt="User" />
            <div className="name_job">
              <div className="name">Admin</div>
            </div>
          </div>
          <i className="bx bx-log-out" id="log_out"></i>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
