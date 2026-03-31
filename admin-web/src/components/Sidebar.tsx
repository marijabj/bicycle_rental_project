import React from 'react';
import { Link } from 'react-router-dom';
import { NavLink } from 'react-router-dom';
import adminImg from '../assets/admin.jpeg';
import './Sidebar.css';

const Sidebar = () => {
  return (
    <div className="sidebar d-flex flex-column align-items-center p-3">
      {/* Admin profil */}
      <div className="admin-circle mb-4">
        <Link to="/profil">
          <img 
            src={adminImg} 
            alt="Admin" 
            className="rounded-circle admin-img" 
          />
        </Link>
      </div>

      {/* Meni */}
      <ul className="nav flex-column w-100">
        <li className="nav-item mb-2">
          <NavLink
            to="/dashboard"
            className={({ isActive }) =>
              "nav-link" + (isActive ? " active-link" : " text-dark")
            }
          >
            Pocetna
          </NavLink>
        </li>
        <li className="nav-item mb-2">
          <NavLink
            to="/bicikli"
            className={({ isActive }) =>
              "nav-link" + (isActive ? " active-link" : " text-dark")
            }
          >
            Bicikli
          </NavLink>
        </li>
        <li className="nav-item mb-2">
          <NavLink
            to="/parkinzi"
            className={({ isActive }) =>
              "nav-link" + (isActive ? " active-link" : " text-dark")
            }
          >
            Parkinzi
          </NavLink>
        </li>
        <li className="nav-item mb-2">
          <NavLink
            to="/iznajmljivanja"
            className={({ isActive }) =>
              "nav-link" + (isActive ? " active-link" : " text-dark")
            }
          >
            Iznajmljivanja
          </NavLink>
        </li>
        <li className="nav-item mb-2">
          <NavLink
            to="/problemi"
            className={({ isActive }) =>
              "nav-link" + (isActive ? " active-link" : " text-dark")
            }
          >
            Problemi
          </NavLink>
        </li>
        <li className="nav-item mt-auto">
          <NavLink
            to="/logout"
            className="nav-link text-danger"
          >
            Odjava
          </NavLink>
        </li>
      </ul>
    </div>
  );
};

export default Sidebar;
