import React from 'react';
import userAvatar from '../../../assets/images/user.jpg';

const SeleccionNavbar = ({ userEmail, isDropdownOpen, setIsDropdownOpen, dropdownRef, handleLogout }) => {
  return (
    <nav className="sb-navbar">
      <span className="sb-navbar-title">Gestión Galería</span>
      <div className="sb-navbar-user" ref={dropdownRef}>
        <div
          className="sb-navbar-user-trigger"
          onClick={() => setIsDropdownOpen(!isDropdownOpen)}
        >
          <span className="sb-navbar-email">{userEmail || 'Usuario'}</span>
          <img
            src={userAvatar}
            alt="Usuario"
            className="sb-navbar-avatar"
            onError={(e) => { e.currentTarget.style.display = 'none'; }}
          />
          <i className={`bi bi-chevron-down sb-dropdown-icon ${isDropdownOpen ? 'open' : ''}`}></i>
        </div>

        {isDropdownOpen && (
          <div className="sb-dropdown-menu">
            <button className="sb-dropdown-item" onClick={handleLogout}>
              <i className="bi bi-box-arrow-right me-1"></i>
              Cerrar sesión
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};

export default SeleccionNavbar;
