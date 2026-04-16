import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Breadcrumb from '../../../components/Breadcrumb';

function EliminarRecibos() {
  const navigate = useNavigate();
  const [reciboInicial, setReciboInicial] = useState('');
  const [reciboFinal, setReciboFinal] = useState('');

  const handleAceptar = () => {
    const inicio = Number(reciboInicial);
    const fin = Number(reciboFinal);

    if (!reciboInicial || !reciboFinal) {
      alert('Debe ingresar ambos rangos de recibo.');
      return;
    }

    if (Number.isNaN(inicio) || Number.isNaN(fin)) {
      alert('Los números de recibo deben ser numéricos.');
      return;
    }

    if (inicio > fin) {
      alert('El recibo inicial no puede ser mayor que el recibo final.');
      return;
    }

    alert(`Proceso mock: se eliminarán recibos del ${reciboInicial} al ${reciboFinal}.`);
  };

  const breadcrumbItems = [
    { label: 'Mantenimiento', path: '/mantenimiento' },
    { label: 'Eliminación de Recibos Generados', path: '/mantenimiento/eliminar-recibos' }
  ];

  return (
    <div className="container-fluid">
      <Breadcrumb items={breadcrumbItems} />

      <div className="card shadow-sm">
        <div className="card-body p-4">
          <div className="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-4">
            <div>
              <h1 className="h4 mb-1">Eliminación de Recibos Generados</h1>
              <p className="text-muted mb-0">Elimina recibos por rango de numeración</p>
            </div>
          </div>

          <div className="row g-3 mb-4">
            <div className="col-md-4">
              <label className="form-label">N° Recibo Inicial</label>
              <input
                type="text"
                className="form-control"
                value={reciboInicial}
                onChange={(e) => setReciboInicial(e.target.value)}
                placeholder="Ej: 1000"
              />
            </div>
            <div className="col-md-4">
              <label className="form-label">N° Recibo Final</label>
              <input
                type="text"
                className="form-control"
                value={reciboFinal}
                onChange={(e) => setReciboFinal(e.target.value)}
                placeholder="Ej: 1200"
              />
            </div>
          </div>

          <div className="d-flex flex-wrap gap-2">
            <button className="btn btn-primary px-4" onClick={handleAceptar}>
              <i className="bi bi-check2-circle me-1" /> Aceptar
            </button>
            <button className="btn btn-outline-dark px-4" onClick={() => navigate('/mantenimiento')}>
              <i className="bi bi-box-arrow-left me-1" /> Salir
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default EliminarRecibos;
