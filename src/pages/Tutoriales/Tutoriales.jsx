import { useNavigate } from 'react-router-dom';
import Breadcrumb from '../../components/Breadcrumb';

const TUTORIALS = [
  {
    id: 'egreso-caja',
    fecha: 'May 2026',
    titulo: 'Egreso de Caja',
    subtitulo: 'Cómo registrar, buscar, imprimir y anular un egreso',
    color: '#1e3a5f',
    icon: 'bi-receipt-cutoff',
    tags: ['Frontend', 'Backend', 'UX'],
    steps: [
      'Entra a /comprobantes/egreso-caja y presiona el botón de recibo (...) para habilitar el campo.' ,
      'Completa fecha, nombre o DNI, concepto, monto, moneda y descripción. El campo F2 abre el buscador de padrón.',
      'Si el recibo no existe, guarda el registro para generarlo; luego la impresión se habilita automáticamente.',
      'Antes de imprimir, verifica nombre, DNI, concepto y monto en letras; el formato sale como recibo listo para revisión.',
      'Para anular, usa Eliminar y confirma la operación; el movimiento queda en dbo.Movimiento con Op = EC.'
    ],
    fields: ['Recibo', 'Fecha', 'Nombre', 'DNI', 'Concepto', 'Monto', 'Moneda', 'Obs.'],
    tips: ['Usa el buscador F2 cuando no recuerdes el nombre.', 'Si el monto es 0, el backend no permite guardar.', 'La impresión solo se activa después de grabar.'],
  },
  {
    id: 'gastos',
    fecha: 'May 2026',
    titulo: 'Gastos',
    subtitulo: 'Registro de comprobantes de gasto y búsqueda por recibo',
    color: '#0d6efd',
    icon: 'bi-cash-stack',
    tags: ['Frontend', 'Backend', 'Base de datos'],
    steps: [
      'Selecciona el tipo de documento, escribe el recibo y deja que el sistema busque si ya existe.',
      'Completa DNI, afiliado, concepto, mes, año, monto y observación. El mes se guarda en formato de dos dígitos.',
      'Si el DNI existe, el nombre se autocompleta; si el recibo no existe, el formulario queda listo para nuevo ingreso.',
      'Grabar crea o actualiza el movimiento; Eliminar borra el registro de gastos cuando ya no corresponda.'
    ],
    fields: ['Documento', 'Recibo', 'Fecha', 'DNI', 'Afiliado', 'Concepto', 'Monto', 'Mes', 'Año', 'Obs.'],
    tips: ['El recibo debe ser único dentro del documento.', 'Si el recibo aún no existe, un 404 es normal al buscar.', 'Usa mes numérico para evitar truncamientos en la base.'],
  },
  {
    id: 'cobranzas',
    fecha: 'May 2026',
    titulo: 'Cobranzas',
    subtitulo: 'Cómo cobrar alquileres o mantenimiento y revisar el estado de cuenta',
    color: '#6f42c1',
    icon: 'bi-cash-coin',
    tags: ['Backend', 'Frontend'],
    steps: [
      'Abre la ficha de la tienda y entra al módulo de cobranza para trabajar con el contexto correcto.',
      'Verifica grupo, moneda, concepto y períodos antes de grabar un pago; el sistema genera el recibo automáticamente.',
      'Usa el historial y el estado de cuenta para confirmar saldos, cargos y cobranzas anteriores.',
      'Si necesitas imprimir o revisar un recibo, búscalo por número dentro del listado de movimientos.'
    ],
    fields: ['Tienda', 'Grupo', 'Monto', 'Concepto', 'Fecha inicio', 'Fecha final', 'DNI', 'Recibo'],
    tips: ['No mezcles grupo alquiler y mantenimiento sin revisar el saldo.', 'El estado de cuenta combina cargos y cobros en una sola línea.', 'Antes de anular, valida que el recibo corresponda a la tienda correcta.'],
  },
  {
    id: 'cta-cte-deudores',
    fecha: 'Jun 2026',
    titulo: 'Cuenta Corriente y Deudores',
    subtitulo: 'Cómo revisar la cuenta corriente desde Ver Padrón y generar el reporte de deudores',
    color: '#dc3545',
    icon: 'bi-receipt',
    tags: ['Frontend', 'Backend', 'Print'],
    steps: [
      'Entra a /mantenimiento/padron-tiendas/ver-padron, selecciona una fila y abre el modal CUENTA CORRIENTE.',
      'Usa el radio Alquileres, Mantenimiento o Ambos para filtrar el tipo de datos que quieres ver.',
      'El preview de Cuenta Corriente se muestra paginado en pantalla, pero al imprimir sale con todos los movimientos.',
      'Para DEUDORES, revisa la página visible del preview y navega con Anterior / Siguiente si hay muchos registros.',
      'Al imprimir DEUDORES, el sistema usa la lista completa para que el reporte salga íntegro en papel.'
    ],
    fields: ['Tienda', 'Inquilino', 'Reg', 'Piso', 'Op', 'Monto', 'Saldo', 'Soles', 'Dolares'],
    tips: ['Si el preview parece corto, usa la navegación del modal antes de imprimir.', 'La impresión no depende de la página visible: siempre toma toda la data.', 'DEUDORES se calcula desde la selección actual de grupo y respeta el filtro elegido.'],
  },
  {
    id: 'padron',
    fecha: 'May 2026',
    titulo: 'Padrón de Tiendas',
    subtitulo: 'Cómo crear o modificar una tienda del padrón',
    color: '#0dcaf0',
    icon: 'bi-shop',
    tags: ['Backend', 'Frontend', 'Base de datos'],
    steps: [
      'Entra al padrón y crea o edita una tienda con código, nombre, piso, metraje, UPE y N° de orden.',
      'Asigna RUC, representante legal, teléfono, dirección y demás datos administrativos.',
      'Si la tienda ya existe, usa renovar para generar un nuevo registro manteniendo el historial.',
      'Vincula la tienda con el local comercial cuando el flujo lo requiera.'
    ],
    fields: ['Código', 'Nombre', 'Piso', 'Metraje', 'UPE', 'N° Orden', 'RUC', 'Representante legal'],
    tips: ['Verifica que el código coincida con el local comercial.', 'La renovación crea un nuevo registro, no sobrescribe el anterior.', 'Usa la búsqueda del padrón para evitar duplicados.'],
  },
  {
    id: 'tiendas',
    fecha: 'May 2026',
    titulo: 'Locales Comerciales',
    subtitulo: 'Alta y mantenimiento de locales comerciales por piso',
    color: '#198754',
    icon: 'bi-shop-window',
    tags: ['Backend', 'Frontend'],
    steps: [
      'Registra el local con código, nombre, piso, metraje, UPE y orden.',
      'Selecciona el piso correcto desde el catálogo para mantener la relación con el edificio.',
      'Actualiza los datos si cambian metraje, nombre o estado del local.',
      'Usa el listado para localizar rápidamente un local antes de vincularlo al padrón.'
    ],
    fields: ['Código', 'Nombre', 'Piso', 'Metraje', 'UPE', 'N° Orden', 'Activo'],
    tips: ['El piso debe existir antes de crear el local.', 'Mantén el código consistente con el padrón para evitar cruces erróneos.'],
  },
  {
    id: 'pisos',
    fecha: 'May 2026',
    titulo: 'Pisos de Edificio',
    subtitulo: 'Creación de pisos y administración del catálogo estructural',
    color: '#20c997',
    icon: 'bi-building',
    tags: ['Backend', 'Frontend'],
    steps: [
      'Crea el piso con nombre, número y descripción.',
      'Marca si es sótano o un piso normal según corresponda.',
      'Usa el alta masiva cuando necesites generar un rango de pisos en una sola operación.',
      'Revisa la tabla de pisos antes de crear locales asociados.'
    ],
    fields: ['Nombre', 'Número', 'Descripción', 'Sótano', 'Orden', 'Estado'],
    tips: ['No crees locales sin tener el piso definido.', 'La carga masiva ahorra tiempo cuando el edificio tiene muchos niveles.'],
  },
  {
    id: 'inquilinos',
    fecha: 'May 2026',
    titulo: 'Inquilinos y Clientes',
    subtitulo: 'Carga y mantenimiento de arrendatarios',
    color: '#fd7e14',
    icon: 'bi-person-badge-fill',
    tags: ['Backend', 'Frontend'],
    steps: [
      'Registra nombre, apellido, DNI, RUC, teléfono, correo y estado activo.',
      'Antes de guardar, valida que el DNI y el RUC no se repitan dentro de la misma galería.',
      'Usa edición para corregir datos del arrendatario sin perder el historial.',
      'Desactiva en lugar de eliminar cuando solo quieras suspender la operación.'
    ],
    fields: ['Nombre', 'Apellido', 'DNI', 'RUC', 'Teléfono', 'Email', 'Activo'],
    tips: ['Mantén el correo y teléfono actualizados para cobranza.', 'El estado activo es mejor que borrar registros históricos.'],
  },
  {
    id: 'accesos',
    fecha: 'Apr–May 2026',
    titulo: 'Accesos y Seguridad',
    subtitulo: 'Roles, usuarios, auditoría y permisos del sistema',
    color: '#842029',
    icon: 'bi-shield-fill-check',
    tags: ['Backend', 'Frontend', 'Tests'],
    steps: [
      'Crea usuarios, asigna rol y galería, y verifica que el token tenga acceso a los módulos requeridos.',
      'Si necesitas administrar permisos, usa el panel de roles para activar o desactivar módulos por rol.',
      'Revisa auditoría para identificar login, accesos denegados o cambios críticos.',
      'Mantén protegido al superadmin y a las cuentas del sistema.'
    ],
    fields: ['Email', 'Rol', 'Estado', 'Galería', 'Módulos', 'Auditoría'],
    tips: ['No des permisos amplios sin revisar el alcance del rol.', 'Los cambios críticos quedan registrados en auditoría.'],
  },
  {
    id: 'gastos-mant',
    fecha: 'Apr–May 2026',
    titulo: 'Gastos de Mantenimiento',
    subtitulo: 'Generación de deudas, cálculo por mes y actualización del padrón',
    color: '#6c757d',
    icon: 'bi-kanban-fill',
    tags: ['Backend', 'Frontend'],
    steps: [
      'Selecciona el mes y año de trabajo antes de cargar o calcular montos.',
      'Usa Cargar Mes Anterior si quieres reutilizar importes previos como base.',
      'Completa el monto por puesto y revisa el cálculo antes de generar los cargos.',
      'Confirma que el concepto y el rango de fechas correspondan al periodo correcto.'
    ],
    fields: ['Mes', 'Año', 'Concepto', 'Monto', 'Fecha emisión', 'Lectura hasta'],
    tips: ['Trabaja siempre con el mes numérico correcto.', 'El cálculo parte del mes anterior si ya existe información.'],
  },
];

