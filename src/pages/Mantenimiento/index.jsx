import { useNavigate } from 'react-router-dom';

function Mantenimiento() {
  const navigate = useNavigate();

  const opciones = [
    { id: 1, titulo: 'Padron de Tiendas', icono: 'bi-shop', ruta: '/mantenimiento/padron-tiendas' },
    { id: 2, titulo: 'Plan de Cuentas', icono: 'bi-file-earmark-spreadsheet', ruta: null },
    { id: 3, titulo: 'Claves de Acceso al Sistema', icono: 'bi-key-fill', ruta: null },
    { id: 4, titulo: 'Constantes', icono: 'bi-gear-fill', ruta: null },
    { id: 5, titulo: 'Eliminacion de Recibos Generados', icono: 'bi-trash3-fill', ruta: null },
    { id: 6, titulo: 'Impresion de Lectura de Luz', icono: 'bi-lightbulb-fill', ruta: null },
    { id: 7, titulo: 'Tipo de Cambio', icono: 'bi-currency-exchange', ruta: null },
    { id: 8, titulo: 'Pisos', icono: 'bi-building', ruta: '/mantenimiento/pisos' },
    { id: 9, titulo: 'Series', icono: 'bi-collection', ruta: null },
    { id: 10, titulo: 'Backup', icono: 'bi-cloud-arrow-up-fill', ruta: null },
    { id: 11, titulo: 'Restore', icono: 'bi-cloud-arrow-down-fill', ruta: null },
  ];

  const handleClick = (opcion) => {
    if (opcion.ruta) {
      navigate(opcion.ruta);
    } else {
      console.log(`Seleccionado: ${opcion.titulo}`);
    }
  };

  return (
    <div className="container-fluid p-4">
      <div className="row g-4">
        {opciones.map((opcion) => (
          <div key={opcion.id} className="col-12 col-sm-6 col-md-4 col-lg-3">
            <div 
              className="card h-100 text-center shadow-sm" 
              style={{ cursor: 'pointer', transition: 'transform 0.2s' }}
              onClick={() => handleClick(opcion)}
              onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
            >
              <div className="card-body d-flex flex-column align-items-center justify-content-center p-4">
                <i className={`bi ${opcion.icono}`} style={{ fontSize: '3rem', marginBottom: '1rem' }}></i>
                <h6 className="card-title mb-0">{opcion.titulo}</h6>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Mantenimiento;
