import { useEffect, useState } from 'react';
import { mantenimientoService } from '../api/services';
import '../styles/pages/ImprimirPadron.css';

function ModalImprimirPadron({ show, onClose }) {
  const [rows, setRows] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentDate, setCurrentDate] = useState('');
  const [currentTime, setCurrentTime] = useState('');

  useEffect(() => {
    if (!show) return;

    const fetchData = async () => {
      setIsLoading(true);
      try {
        const data = await mantenimientoService.getPadron();
        
        const mapped = (data || []).map((item) => ({
          tienda: item.puesto || item.tienda || '',
          ruc: item.ruc || '',
          dni: item.dni || '',
          nombre: item.nombre || item.inquilino || '',
          metraje: item.area ? Number(item.area).toFixed(2) : '',
          telefono: item.telefono || ''
        }));
        setRows(mapped);
      } catch (error) {
        console.error('Error cargando padrón para imprimir', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();

    const now = new Date();
    const day = String(now.getDate()).padStart(2, '0');
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const year = now.getFullYear();
    setCurrentDate(`${day}/${month}/${year}`);

    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    setCurrentTime(`${hours}:${minutes}:${seconds}`);

  }, [show]);

  if (!show) return null;

  return (
    <div className="modal fade show d-block print-modal-backdrop" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1050 }}>
      <div className="modal-dialog modal-xl modal-dialog-scrollable">
        <div className="modal-content">
          <div className="modal-header no-print">
            <h5 className="modal-title">Vista Previa - Padrón de Tiendas</h5>
            <button type="button" className="btn-close" onClick={onClose}></button>
          </div>
          <div className="modal-body p-0 modal-content-to-print">
            <div className="imprimir-padron-page">
              <div className="report-header">
                <div className="left-section">
                  <div>Galeria Exportadores</div>
                  <br />
                  <div>Usuario : Andrea</div>
                </div>
                <div className="center-title">
                  PADRON DE TIENDAS
                </div>
                <div className="right-section">
                  <div>Fecha : {currentDate}</div>
                  <div>Hora : {currentTime}</div>
                  <div>Pag. : 1</div>
                </div>
              </div>

              <div className="report-table-wrapper">
                <table className="report-table">
                  <thead>
                    <tr>
                      <th style={{ width: '8%' }}>Tienda</th>
                      <th style={{ width: '12%' }}>Ruc</th>
                      <th style={{ width: '12%' }}>Dni</th>
                      <th style={{ width: '40%' }}>Nombre</th>
                      <th style={{ width: '10%' }}>Metraje</th>
                      <th style={{ width: '18%' }}>Telefono</th>
                    </tr>
                  </thead>
                  <tbody>
                    {isLoading ? (
                      <tr>
                        <td colSpan="6" style={{ textAlign: 'center', padding: '20px' }}>Cargando datos del padrón...</td>
                      </tr>
                    ) : rows.length === 0 ? (
                      <tr>
                        <td colSpan="6" style={{ textAlign: 'center', padding: '20px' }}>No hay registros disponibles.</td>
                      </tr>
                    ) : (
                      rows.map((row, index) => (
                        <tr key={index}>
                          <td>{row.tienda}</td>
                          <td>{row.ruc}</td>
                          <td>{row.dni}</td>
                          <td>{row.nombre}</td>
                          <td>{row.metraje}</td>
                          <td>{row.telefono}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
          <div className="modal-footer no-print">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              <i className="bi bi-x-circle me-1"></i>Cerrar
            </button>
            <button type="button" className="btn btn-primary" onClick={() => window.print()}>
              <i className="bi bi-printer me-1"></i>Imprimir Documento
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ModalImprimirPadron;
