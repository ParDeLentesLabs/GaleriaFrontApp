import Breadcrumb from '../../../components/Breadcrumb';

const breadcrumbItems = [
  { label: 'Clientes', path: '/clientes' },
  { label: 'Asignaciones', path: '/clientes/asignaciones' },
];

function AsignacionesPage() {
  return (
    <div className="container-fluid p-4">
      <Breadcrumb items={breadcrumbItems} />

      <div className="d-flex align-items-center mb-3">
        <h4 className="mb-0">
          <i className="bi bi-link-45deg me-2"></i>
          Asignaciones de Tienda
        </h4>
      </div>

      <div className="alert alert-info">
        <i className="bi bi-info-circle me-2"></i>
        Módulo en desarrollo. Aquí se gestionará la asignación de inquilinos a tiendas, incluyendo datos de contrato, piso, metraje y condiciones de pago.
      </div>
    </div>
  );
}

export default AsignacionesPage;