const TAG_COLORS = {
  Backend: { bg: '#e7f0ff', color: '#0d6efd' },
  Frontend: { bg: '#fff3cd', color: '#856404' },
  'Base de datos': { bg: '#d1e7dd', color: '#0f5132' },
  UX: { bg: '#f8d7da', color: '#842029' },
  Tests: { bg: '#f3e8ff', color: '#6f42c1' },
};

function Tutorials() {
  const navigate = useNavigate();

  const breadcrumbItems = [
    { label: 'Inicio', path: '/inicio' },
    { label: 'Tutoriales', path: '/tutoriales' },
  ];

  return (
    <div className="container-fluid" style={{ maxWidth: '1100px', margin: '0 auto', paddingBottom: '3rem' }}>
      <Breadcrumb items={breadcrumbItems} />

      <div className="mb-4 p-4 rounded-3 text-white" style={{ background: 'linear-gradient(135deg, #1e3a5f 0%, #198754 100%)' }}>
        <div className="d-flex align-items-center gap-3">
          <i className="bi bi-journal-text" style={{ fontSize: '2.5rem', opacity: 0.9 }} />
          <div>
            <h2 className="fw-bold mb-1" style={{ fontSize: '1.4rem', letterSpacing: '0.02em' }}>
              Tutoriales de uso por módulo
            </h2>
            <p className="mb-0 opacity-75" style={{ fontSize: '0.88rem' }}>
              Abril y Mayo 2026 — guías rápidas para llenar correctamente cada módulo implementado
            </p>
          </div>
          <div className="ms-auto text-end d-none d-md-block">
            <div style={{ fontSize: '0.75rem', opacity: 0.8 }}>Acceso rápido</div>
            <button type="button" className="btn btn-sm btn-light fw-semibold" onClick={() => navigate('/changelog')}>
              Ver changelog
            </button>
          </div>
        </div>
      </div>

      <div className="row g-3">
        {TUTORIALS.map((tutorial) => (
          <div key={tutorial.id} className="col-12">
            <div className="card border-0 shadow-sm h-100" style={{ borderLeft: `4px solid ${tutorial.color}` }}>
              <div className="card-header d-flex align-items-start justify-content-between flex-wrap gap-2 py-3" style={{ background: `${tutorial.color}0d`, borderBottom: `1px solid ${tutorial.color}22` }}>
                <div>
                  <div className="d-flex align-items-center gap-2 flex-wrap mb-1">
                    <span className="fw-bold" style={{ fontSize: '1rem', color: tutorial.color }}>
                      {tutorial.titulo}
                    </span>
                    {tutorial.tags.map((tag) => (
                      <span
                        key={tag}
                        className="badge rounded-pill"
                        style={{
                          fontSize: '0.7rem',
                          fontWeight: 600,
                          backgroundColor: TAG_COLORS[tag]?.bg,
                          color: TAG_COLORS[tag]?.color,
                          border: `1px solid ${TAG_COLORS[tag]?.color}44`,
                        }}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <div className="text-muted" style={{ fontSize: '0.82rem' }}>{tutorial.subtitulo}</div>
                </div>
                <span className="badge text-white rounded-pill px-3 py-2" style={{ backgroundColor: tutorial.color, fontSize: '0.75rem', whiteSpace: 'nowrap' }}>
                  <i className="bi bi-calendar3 me-1" />
                  {tutorial.fecha}
                </span>
              </div>

              <div className="card-body">
                <div className="d-flex align-items-center gap-2 mb-3">
                  <span className="d-inline-flex align-items-center justify-content-center rounded-circle" style={{ width: '32px', height: '32px', background: `${tutorial.color}18`, color: tutorial.color }}>
                    <i className={`bi ${tutorial.icon}`} />
                  </span>
                  <div className="fw-semibold">Cómo usarlo</div>
                </div>

                <div className="row g-3">
                  <div className="col-lg-6">
                    <div className="p-3 rounded-3 h-100" style={{ background: '#fafafa', border: '1px solid #eef1f4' }}>
                      <div className="fw-bold mb-2 text-secondary">Pasos recomendados</div>
                      <ol className="mb-0 ps-3">
                        {tutorial.steps.map((step) => (
                          <li key={step} className="mb-2 text-secondary" style={{ fontSize: '0.88rem' }}>{step}</li>
                        ))}
                      </ol>
                    </div>
                  </div>

                  <div className="col-lg-3">
                    <div className="p-3 rounded-3 h-100" style={{ background: '#fff', border: '1px solid #eef1f4' }}>
                      <div className="fw-bold mb-2 text-secondary">Campos clave</div>
                      <div className="d-flex flex-wrap gap-2">
                        {tutorial.fields.map((field) => (
                          <span key={field} className="badge rounded-pill text-bg-light border" style={{ fontSize: '0.74rem' }}>{field}</span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="col-lg-3">
                    <div className="p-3 rounded-3 h-100" style={{ background: '#fff', border: '1px solid #eef1f4' }}>
                      <div className="fw-bold mb-2 text-secondary">Consejos</div>
                      <ul className="mb-0 ps-3">
                        {tutorial.tips.map((tip) => (
                          <li key={tip} className="mb-2 text-secondary" style={{ fontSize: '0.88rem' }}>{tip}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>

              <div className="card-footer py-2 px-3 d-flex justify-content-between align-items-center" style={{ background: '#fafafa', fontSize: '0.75rem', color: '#9ca3af' }}>
                <span><i className="bi bi-check-circle-fill me-1 text-success" />Guía práctica para captura de datos</span>
                <span style={{ fontFamily: 'monospace' }}>{tutorial.id.toUpperCase()}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Tutorials;