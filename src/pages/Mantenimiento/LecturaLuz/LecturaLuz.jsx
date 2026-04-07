import { useContext, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import Breadcrumb from '../../../components/Breadcrumb';
import { AuthContext } from '../../../context/AuthContext';
import { lecturaLuzPreviewMock } from '../../../data/lecturaLuzMock';
import '../../../styles/pages/LecturaLuz.css';

function LecturaLuz() {
  const navigate = useNavigate();
  const authContext = useContext(AuthContext);
  const user = authContext?.user;
  const selectedGaleria = authContext?.selectedGaleria || JSON.parse(localStorage.getItem('selectedGaleria') || 'null');

  const now = useMemo(() => new Date(), []);
  const fecha = now.toLocaleDateString('es-PE');
  const hora = now.toLocaleTimeString('es-PE', { hour12: false });

  const breadcrumbItems = [
    { label: 'Mantenimiento', path: '/mantenimiento' },
    { label: 'Impresión de Lectura de Luz', path: '/mantenimiento/lectura-luz' }
  ];

  return (
    <div className="container-fluid lectura-luz-wrapper">
      <Breadcrumb items={breadcrumbItems} />

      <div className="card shadow-sm">
        <div className="card-body p-4">
          <div className="lectura-luz-header mb-3">
            <div>
              <div className="mb-2">
                <strong>{selectedGaleria?.nombre || selectedGaleria?.name || 'Galerundefineda'}</strong>
              </div>
              <div className="text-muted">Usuario: {user?.username || user?.name || 'Operador'}</div>
            </div>
            <div className="lectura-luz-meta">
              <div>Fecha: {fecha}</div>
              <div>Hora: {hora}</div>
              <div>Pág: 1</div>
            </div>
          </div>

          <div className="lectura-luz-title mb-3">
            <h1 className="h3 mb-0">Lectura de Luz</h1>
          </div>

          <div className="table-responsive mb-3">
            <table className="table table-bordered lectura-luz-table mb-0">
              <thead className="table-light">
                <tr>
                  <th style={{ width: '120px' }}>Puesto</th>
                  <th>Nombre y Apellido</th>
                  <th className="text-end" style={{ width: '150px' }}>Lectura Anterior</th>
                  <th className="text-end" style={{ width: '150px' }}>Lectura Actual</th>
                </tr>
              </thead>
              <tbody>
                {lecturaLuzPreviewMock.map((row, idx) => (
                  <tr key={`${row.puesto}-${idx}`}>
                    <td>{row.puesto}</td>
                    <td>{row.nombreApellido}</td>
                    <td className="text-end">{Number(row.lecturaAnterior || 0).toFixed(2)}</td>
                    <td className="text-end">{row.lecturaActual}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="lectura-luz-actions">
            <button className="btn btn-outline-secondary" onClick={() => window.print()}>
              <i className="bi bi-printer me-1" /> Imprimir Vista Previa
            </button>
            <button className="btn btn-outline-dark" onClick={() => navigate('/mantenimiento')}>
              <i className="bi bi-box-arrow-left me-1" /> Salir
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LecturaLuz;

