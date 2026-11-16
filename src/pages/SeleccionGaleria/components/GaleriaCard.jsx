import React from 'react';
import FotoGaleria from '../../../components/FotoGaleria';

const GaleriaCard = ({ galeria, handleSelectGaleria }) => {
  return (
    <div className="col-md-4">
      <div className="card building-card shadow-sm h-100">
        {/* Badge estado */}
        <div style={{ position: 'relative' }}>
          <div
            className={`building-card-image${galeria.estado === 'activo' ? ' building-card-image--clickable' : ''}`}
            onClick={() => galeria.estado === 'activo' && handleSelectGaleria(galeria)}
          >
            <FotoGaleria
              logo={galeria.logo}
              className="w-100 h-100"
              style={{ objectFit: 'cover' }}
              alt={galeria.nombre}
            />
          </div>
          <span
            className={`badge position-absolute top-0 end-0 m-2 ${galeria.estado === 'activo' ? 'bg-success' : 'bg-secondary'}`}
          >
            {galeria.estado === 'activo' ? 'Activa' : 'Inactiva'}
          </span>
        </div>

        {/* Contenido */}
        <div className="building-card-body">
          <div className="building-card-content">
            <h5 className="card-title fw-bold text-dark mb-3">{galeria.nombre}</h5>
            <p className="text-muted small mb-2">
              <i className="bi bi-geo-alt-fill text-primary me-1"></i>
              {galeria.ubicacion}
            </p>
            <p className="text-muted small mb-1">
              <i className="bi bi-building me-1"></i>
              RUC: {galeria.ruc}
            </p>
            <p className="text-muted small mb-0">
              <i className="bi bi-telephone me-1"></i>
              {galeria.telefono}
            </p>
          </div>
        </div>

        {/* Botón */}
        <button
          className="btn btn-primary building-card-button"
          disabled={galeria.estado !== 'activo'}
          onClick={() => handleSelectGaleria(galeria)}
        >
          Ingresar
        </button>
      </div>
    </div>
  );
};

export default GaleriaCard;
