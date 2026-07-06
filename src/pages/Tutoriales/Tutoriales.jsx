import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Breadcrumb from '../../components/Breadcrumb';

const TUTORIALS = [
  // ── Comprobantes ────────────────────────────────────────────────────────────
  {
    id: 'consulta-cobranzas',
    seccion: 'Comprobantes',
    fecha: 'Jun 2026',
    titulo: 'Consulta de Cobranzas',
    subtitulo: 'Historial de pagos con estado, filtros y paginación',
    color: '#1e3a5f',
    icon: 'bi-table',
    ruta: '/comprobantes/consulta-cobranzas',
    steps: [
      'Entra a /comprobantes/consulta-cobranzas y usa los filtros superiores: tienda, piso, grupo (Alquiler/Mantenimiento), rango de fechas.',
      'Aplica la búsqueda para cargar el historial; los resultados se muestran en páginas de 50 registros.',
      'Revisa la columna Estado: badge verde "Pagado" o rojo "Anulado" según el campo Estado del movimiento.',
      'Navega entre páginas con el paginador inferior; el número de página activa se resalta en azul.',
      'Si necesitas revisar un cobro específico, filtra por número de tienda o piso para acotar los resultados.',
    ],
    fields: ['Tienda', 'Piso', 'Grupo', 'Fecha desde', 'Fecha hasta', 'Serie', 'Reg', 'Estado'],
    tips: [
      'Si el badge muestra "Anulado" en un pago reciente, verifica que el backend esté actualizado (fix Estado=1).',
      'La paginación es client-side: todos los datos ya están cargados, navegar entre páginas es instantáneo.',
      'El campo Reg corresponde al número de registro de la tienda en el padrón.',
    ],
  },
  {
    id: 'cobranzas',
    seccion: 'Comprobantes',
    fecha: 'May 2026',
    titulo: 'Cobranzas',
    subtitulo: 'Cobrar alquileres o mantenimiento y revisar el estado de cuenta',
    color: '#6f42c1',
    icon: 'bi-cash-coin',
    ruta: '/comprobantes/cobranzas',
    steps: [
      'Abre la ficha de la tienda desde el Padrón y presiona el botón COBRANZA para ir al contexto correcto.',
      'Verifica grupo (Alquiler o Mantenimiento), moneda, concepto y períodos antes de grabar; el sistema genera el recibo automáticamente.',
      'Usa el historial y el estado de cuenta para confirmar saldos, cargos y cobranzas anteriores.',
      'Si necesitas imprimir o revisar un recibo, búscalo por número dentro del listado de movimientos.',
      'Para anular un recibo, usa el módulo Anulación de Recibos, busca por número y confirma.',
    ],
    fields: ['Tienda', 'Grupo', 'Monto', 'Concepto', 'Fecha inicio', 'Fecha final', 'DNI', 'Recibo'],
    tips: [
      'No mezcles grupo Alquiler y Mantenimiento en una misma búsqueda de estado de cuenta.',
      'El estado de cuenta combina cargos y cobros en una sola línea por período.',
      'Antes de anular, valida que el recibo corresponda a la tienda correcta.',
    ],
  },
  {
    id: 'gastos-mant',
    seccion: 'Comprobantes',
    fecha: 'Jun 2026',
    titulo: 'Gastos de Mantenimiento',
    subtitulo: 'Generación de deudas de mantenimiento, cálculo por mes y actualización del padrón',
    color: '#6c757d',
    icon: 'bi-kanban-fill',
    ruta: '/comprobantes/gastos-mantenimiento',
    steps: [
      'Selecciona el mes, año y concepto antes de cargar. El concepto define el tipo de cargo de mantenimiento.',
      'Usa "Cargar Mes Anterior" para reutilizar importes del período previo como base de cálculo.',
      'Edita el monto de cada tienda directamente en la celda de la tabla; usa flechas ↑↓ para moverse entre filas.',
      'Usa el filtro de búsqueda (arriba de la tabla) para localizar una tienda específica por código, nombre o piso.',
      'Marca/desmarca tiendas con el checkbox o presionando barra espaciadora; solo las marcadas se incluyen al generar.',
      'Confirma que concepto, fechas de emisión y vencimiento sean correctos antes de presionar Generar.',
    ],
    fields: ['Mes', 'Año', 'Concepto', 'Monto', 'Fecha emisión', 'Fecha vencimiento', 'Lectura hasta'],
    tips: [
      'El filtro no afecta la generación: se incluyen las tiendas marcadas aunque no estén visibles en el filtro actual.',
      'Si el dropdown de Concepto muestra duplicados, actualiza el backend (fix GROUP BY de ObtenerConceptosAsync).',
      'La navegación por teclado funciona sobre la lista filtrada; al limpiar el filtro vuelve la lista completa.',
    ],
  },
  {
    id: 'gastos',
    seccion: 'Comprobantes',
    fecha: 'May 2026',
    titulo: 'Gastos',
    subtitulo: 'Registro de comprobantes de gasto y búsqueda por recibo',
    color: '#0d6efd',
    icon: 'bi-cash-stack',
    ruta: '/comprobantes/gastos',
    steps: [
      'Selecciona el tipo de documento, escribe el recibo y deja que el sistema busque si ya existe.',
      'Completa DNI, afiliado, concepto, mes, año, monto y observación.',
      'Si el DNI existe, el nombre se autocompleta; si el recibo no existe, el formulario queda listo para nuevo ingreso.',
      'Grabar crea o actualiza el movimiento; Eliminar borra el registro cuando ya no corresponda.',
    ],
    fields: ['Documento', 'Recibo', 'Fecha', 'DNI', 'Afiliado', 'Concepto', 'Monto', 'Mes', 'Año', 'Obs.'],
    tips: [
      'El recibo debe ser único dentro del documento.',
      'Si el recibo aún no existe, un 404 es normal al buscar — es el comportamiento esperado.',
      'Usa mes numérico (01–12) para evitar truncamientos en la base de datos.',
    ],
  },
  {
    id: 'egreso-caja',
    seccion: 'Comprobantes',
    fecha: 'May 2026',
    titulo: 'Egreso de Caja',
    subtitulo: 'Cómo registrar, buscar, imprimir y anular un egreso',
    color: '#1e3a5f',
    icon: 'bi-receipt-cutoff',
    ruta: '/comprobantes/egreso-caja',
    steps: [
      'Presiona el botón de recibo (…) para habilitar el campo e ingresa o busca el número.',
      'Completa fecha, nombre o DNI, concepto, monto, moneda y descripción. F2 abre el buscador del padrón.',
      'Guarda el registro para generar el recibo; la impresión se habilita automáticamente después.',
      'Verifica nombre, DNI, concepto y monto en letras antes de imprimir.',
      'Para anular, usa Eliminar y confirma; el movimiento queda con Op = EC en dbo.Movimiento.',
    ],
    fields: ['Recibo', 'Fecha', 'Nombre', 'DNI', 'Concepto', 'Monto', 'Moneda', 'Obs.'],
    tips: [
      'Usa el buscador F2 cuando no recuerdes el código exacto de la tienda.',
      'Si el monto es 0, el backend no permite guardar.',
      'La impresión solo se activa después de haber grabado el registro.',
    ],
  },

  // ── Mantenimiento ───────────────────────────────────────────────────────────
  {
    id: 'lectura-luz',
    seccion: 'Mantenimiento',
    fecha: 'Jun 2026',
    titulo: 'Lectura de Luz',
    subtitulo: 'Registro mensual de lecturas de medidores, consumo e importes',
    color: '#ffc107',
    icon: 'bi-lightning-charge-fill',
    ruta: '/mantenimiento/lectura-luz',
    steps: [
      'Ingresa el factor (precio por kWh) en el campo superior; los importes se recalculan al instante.',
      'Revisa la columna L. Anterior (valor del mes pasado) como referencia para ingresar L. Actual.',
      'Escribe la lectura actual en la celda de cada tienda; Consumo e Importe se calculan automáticamente.',
      'Usa el filtro de búsqueda para localizar una tienda específica si la lista es larga.',
      'Presiona Guardar para aplicar todas las lecturas; el sistema hace shift L.Actual → L.Anterior en la base.',
      'Tras guardar, recarga la página para verificar que los valores quedaron registrados correctamente.',
    ],
    fields: ['Factor', 'L. Anterior', 'L. Actual', 'Consumo', 'Importe', 'Tienda', 'Piso'],
    tips: [
      'Si L. Actual < L. Anterior el consumo queda en 0 (medidor reseteado o error de lectura).',
      'El factor debe configurarse antes de revisar los importes; cada cambio recalcula toda la tabla.',
      'Los datos guardados quedan en dbo.Padron; L. Actual de este mes pasa a ser L. Anterior el siguiente.',
    ],
  },
  {
    id: 'padron',
    seccion: 'Mantenimiento',
    fecha: 'May–Jun 2026',
    titulo: 'Padrón de Tiendas',
    subtitulo: 'Crear, editar y renovar contratos del padrón',
    color: '#0dcaf0',
    icon: 'bi-shop',
    ruta: '/mantenimiento/padron-tiendas',
    steps: [
      'Crea o edita una tienda con código, nombre, piso, metraje, UPE, N° de orden y situación.',
      'Vincula la tienda a un local comercial con el selector "VINCULAR A TIENDA" para auto-rellenar datos.',
      'Asigna inquilino, RUC, representante legal, teléfono, dirección y datos del contrato.',
      'Usa Ver Padrón para revisar el detalle completo con cargos PENDIENTES / CANCELADOS.',
      'Si el contrato venció, usa Renovar para generar un nuevo registro manteniendo el historial.',
      'Desde Ver Padrón puedes ir directamente a Cobranza de esa tienda o generar el Memorándum.',
    ],
    fields: ['Código', 'Nombre', 'Piso', 'Metraje', 'UPE', 'N° Orden', 'Situación', 'RUC', 'Rep. Legal'],
    tips: [
      'Verifica que el código de tienda coincida con el local comercial para evitar cruces erróneos.',
      'La renovación crea un registro nuevo — no sobrescribe el contrato anterior.',
      'El Pago Mensual de la asignación tiene prioridad sobre el valor del catálogo de tiendas.',
    ],
  },
  {
    id: 'tiendas',
    seccion: 'Mantenimiento',
    fecha: 'May 2026',
    titulo: 'Locales Comerciales',
    subtitulo: 'Alta y mantenimiento de locales comerciales por piso',
    color: '#198754',
    icon: 'bi-shop-window',
    ruta: '/mantenimiento/tiendas',
    steps: [
      'Registra el local con código, nombre, piso, metraje, UPE y orden.',
      'Selecciona el piso correcto desde el catálogo para mantener la relación con el edificio.',
      'En modo edición, usa la sección "Propietarios / Dueños" para agregar o modificar propietarios del local.',
      'Actualiza los datos si cambian metraje, nombre o estado del local.',
    ],
    fields: ['Código', 'Nombre', 'Piso', 'Metraje', 'UPE', 'N° Orden', 'Activo', 'Propietarios'],
    tips: [
      'El piso debe existir en el catálogo antes de crear el local.',
      'Mantén el código consistente con el padrón para evitar desvinculaciones.',
      'Un local puede tener múltiples propietarios registrados con su RUC/DNI y datos de contacto.',
    ],
  },
  {
    id: 'pisos',
    seccion: 'Mantenimiento',
    fecha: 'May 2026',
    titulo: 'Pisos de Edificio',
    subtitulo: 'Creación de pisos y administración del catálogo estructural',
    color: '#20c997',
    icon: 'bi-building',
    ruta: '/mantenimiento/pisos',
    steps: [
      'Crea el piso con nombre, número y descripción.',
      'Usa el alta masiva (rango de pisos) para generar todos los niveles del edificio en una sola operación.',
      'Revisa la tabla de pisos antes de crear locales asociados para asegurar consistencia.',
    ],
    fields: ['Nombre', 'Número', 'Descripción', 'Sótano', 'Orden', 'Estado'],
    tips: [
      'No crees locales sin tener el piso definido primero.',
      'La carga masiva ahorra tiempo cuando el edificio tiene muchos niveles.',
    ],
  },
  {
    id: 'tipo-cambio',
    seccion: 'Mantenimiento',
    fecha: 'Jun 2026',
    titulo: 'Tipo de Cambio',
    subtitulo: 'Consulta del tipo de cambio oficial del día desde Peru API',
    color: '#fd7e14',
    icon: 'bi-currency-exchange',
    ruta: '/mantenimiento/tipo-cambio',
    steps: [
      'Entra a /mantenimiento/tipo-cambio; el sistema consulta automáticamente la tasa del día.',
      'Revisa los valores de Compra y Venta mostrados con la fecha de vigencia.',
      'Si la consulta falla (API externa), el sistema muestra el último valor conocido.',
      'Usa el botón de recarga para forzar una nueva consulta sin refrescar la página.',
    ],
    fields: ['Compra', 'Venta', 'Fecha'],
    tips: [
      'La fuente es apilista.pe con actualización diaria del BCRP.',
      'El tipo de cambio se usa como referencia para los cobros en dólares del módulo de Cobranzas.',
    ],
  },

  // ── Clientes ────────────────────────────────────────────────────────────────
  {
    id: 'asignaciones',
    seccion: 'Clientes',
    fecha: 'Jun 2026',
    titulo: 'Asignaciones',
    subtitulo: 'Vincular un inquilino a una tienda del padrón',
    color: '#6f42c1',
    icon: 'bi-person-check-fill',
    ruta: '/clientes/asignaciones',
    steps: [
      'Desde la lista de asignaciones, presiona "Nueva Asignación" o edita una existente.',
      'Ingresa el Código de Tienda y el Nombre del Ocupante / Razón Social.',
      'Selecciona el Inquilino del catálogo; los campos DNI, RUC, Rep. Legal, Teléfono y Celular se rellenan automáticamente si estaban vacíos.',
      'Completa los datos del contrato: Pago Mensual, Moneda, Metraje, Fechas y N° Meses.',
      'Verifica la Situación (ACTUAL, VENCIDO, LIBRE) antes de guardar.',
    ],
    fields: ['Código Tienda', 'Nombre Ocupante', 'Inquilino', 'DNI', 'RUC', 'Rep. Legal', 'Pago Mensual', 'Moneda', 'Fechas'],
    tips: [
      'El auto-relleno solo completa campos vacíos; los datos ya ingresados no se sobreescriben.',
      'DNI, RUC y Rep. Legal son del inquilino — los datos de la tienda están en Locales Comerciales.',
      'Si una asignación tiene Situación LIBRE, significa que esa tienda no tiene inquilino activo.',
    ],
  },
  {
    id: 'inquilinos',
    seccion: 'Clientes',
    fecha: 'May 2026',
    titulo: 'Inquilinos y Clientes',
    subtitulo: 'Carga y mantenimiento del catálogo de arrendatarios',
    color: '#fd7e14',
    icon: 'bi-person-badge-fill',
    ruta: '/clientes/inquilinos',
    steps: [
      'Registra nombre, apellido, DNI, RUC, teléfono, correo y estado activo.',
      'Antes de guardar, el sistema valida que DNI y RUC no se repitan dentro de la misma galería.',
      'Usa edición para corregir datos sin perder el historial de asignaciones.',
      'Desactiva (Activo = false) en lugar de eliminar cuando solo quieras suspender.',
    ],
    fields: ['Nombre', 'Apellido', 'DNI', 'RUC', 'Teléfono', 'Email', 'Activo'],
    tips: [
      'Mantén correo y teléfono actualizados para facilitar el seguimiento de cobranza.',
      'El estado Activo es mejor que borrar registros con historial.',
      'El inquilino debe existir en este catálogo antes de asignarlo en Asignaciones.',
    ],
  },

  // ── Reportes ────────────────────────────────────────────────────────────────
  {
    id: 'deudores',
    seccion: 'Reportes',
    fecha: 'Jul 2026',
    titulo: 'Reporte de Deudores',
    subtitulo: 'Listado automático de tiendas con deuda pendiente por grupo',
    color: '#dc3545',
    icon: 'bi-exclamation-circle-fill',
    ruta: '/reportes/deudores',
    steps: [
      'Al entrar a /reportes/deudores, los datos de Alquiler cargan automáticamente.',
      'Cambia el grupo con los botones: Todos / Alquiler / Mantenimiento — la tabla se recarga sola.',
      'Usa el filtro de búsqueda para localizar una tienda, nombre o piso específico.',
      'Revisa el total de Deuda S/. y Deuda $ en la barra superior y en el pie de la tabla.',
      'Usa el botón Exportar CSV para descargar la lista filtrada en Excel.',
      'El paginador muestra 50 deudores por página con indicador "X–Y de N".',
    ],
    fields: ['Tienda', 'Piso', 'Inquilino / Nombre', 'Deuda S/.', 'Deuda $'],
    tips: [
      'Si Mantenimiento no muestra deudores, verifica que el backend tenga el fix ISNULL(FFinal, FechaVen).',
      'El total se calcula sobre el resultado filtrado, no sobre la lista completa.',
      'El botón ↻ (actualizar) recarga sin cambiar el grupo seleccionado.',
    ],
  },
  {
    id: 'cta-cte-deudores',
    seccion: 'Reportes',
    fecha: 'Jun 2026',
    titulo: 'Cuenta Corriente por Tienda',
    subtitulo: 'Revisar la cuenta corriente desde Ver Padrón e imprimir deudores',
    color: '#0d6efd',
    icon: 'bi-receipt',
    ruta: '/mantenimiento/padron-tiendas/ver-padron',
    steps: [
      'Entra a /mantenimiento/padron-tiendas/ver-padron, selecciona una fila y abre el modal CUENTA CORRIENTE.',
      'Usa el radio Alquileres, Mantenimiento o Ambos para filtrar el tipo de datos.',
      'El preview muestra los movimientos paginados; al imprimir, el reporte incluye todos los registros.',
      'Para el reporte DEUDORES, navega con Anterior / Siguiente si hay muchos registros en el preview.',
    ],
    fields: ['Tienda', 'Inquilino', 'Reg', 'Piso', 'Op', 'Monto', 'Saldo', 'Soles', 'Dolares'],
    tips: [
      'La impresión no depende de la página visible: siempre toma toda la data.',
      'DEUDORES respeta el filtro de grupo elegido en el radio.',
      'Si el preview parece corto, navega antes de imprimir.',
    ],
  },

  // ── Seguridad ────────────────────────────────────────────────────────────────
  {
    id: 'accesos',
    seccion: 'Seguridad',
    fecha: 'Apr–May 2026',
    titulo: 'Accesos y Seguridad',
    subtitulo: 'Roles, usuarios, auditoría y permisos del sistema',
    color: '#842029',
    icon: 'bi-shield-fill-check',
    ruta: '/accesos',
    steps: [
      'Crea usuarios con email, contraseña y rol inicial; asigna la galería correspondiente.',
      'Administra permisos desde la pestaña Roles: activa o desactiva módulos por rol.',
      'Revisa la pestaña Auditoría para identificar logins, accesos denegados y cambios críticos.',
      'Mantén protegidas las cuentas SuperAdmin; no asignes ese flag sin autorización.',
    ],
    fields: ['Email', 'Rol', 'Estado', 'Galería', 'Módulos', 'Auditoría'],
    tips: [
      'No des permisos amplios sin revisar el alcance del rol.',
      'Los cambios críticos quedan registrados en auditoría con timestamp y IP.',
      'La cuenta SuperAdmin puede ver todas las galerías del sistema.',
    ],
  },
];

