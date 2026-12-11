const HIGHLIGHTED_PATHS = new Map([
  // ── Comprobantes ──────────────────────────────────────────────────────────
  ['/comprobantes/deuda-alquiler',          { tone: 'success', label: 'Generar cargos' }],
  ['/comprobantes/deudas-varias',           { tone: 'success', label: 'Otros cargos' }],
  ['/comprobantes/deuda-energia-electrica', { tone: 'success', label: 'Energía eléctrica' }],
  ['/comprobantes/deuda-agua',              { tone: 'success', label: 'Agua' }],
  ['/comprobantes/deuda-arbitrios',         { tone: 'success', label: 'Arbitrios' }],
  ['/comprobantes/gastos-mantenimiento',    { tone: 'success', label: 'Mantenimiento' }],
  ['/comprobantes/cobranzas',               { tone: 'success', label: 'Cobrar recibos' }],
  ['/comprobantes/egreso-caja',             { tone: 'warning', label: 'Registrar egresos' }],
  ['/comprobantes/cta-cte',                 { tone: 'info',    label: 'Ver historial' }],
  ['/comprobantes/gastos',                  { tone: 'warning', label: 'Gastos varios' }],
  ['/comprobantes/anulacion-recibos',       { tone: 'danger',  label: 'Anular recibos' }],
  ['/comprobantes/recibos-mantenimiento',   { tone: 'info',    label: 'Ver recibos' }],
  ['/comprobantes/consulta-cobranzas',      { tone: 'info',    label: 'Control cobros' }],
  ['/comprobantes/descuentos',              { tone: 'warning', label: 'Descuentos' }],

  // ── Mantenimiento ─────────────────────────────────────────────────────────
  ['/mantenimiento/pisos',                  { tone: 'neutral', label: 'Configuración' }],
  ['/mantenimiento/plan-cuentas',           { tone: 'neutral', label: 'Contabilidad' }],
  ['/mantenimiento/padron-tiendas',         { tone: 'success', label: 'Principal' }],
  ['/mantenimiento/tiendas',                { tone: 'neutral', label: 'Catálogo' }],
  ['/mantenimiento/tipo-cambio',            { tone: 'warning', label: 'Tipo de cambio' }],
  ['/mantenimiento/constantes',             { tone: 'warning', label: 'Tarifas y topes' }],
  ['/mantenimiento/series',                 { tone: 'neutral', label: 'N° de serie' }],
  ['/mantenimiento/lectura-luz',            { tone: 'info',    label: 'Medidores luz' }],

  // ── Reportes ──────────────────────────────────────────────────────────────
  ['/reportes/ventas',                      { tone: 'info',    label: 'Ingresos anuales' }],
  ['/reportes/ocupacion',                   { tone: 'info',    label: 'Tasa ocupación' }],
  ['/reportes/ganancias',                   { tone: 'info',    label: 'Utilidad neta' }],
  ['/reportes/detalle-ingresos',            { tone: 'info',    label: 'Ingresos detalle' }],
  ['/reportes/movimiento-caja',             { tone: 'info',    label: 'Flujo de caja' }],
  ['/reportes/recibos-anulados',            { tone: 'info',    label: 'Anulaciones' }],
  ['/reportes/cobros-anulaciones',          { tone: 'warning', label: 'Cobro vs anulado' }],
  ['/reportes/fechas-vencimiento',          { tone: 'warning', label: 'Por vencer' }],
  ['/reportes/detalle-gastos',              { tone: 'info',    label: 'Egresos detalle' }],
  ['/reportes/deudas-mantenimiento',        { tone: 'danger',  label: 'Saldos pendientes' }],
  ['/reportes/deuda-cobranza',              { tone: 'info',    label: 'Generado vs cobrado' }],
  ['/reportes/acumulado-ingresos',          { tone: 'info',    label: 'Por año / concepto' }],
  ['/reportes/acumulado-egresos',           { tone: 'info',    label: 'Egresos anuales' }],
  ['/reportes/deudores',                    { tone: 'danger',  label: 'Con deuda' }],
  ['/reportes/por-concepto',                { tone: 'info',    label: 'Por tipo ingreso' }],

  // ── Impuestos ─────────────────────────────────────────────────────────────
  ['/impuestos/constantes',                 { tone: 'neutral', label: 'Parámetros' }],
  ['/impuestos/periodos',                   { tone: 'neutral', label: 'Períodos PDT' }],
  ['/impuestos/generar',                    { tone: 'success', label: 'Calcular PDT' }],
  ['/impuestos/sunat',                      { tone: 'info',    label: 'Ver declaración' }],
  ['/impuestos/por-periodo',                { tone: 'info',    label: 'Detalle período' }],
  ['/impuestos/reporte',                    { tone: 'info',    label: 'Reporte PDT' }],

  // ── Clientes ──────────────────────────────────────────────────────────────
  ['/clientes/inquilinos',                  { tone: 'neutral', label: 'Directorio' }],
  ['/clientes/asignaciones',                { tone: 'success', label: 'Contratos' }],

  // ── Módulos raíz (top-level) ──────────────────────────────────────────────
  ['/contratos',                            { tone: 'success', label: 'Contratos' }],
  ['/tiendas',                              { tone: 'neutral', label: 'Catálogo' }],
  ['/historial',                            { tone: 'info',    label: 'Todo del cliente' }],

  // ── Accesos ───────────────────────────────────────────────────────────────
  ['/accesos',                              { tone: 'warning', label: 'Solo admins' }],
]);

const normalizePath = (path) => {
  if (typeof path !== 'string') {
    return '';
  }

  const trimmed = path.trim();
  if (!trimmed) {
    return '';
  }

  return trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
};

export const getSubmoduleHighlight = (path) => {
  const normalizedPath = normalizePath(path);
  return HIGHLIGHTED_PATHS.get(normalizedPath) || null;
};
