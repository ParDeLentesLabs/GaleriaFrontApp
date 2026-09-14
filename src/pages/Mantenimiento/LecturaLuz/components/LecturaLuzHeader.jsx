import React from 'react';

export default function LecturaLuzHeader({ selectedGaleria, user, fecha, hora }) {
  return (
    <>
      <div className="lectura-luz-header mb-3">
        <div>
          <div className="mb-2">
            <strong>{selectedGaleria?.nombre || selectedGaleria?.name || 'Galeria'}</strong>
          </div>
          <div className="text-muted">Usuario: {user?.nombre || user?.name || user?.username || user?.email || 'Operador'}</div>
        </div>
        <div className="lectura-luz-meta">
          <div>Fecha: {fecha}</div>
          <div>Hora: {hora}</div>
          <div>Pág: 1</div>
        </div>
      </div>

      <div className="lectura-luz-title mb-3">
        <h1 className="h3 mb-0">Impresión de Lectura de Luz</h1>
      </div>
    </>
  );
}