const SECCIONES = [
  { id: 'Comprobantes', icon: 'bi-receipt-cutoff', color: '#1e3a5f' },
  { id: 'Mantenimiento', icon: 'bi-tools', color: '#198754' },
  { id: 'Clientes', icon: 'bi-people-fill', color: '#6f42c1' },
  { id: 'Reportes', icon: 'bi-bar-chart-fill', color: '#dc3545' },
  { id: 'Seguridad', icon: 'bi-shield-fill-check', color: '#842029' },
];

const TAG_COLORS = {
  Backend:          { bg: '#e7f0ff', color: '#0d6efd' },
  Frontend:         { bg: '#fff3cd', color: '#856404' },
  'Base de datos':  { bg: '#d1e7dd', color: '#0f5132' },
  UX:               { bg: '#f8d7da', color: '#842029' },
  Tests:            { bg: '#f3e8ff', color: '#6f42c1' },
  Print:            { bg: '#e2f0fb', color: '#0369a1' },
};

function Tutorials() {
  const navigate = useNavigate();
  const [abierto, setAbierto] = useState(null);
  const [busqueda, setBusqueda] = useState('');

  const breadcrumbItems = [
    { label: 'Inicio', path: '/inicio' },
    { label: 'Tutoriales', path: '/tutoriales' },
  ];

  const tutorialesFiltrados = busqueda.trim()
    ? TUTORIALS.filter(t =>
        t.titulo.toLowerCase().includes(busqueda.toLowerCase()) ||
        t.subtitulo.toLowerCase().includes(busqueda.toLowerCase()) ||
        t.seccion.toLowerCase().includes(busqueda.toLowerCase())
      )
    : TUTORIALS;

  const toggle = (id) => setAbierto(prev => prev === id ? null : id);

  return (
    <div className="container-fluid" style={{ maxWidth: '980px', margin: '0 auto', paddingBottom: '3rem' }}>
      <Breadcrumb items={breadcrumbItems} />

      {/* Header */}
      <div className="mb-4 p-4 rounded-3 text-white" style={{ background: 'linear-gradient(135deg, #1e3a5f 0%, #198754 100%)' }}>
        <div className="d-flex align-items-center gap-3 flex-wrap">
          <i className="bi bi-journal-text" style={{ fontSize: '2.5rem', opacity: 0.9 }} />
          <div className="flex-grow-1">
            <h2 className="fw-bold mb-1" style={{ fontSize: '1.4rem', letterSpacing: '0.02em' }}>
              Tutoriales de uso por módulo
            </h2>
            <p className="mb-0 opacity-75" style={{ fontSize: '0.88rem' }}>
              {TUTORIALS.length} guías rápidas — Mar–Jul 2026
            </p>
          </div>
          <button type="button" className="btn btn-sm btn-light fw-semibold" onClick={() => navigate('/changelog')}>
            <i className="bi bi-clock-history me-1" />Ver changelog
          </button>
        </div>
      </div>

      {/* Acceso rápido por sección */}
      <div className="mb-4">
        <div className="d-flex align-items-center gap-2 mb-3">
          <i className="bi bi-grid-3x2-gap text-secondary" />
          <span className="fw-semibold text-secondary" style={{ fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Ir a sección</span>
        </div>
        <div className="d-flex flex-wrap gap-2">
          {SECCIONES.map(s => {
            const count = TUTORIALS.filter(t => t.seccion === s.id).length;
            return (
              <button
                key={s.id}
                type="button"
                className="btn btn-sm d-flex align-items-center gap-2"
                style={{
                  background: `${s.color}12`,
                  color: s.color,
                  border: `1px solid ${s.color}33`,
                  fontWeight: 600,
                  fontSize: '0.82rem',
                }}
                onClick={() => {
                  setBusqueda('');
                  const el = document.getElementById(`seccion-${s.id}`);
                  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
              >
                <i className={`bi ${s.icon}`} />
                {s.id}
                <span className="badge rounded-pill" style={{ background: s.color, color: '#fff', fontSize: '0.65rem' }}>{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Buscador */}
      <div className="mb-4">
        <div className="input-group">
          <span className="input-group-text bg-white"><i className="bi bi-search text-secondary" /></span>
          <input
            type="text"
            className="form-control"
            placeholder="Buscar tutorial por nombre o sección…"
            value={busqueda}
            onChange={e => setBusqueda(e.target.value)}
            style={{ fontSize: '0.9rem' }}
          />
          {busqueda && (
            <button className="btn btn-outline-secondary" type="button" onClick={() => setBusqueda('')}>
              <i className="bi bi-x" />
            </button>
          )}
        </div>
        {busqueda && (
          <div className="mt-2 text-muted" style={{ fontSize: '0.82rem' }}>
            {tutorialesFiltrados.length} resultado{tutorialesFiltrados.length !== 1 ? 's' : ''} para "{busqueda}"
          </div>
        )}
      </div>

      {/* Tutoriales agrupados por sección */}
      {busqueda ? (
        /* Vista de búsqueda — sin agrupar */
        <div className="d-flex flex-column gap-2">
          {tutorialesFiltrados.length === 0 ? (
            <div className="text-center text-muted py-5">
              <i className="bi bi-search display-5 d-block mb-3" />
              <p>No hay tutoriales que coincidan con "{busqueda}"</p>
            </div>
          ) : tutorialesFiltrados.map(t => (
            <TutorialCard key={t.id} tutorial={t} abierto={abierto === t.id} onToggle={() => toggle(t.id)} />
          ))}
        </div>
      ) : (
        SECCIONES.map(s => {
          const items = TUTORIALS.filter(t => t.seccion === s.id);
          if (!items.length) return null;
          return (
            <div key={s.id} id={`seccion-${s.id}`} className="mb-4">
              {/* Cabecera de sección */}
              <div className="d-flex align-items-center gap-2 mb-2 pb-2"
                style={{ borderBottom: `2px solid ${s.color}` }}>
                <span style={{
                  width: 30, height: 30, borderRadius: '50%',
                  background: `${s.color}18`, color: s.color,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <i className={`bi ${s.icon}`} style={{ fontSize: '0.9rem' }} />
                </span>
                <span className="fw-bold" style={{ color: s.color, fontSize: '0.95rem' }}>{s.id}</span>
                <span className="badge rounded-pill" style={{ background: `${s.color}18`, color: s.color, fontSize: '0.7rem', border: `1px solid ${s.color}33` }}>
                  {items.length} tutorial{items.length !== 1 ? 'es' : ''}
                </span>
              </div>

              <div className="d-flex flex-column gap-2">
                {items.map(t => (
                  <TutorialCard key={t.id} tutorial={t} abierto={abierto === t.id} onToggle={() => toggle(t.id)} />
                ))}
              </div>
            </div>
          );
        })
      )}

      <div className="text-center mt-4 text-muted" style={{ fontSize: '0.78rem' }}>
        <i className="bi bi-code-slash me-1" />
        Galería API · Backend ASP.NET Core .NET 10 · Frontend React 19 + Vite 7
      </div>
    </div>
  );
}

function TutorialCard({ tutorial: t, abierto, onToggle }) {
  return (
    <div className="card border-0 shadow-sm" style={{ borderLeft: `3px solid ${t.color}` }}>
      {/* Header clicable */}
      <button
        type="button"
        className="card-header d-flex align-items-center gap-3 py-3 border-0 text-start w-100 bg-transparent"
        style={{ cursor: 'pointer', background: `${t.color}08` }}
        onClick={onToggle}
      >
        <span style={{
          width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
          background: `${t.color}18`, color: t.color,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <i className={`bi ${t.icon}`} style={{ fontSize: '1rem' }} />
        </span>

        <div className="flex-grow-1 min-width-0">
          <div className="d-flex align-items-center gap-2 flex-wrap">
            <span className="fw-bold" style={{ fontSize: '0.95rem', color: t.color }}>{t.titulo}</span>
            <span className="badge rounded-pill" style={{ fontSize: '0.65rem', background: `${t.color}18`, color: t.color, border: `1px solid ${t.color}33` }}>
              {t.fecha}
            </span>
          </div>
          <div className="text-muted" style={{ fontSize: '0.8rem' }}>{t.subtitulo}</div>
        </div>

        <div className="d-flex align-items-center gap-2 flex-shrink-0">
          {t.ruta && !abierto && (
            <span className="text-muted" style={{ fontSize: '0.75rem', fontFamily: 'monospace' }}>{t.ruta}</span>
          )}
          <i className={`bi ${abierto ? 'bi-chevron-up' : 'bi-chevron-down'} text-muted`} style={{ fontSize: '0.85rem' }} />
        </div>
      </button>

      {/* Cuerpo expandible */}
      {abierto && (
        <div className="card-body pt-0">
          <div className="row g-3 mt-1">
            {/* Pasos */}
            <div className="col-lg-6">
              <div className="p-3 rounded-3 h-100" style={{ background: '#fafafa', border: '1px solid #eef1f4' }}>
                <div className="fw-bold mb-2 text-secondary" style={{ fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  <i className="bi bi-list-ol me-1" />Pasos recomendados
                </div>
                <ol className="mb-0 ps-3">
                  {t.steps.map((step, i) => (
                    <li key={i} className="mb-2 text-secondary" style={{ fontSize: '0.86rem' }}>{step}</li>
                  ))}
                </ol>
              </div>
            </div>

            <div className="col-lg-6">
              <div className="d-flex flex-column gap-3 h-100">
                {/* Campos clave */}
                <div className="p-3 rounded-3" style={{ background: '#fff', border: '1px solid #eef1f4' }}>
                  <div className="fw-bold mb-2 text-secondary" style={{ fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    <i className="bi bi-input-cursor me-1" />Campos clave
                  </div>
                  <div className="d-flex flex-wrap gap-2">
                    {t.fields.map((field) => (
                      <span key={field} className="badge rounded-pill text-bg-light border" style={{ fontSize: '0.74rem' }}>{field}</span>
                    ))}
                  </div>
                </div>

                {/* Consejos */}
                <div className="p-3 rounded-3 flex-grow-1" style={{ background: `${t.color}06`, border: `1px solid ${t.color}22` }}>
                  <div className="fw-bold mb-2" style={{ fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: '0.04em', color: t.color }}>
                    <i className="bi bi-lightbulb me-1" />Consejos
                  </div>
                  <ul className="mb-0 ps-3">
                    {t.tips.map((tip, i) => (
                      <li key={i} className="mb-2 text-secondary" style={{ fontSize: '0.86rem' }}>{tip}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {t.ruta && (
            <div className="mt-3 pt-2" style={{ borderTop: '1px solid #f0f0f0' }}>
              <span className="text-muted" style={{ fontSize: '0.75rem' }}>
                <i className="bi bi-link-45deg me-1" />Ruta:
              </span>
              <code className="ms-1" style={{ fontSize: '0.78rem', color: t.color }}>{t.ruta}</code>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default Tutorials;
