import React from 'react';
import Spinner from '../../components/Spinner';
import SeleccionNavbar from './components/SeleccionNavbar';
import GaleriaCard from './components/GaleriaCard';
import { useSeleccionGaleria } from './hooks/useSeleccionGaleria';
import '../../styles/pages/SelectBuilding.css';

const SeleccionGaleriaPage = () => {
  const {
    galerias,
    isLoading,
    error,
    isNavigating,
    userEmail,
    isDropdownOpen,
    setIsDropdownOpen,
    dropdownRef,
    galeriaPrevia,
    handleSelectGaleria,
    handleLogout,
    handleGoBack
  } = useSeleccionGaleria();

  return (
    <div className="min-vh-100" style={{ backgroundColor: '#e9ecef' }}>
      {(isLoading || isNavigating) && (
        <Spinner message={isNavigating ? 'Accediendo...' : 'Cargando galerías...'} />
      )}

      {/* Nav usuario */}
      <SeleccionNavbar 
        userEmail={userEmail}
        isDropdownOpen={isDropdownOpen}
        setIsDropdownOpen={setIsDropdownOpen}
        dropdownRef={dropdownRef}
        handleLogout={handleLogout}
      />

      <div className="container py-4 px-3 px-md-4">
        {/* Barra superior */}
        <div className="sb-topbar mb-5">
          <div className="sb-topbar-left">
            <h3 className="fw-bold mb-1">
              <i className="bi bi-cursor-fill text-primary me-2"></i>
              ELIJA LA GALERÍA
            </h3>
            <p className="text-muted mb-0 small">
              Seleccione el recinto comercial que desea gestionar.
            </p>
          </div>
          <div className="sb-topbar-actions">
            {galeriaPrevia && (
              <button className="btn btn-outline-secondary btn-sm" onClick={handleGoBack}>
                <i className="bi bi-chevron-left me-1"></i>
                Volver
              </button>
            )}
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="alert alert-danger" role="alert">
            <i className="bi bi-exclamation-triangle-fill me-2"></i>
            {error}
          </div>
        )}

        {/* Cards */}
        {!isLoading && !error && (
          <div className="row g-4">
            {galerias.map((galeria) => (
              <GaleriaCard 
                key={galeria.id} 
                galeria={galeria} 
                handleSelectGaleria={handleSelectGaleria} 
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SeleccionGaleriaPage;
