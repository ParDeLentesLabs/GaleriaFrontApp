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
    handleGoBack,
    loadEmpresas,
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
          <div className="alert alert-danger d-flex align-items-center gap-3" role="alert">
            <i className="bi bi-exclamation-triangle-fill flex-shrink-0"></i>
            <span className="flex-grow-1">{error}</span>
            {/* Si las galerías ya están, el aviso es de la que se eligió (p. ej. sin rol ahí): se elige otra. */}
            {galerias.length === 0 && (
              <button className="btn btn-sm btn-outline-danger flex-shrink-0" onClick={loadEmpresas}>
                <i className="bi bi-arrow-clockwise me-1" />Reintentar
              </button>
            )}
          </div>
        )}

        {/* Cards */}
        {!isLoading && (!error || galerias.length > 0) && (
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
