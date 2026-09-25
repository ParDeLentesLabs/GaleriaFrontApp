import Breadcrumb from '../../components/Breadcrumb';

const RELEASES = [
  // ── Set 2026 ───────────────────────────────────────────────────────────────
  {
    id: 'egreso-dolares-tipo-cambio-set',
    fecha: '25 Set 2026',
    titulo: 'Los egresos en dólares guardan su tipo de cambio',
    subtitulo: 'Y Cobranzas puede cargar el valor del día',
    tags: ['Frontend', 'Backend', 'UX'],
    color: '#0f766e',
    icon: 'bi-box-arrow-up-right',
    items: [
      { cat: 'Backend', icon: 'bi-link-45deg', text: 'Egreso de Caja en dólares: se registra con el tipo de cambio del día de su fecha y guarda su número, igual que un recibo de cobranza. Así su equivalente en soles no cambia aunque después se corrija el valor del día' },
      { cat: 'Frontend', icon: 'bi-cash-coin', text: 'La pantalla muestra con qué tipo de cambio queda el egreso y cuánto equivale en soles; si falta el de esa fecha, lo dice junto a Grabar y no deja grabar (el servidor también lo rechaza)' },
      { cat: 'Backend', icon: 'bi-pencil', text: 'Si solo se corrige otro dato del egreso, conserva el tipo de cambio con el que se registró; si cambia de día toma el de la nueva fecha, y en soles no lleva' },
      { cat: 'UX', icon: 'bi-person-check', text: 'Cobranzas puede cargar el tipo de cambio de hoy desde la cabecera, una vez. Corregirlo, o cargar el de otro día, sigue siendo de quien tiene Tipo de Cambio, que también maneja el de SUNAT de los impuestos' },
      { cat: 'Backend', icon: 'bi-lock', text: 'Si dos cajeros lo cargan a la vez, el segundo no pisa al primero: ve el que quedó' },
      { cat: 'Backend', icon: 'bi-cloud-download', text: 'El tipo de cambio de SUNAT se podrá sincronizar en los servidores: el despliegue pasa la clave de peruapi.com desde GitHub, y el registro dice por qué peruapi.com la rechaza (clave ausente o IP no autorizada)' },
    ],
  },
  {
    id: 'tipo-cambio-cabecera-set',
    fecha: '25 Set 2026',
    titulo: 'El tipo de cambio del día se carga desde la cabecera',
    subtitulo: 'Y Cobranza dice por qué no deja grabar',
    tags: ['Frontend', 'UX'],
    color: '#1d4ed8',
    icon: 'bi-cash-coin',
    items: [
      { cat: 'Frontend', icon: 'bi-input-cursor-text', text: 'Recuadro nuevo en la cabecera, a la izquierda del referencial: si hoy no se cargó sale en rojo «Sin cargar» y con un clic se escribe el valor ahí mismo, sin dejar la pantalla en la que se está' },
      { cat: 'UX', icon: 'bi-arrow-left-short', text: 'Un enlace copia el referencial de al lado, con los mismos cuatro decimales que muestra. Nunca se aplica solo: hay que pulsar Guardar' },
      { cat: 'Frontend', icon: 'bi-lock', text: 'Desde la cabecera se carga una sola vez al día. Ya cargado solo se muestra (valor, número y usuario) y «Ir a corregirlo» lleva a Mantenimiento → Tipo de Cambio, donde queda el histórico' },
      { cat: 'Frontend', icon: 'bi-info-circle', text: 'Cobranza explica encima del botón por qué no deja grabar: falta el tipo de cambio del día para cobrar en dólares, o la tienda no debe alquiler y falta marcar «Aceptar pago sin saldo»' },
      { cat: 'Frontend', icon: 'bi-arrow-repeat', text: 'Cargarlo desde la cabecera desbloquea al momento el cobro que estaba abierto, sin recargar la página, y la cabecera se entera cuando se corrige en Mantenimiento' },
      { cat: 'Frontend', icon: 'bi-clock', text: 'El día lo pone el servidor, en hora de Lima: la cabecera y el cobro buscan siempre el mismo día aunque la PC tenga mal la zona horaria' },
      { cat: 'UX', icon: 'bi-exclamation-octagon', text: 'Un valor rechazado (fuera de 0.5 a 20, fecha futura) muestra el motivo; antes salía «Request failed with status code 400»' },
      { cat: 'UX', icon: 'bi-person-lock', text: 'Quien no tiene el módulo Tipo de Cambio (Cobranzas, por ejemplo) lo ve pero no se le ofrece cargarlo: la cabecera y Cobranza le dicen que lo pida a la administración, en vez de dejarle escribir el valor y responderle «Su rol no tiene acceso a este módulo»' },
      { cat: 'Frontend', icon: 'bi-pc-display', text: 'La cabecera vuelve a consultarlo al cambiar de pantalla: si se carga en otra PC, las demás dejan de decir «Sin cargar» sin tener que recargar la página' },
    ],
  },
  {
    id: 'tipo-cambio-dia-set',
    fecha: '22 Set 2026',
    titulo: 'El tipo de cambio del día lo pone la oficina',
    subtitulo: 'Y cada recibo en dólares guarda con qué valor se convirtió',
    tags: ['Frontend', 'Backend', 'UX'],
    color: '#0d6efd',
    icon: 'bi-cash-coin',
    items: [
      { cat: 'Frontend', icon: 'bi-pencil-square', text: 'Mantenimiento → Tipo de Cambio: se escribe una vez al día el valor en soles por dólar y vale todo el día. Si hay que corregirlo se vuelve a guardar; el valor anterior no se pierde, queda como «corregido» en el histórico con su número, usuario, hora y observación' },
      { cat: 'Frontend', icon: 'bi-receipt', text: 'Cobranza ya no pide escribir el tipo de cambio: muestra el del día y con ese convierte. Si ese día todavía no se cargó, avisa dónde hacerlo y no deja grabar el cobro en dólares' },
      { cat: 'Backend', icon: 'bi-link-45deg', text: 'Cada recibo en dólares guarda el número del tipo de cambio que usó, así que su conversión no cambia aunque después se corrija el valor del día' },
      { cat: 'Backend', icon: 'bi-shield-check', text: 'El valor se guarda con cuatro decimales y se rechaza fuera de 0.5 a 20 (ataja el 3.9 tecleado como 39) o con fecha futura' },
      { cat: 'UX', icon: 'bi-info-circle', text: 'El tipo de cambio automático de la cabecera sigue siendo referencial y el de SUNAT sigue siendo para impuestos: el de los cobros es este' },
      { cat: 'Frontend', icon: 'bi-123', text: 'Egreso de Caja: el monto en letras salía corrido en las decenas («Ciento Cuarenta y Cincuenta» por 150)' },
      { cat: 'Backend', icon: 'bi-speedometer', text: 'Renovar contrato conserva las lecturas de luz y agua del medidor; al reiniciarlas en cero, el mes siguiente se cobraba todo el consumo acumulado desde que se instaló' },
      { cat: 'Backend', icon: 'bi-bank2', text: 'Impuestos declara con el contrato que estuvo vigente en el mes declarado; antes usaba siempre el contrato actual, así que tras una renovación los meses anteriores salían con el alquiler nuevo' },
    ],
  },
  {
    id: 'tiendas-codigo-duplicado-set',
    fecha: '21 Set 2026',
    titulo: 'Código de tienda repetido: aviso mientras se escribe',
    subtitulo: 'Y dos arreglos de cobranza que habían quedado sin publicar',
    tags: ['Frontend', 'Backend'],
    color: '#b45309',
    icon: 'bi-upc-scan',
    items: [
      { cat: 'Frontend', icon: 'bi-exclamation-triangle', text: 'Al escribir el código en el formulario de tienda aparece «Código ya en uso» con el nombre y el piso de la tienda que lo tiene; al editar no cuenta la propia tienda' },
      { cat: 'Backend', icon: 'bi-braces', text: 'GET api/locales-comerciales/verificar-codigo, con la misma regla que se aplica al grabar' },
      { cat: 'Backend', icon: 'bi-cash-coin', text: 'El importe de Generar Deudas y el monto de Deudas Varias se validan en decimal: cero o negativo se rechaza con su mensaje' },
      { cat: 'Backend', icon: 'bi-shield-check', text: 'Cobrar el alquiler de una tienda sin fila en Situación Actual ya no falla si su contrato no tiene Reg' },
    ],
  },
  {
    id: 'tablero-inicio-set',
    fecha: '21 Set 2026',
    titulo: 'Tablero de inicio: lo del día, lo que se debe y lo que falta hacer',
    subtitulo: 'Cada rol ve solo lo que puede atender, con las mismas cifras de los reportes',
    tags: ['Frontend', 'Backend', 'UX'],
    color: '#0f766e',
    icon: 'bi-speedometer2',
    items: [
      { cat: 'Frontend', icon: 'bi-cash-stack', text: 'Indicadores de inicio: cobrado hoy (con cuántos recibos), cobrado en el mes, deuda vencida y contratos por vencer en 30 días; los dólares van aparte de los soles' },
      { cat: 'Frontend', icon: 'bi-list-check', text: 'Pendientes del mes con enlace a la pantalla que los resuelve: cuotas de alquiler, energía y mantenimiento generados, tipo de cambio del día e impuesto del mes anterior (pagado, pendiente o vencido); sin contratos, como el primer día, la tarea es registrarlos' },
      { cat: 'Frontend', icon: 'bi-safe', text: 'Caja del mes con ingresos, salidas y saldo por moneda y los últimos movimientos, los mayores deudores y los próximos vencimientos' },
      { cat: 'Frontend', icon: 'bi-pie-chart', text: 'La ocupación se calcula sobre las tiendas de la galería, no sobre los contratos' },
      { cat: 'Backend', icon: 'bi-braces', text: 'GET api/inicio/resumen: una sola consulta con las cuentas de Movimiento de Caja, Lista de Deudores y Fechas de Vencimiento; cada sección sale solo si el rol tiene el módulo' },
      { cat: 'UX', icon: 'bi-grid-3x3-gap', text: 'Los accesos directos y los botones de la cabecera solo muestran lo que el rol puede abrir; antes un cajero veía Accesos, Impuestos o Constantes' },
      { cat: 'Frontend', icon: 'bi-people', text: 'Accesos muestra y deja configurar los roles con que opera la galería (Cobranzas y Contabilidad incluidos) y ya no los archivados; un usuario de Cobranzas ya no aparece sin rol' },
    ],
  },
  {
    id: 'impuestos-foxpro-set',
    fecha: '21 Set 2026',
    titulo: 'Impuestos como FoxPro, al céntimo, y el registro de pagos a SUNAT',
    subtitulo: 'Deudas Varias ofrece Seguridad, roles con los niveles de FoxPro y paquetes sin vulnerabilidades',
    tags: ['Backend', 'Frontend', 'Seguridad'],
    color: '#dc3545',
    icon: 'bi-bank2',
    items: [
      { cat: 'Backend', icon: 'bi-calculator', text: 'Generar Impuesto parte de los contratos vigentes con su pago mensual, como FoxPro: soles = monto × tipo de cambio (o el monto en soles) e impuesto = soles × % de renta, los dos subidos al sol entero. Verificado contra las 945 filas de arren.DBF: la base cuadra en 804 de 806 (las 2 restantes son del período 12/2018, dañado en FoxPro), el tributo en 935 de 935 y el importe pagado en 53 de 53' },
      { cat: 'Frontend', icon: 'bi-check2-square', text: 'Generar Impuesto: todos los contratos salen marcados, se desmarca lo que no se declara, el tipo de cambio del período se puede cambiar y «Grabar» guarda solo los marcados con el RUC o DNI de cada inquilino' },
      { cat: 'Frontend', icon: 'bi-bank', text: 'Datos de SUNAT: se registra el Nº de orden, la fecha de pago, el interés moratorio y el importe pagado de cada tienda; al cambiar el monto o el tipo de cambio se recalcula con las reglas de FoxPro, y se pueden agregar o quitar líneas' },
      { cat: 'Frontend', icon: 'bi-calendar2-check', text: 'Periodos: fecha de vencimiento del pago y tipo de cambio por período, cuántas tiendas se declararon y cuántas ya se pagaron, y se puede borrar un período vacío creado por error' },
      { cat: 'Frontend', icon: 'bi-bar-chart-line', text: 'Reporte de Impuestos por tienda, como el de FoxPro (período, fecha de pago, Nº de orden, monto, tributo, interés y total con subtotales), y resumen mes a mes con las tiendas sin pago' },
      { cat: 'Backend', icon: 'bi-shield-lock', text: 'Un período con pagos registrados ya no se vuelve a grabar entero (FoxPro lo borraba): lo pagado se corrige fila por fila' },
      { cat: 'Backend', icon: 'bi-receipt', text: 'Deudas Varias ofrece E005 SEGURIDAD, el único cargo de cobro de FoxPro sin pantalla propia: estaba migrado como egreso del grupo alquiler (migración 029)' },
      { cat: 'Backend', icon: 'bi-people', text: 'Roles con los niveles de FoxPro: Cobranzas es el operador (nivel 2) y ya no anula recibos; el administrador de galería puede eliminar recibos generados por error, y Contabilidad vuelve a ver Tipo de Cambio (migración 030)' },
      { cat: 'Seguridad', icon: 'bi-shield-check', text: 'Microsoft.OpenApi actualizado a 2.12 (cierra una vulnerabilidad de gravedad alta de la 2.0)' },
    ],
  },
  {
    id: 'memo-registro-set',
    fecha: '20 Set 2026',
    titulo: 'Memorándum: queda registrado a quién se le envió y cuándo reimprimir',
    subtitulo: 'La Situación Actual muestra el último memorándum de cada contrato y avisa antes de repetirlo',
    tags: ['Backend', 'Frontend', 'UX'],
    color: '#6f42c1',
    icon: 'bi-envelope-check',
    items: [
      { cat: 'Frontend', icon: 'bi-table', text: 'Situación Actual: nueva columna «Memo» con el número y la fecha del último memorándum de alquiler que recibió el contrato; si lo vencido sigue siendo el mismo importe, se marca «sin cambios»' },
      { cat: 'Frontend', icon: 'bi-envelope-exclamation', text: 'En el memorándum, cada carta muestra el último que recibió ese inquilino y un botón para reimprimirlo; las que no cambiaron desde entonces entran desmarcadas y, si se emiten igual, el sistema pide confirmación' },
      { cat: 'Frontend', icon: 'bi-printer', text: 'La reimpresión desde «Emitidos» sale con el mismo número y contenido, marcada «REIMPRESIÓN» con la fecha y la hora, para no confundirla con el papel que se entregó' },
      { cat: 'Backend', icon: 'bi-braces', text: 'La Situación Actual devuelve el último memorándum por contrato (por Reg) y la vista previa, el último por inquilino, con lo que se le reclamó entonces' },
    ],
  },
  {
    id: 'impresiones-foxpro-set',
    fecha: '20 Set 2026',
    titulo: 'Impresiones calcadas de FoxPro, visor con PDF y repaso para producción',
    subtitulo: 'Cada reporte sale como el de FoxPro, se ve en pantalla y se descarga en PDF',
    tags: ['Frontend', 'Backend', 'UX'],
    color: '#0d6efd',
    icon: 'bi-printer-fill',
    items: [
      { cat: 'Frontend', icon: 'bi-printer', text: 'Impresiones calcadas de los reportes de FoxPro con sus medidas exactas: aviso de mantenimiento (manten.frx), cuadro del mes (manten_1.frx), Situación Actual (situacion.frx), memorándum de alquiler y de mantenimiento (memora.frx / memora_M.frx) y estado de cuenta (ctas.frx)' },
      { cat: 'Frontend', icon: 'bi-eye', text: 'Visor de impresión: muestra la hoja completa como va a salir, permite recorrer las páginas, imprimir y descargar el PDF; reemplaza la ventana emergente que bloqueaba el navegador' },
      { cat: 'Frontend', icon: 'bi-file-earmark-pdf', text: 'Las vistas previas de los demás reportes (Plan de Cuentas, Ver Padrón, Cta. Cte., Energía, Agua) también descargan PDF, y la cabecera sale con el usuario de la sesión y la galería, no con «Administrador»' },
      { cat: 'Backend', icon: 'bi-braces', text: 'Tipo de cambio: se puede escribir, corregir y borrar a mano (los días que SUNAT no publica o cuando el valor cargado está mal); queda marcado como MANUAL con el usuario' },
      { cat: 'Backend', icon: 'bi-calendar-range', text: 'Fechas de Vencimiento: las dos vistas de FoxPro (contratos y cuotas de alquiler con importes por moneda), horizonte de 7 a 90 días y Nº de registro, fecha de inicio y meses del contrato' },
      { cat: 'Backend', icon: 'bi-tags', text: 'Acumulado de Egresos: detalle por concepto de egreso con cuántas salidas y su total, además del cuadro mensual' },
      { cat: 'Backend', icon: 'bi-search', text: 'Anulación y consulta de recibos: se busca por el número corto («68») igual que en la reimpresión' },
      { cat: 'Backend', icon: 'bi-person-vcard', text: 'El documento del inquilino admite DNI, carné de extranjería (hasta 12 dígitos) y los documentos cortos heredados; CtaCte y Movimiento se ampliaron para que no se trunquen (migración 028, se aplica sola al arrancar)' },
      { cat: 'UX', icon: 'bi-list-ol', text: 'Series: muestra el último recibo emitido y el número real del próximo, y avisa cuando un prefijo no lo usa el sistema; los pisos se listan en orden físico (sótanos primero) y los contratos sin situación ya no desaparecen del total' },
    ],
  },
  {
    id: 'fase2-foxpro-set',
    fecha: '19 Set 2026',
    titulo: 'Lo que faltaba para dejar FoxPro: situación, memorándums, avisos y renovaciones',
    subtitulo: 'Situación Actual calculada, memorándum con registro, recibos de mantenimiento y reimpresión',
    tags: ['Backend', 'Frontend'],
    color: '#198754',
    icon: 'bi-clipboard-check',
    items: [
      { cat: 'Backend', icon: 'bi-calculator', text: 'Situación Actual se calcula al consultarla desde las cuotas y los pagos (R1, R2, R3, saldos y estado); los contratos antiguos sin cuotas se calculan como FoxPro: meses × pago mensual menos lo cobrado' },
      { cat: 'Backend', icon: 'bi-envelope-exclamation', text: 'Memorándum de alquiler y de mantenimiento: la vista previa no gasta número, «Emitir» reserva el correlativo del año y guarda las cartas para reimprimirlas igual' },
      { cat: 'Backend', icon: 'bi-table', text: 'Recibos de Mantenimiento: cuadro del mes con una columna por concepto, saldo anterior, cobrado y por cobrar, con el aviso impreso por tienda' },
      { cat: 'Backend', icon: 'bi-arrow-repeat', text: 'Renovar contrato: crea el contrato nuevo como ACTUAL, deja el anterior VENCIDO, informa el registro generado y queda en el historial del cliente' },
      { cat: 'Frontend', icon: 'bi-printer', text: 'Reimprimir recibo desde Cobranzas, Consulta de Cobranzas y Anulación: sale igual que el original, marcado como REIMPRESIÓN o ANULADO, con el usuario y la hora originales' },
    ],
  },
  {
    id: 'brechas-fase1-set',
    fecha: '18 Set 2026',
    titulo: 'Caja y deudas como FoxPro',
    subtitulo: 'Fechas de Lima, dólares en su columna, candados de numeración y deudas corregibles',
    tags: ['Backend', 'Frontend'],
    color: '#6f42c1',
    icon: 'bi-cash-coin',
    items: [
      { cat: 'Backend', icon: 'bi-clock', text: 'Todas las fechas de cobro, anulación y vencimiento se calculan en hora de Lima en el servidor' },
      { cat: 'Backend', icon: 'bi-currency-dollar', text: 'Egresos y gastos en dólares se guardan en su columna; el Movimiento de Caja muestra entradas, salidas, saldo anterior y saldo corrido por moneda, y los dólares cobrados en soles entran como soles' },
      { cat: 'Backend', icon: 'bi-lock', text: 'Candados de numeración en Egreso de Caja y Deudas Varias: dos usuarios a la vez ya no pueden repetir el número' },
      { cat: 'Backend', icon: 'bi-pencil-square', text: 'Deuda de Alquiler: fechas de los días 29 a 31, una generación por contrato, ver y corregir las cuotas pendientes y eliminar la que se generó mal' },
      { cat: 'Frontend', icon: 'bi-list-check', text: 'Deudores y Deudas de Mantenimiento muestran solo lo vencido, con la opción de incluir lo que aún no vence; Recibos Anulados filtra por la fecha de anulación' },
    ],
  },
  {
    id: 'qa-cobranza-set',
    fecha: '16 Set 2026',
    titulo: 'Pagos parciales, energía, arbitrios e impuestos',
    subtitulo: 'Ronda de QA de todo el sistema con las correcciones de cobranza',
    tags: ['Backend', 'Frontend'],
    color: '#fd7e14',
    icon: 'bi-clipboard2-check',
    items: [
      { cat: 'Backend', icon: 'bi-cash-stack', text: 'Pagos parciales de cuotas: cada cobro queda registrado contra su cuota, el saldo por cuota se ve en Cobranzas y se revierte al anular' },
      { cat: 'Backend', icon: 'bi-lightning', text: 'Energía eléctrica: cálculo del consumo como el FoxPro de 2018 (lectura manual, factor y redondeo), con resguardos para no borrar lecturas' },
      { cat: 'Backend', icon: 'bi-building', text: 'Arbitrios: se calculan para todas las tiendas como gasto de la administración, sin cargarlos al inquilino' },
      { cat: 'Backend', icon: 'bi-percent', text: 'Impuestos de arrendamiento: base del mes con el alquiler devengado, dólares al tipo de cambio SUNAT y el IGV desde Constantes' },
      { cat: 'Frontend', icon: 'bi-bug', text: 'Correcciones de QA: fechas en hora de Lima, recibos repetidos, Cuenta Corriente por moneda, Control de Cobranza, clave temporal en Accesos y cierre de sesión' },
    ],
  },

  // ── Ago 2026 ───────────────────────────────────────────────────────────────
  {
    id: 'fix-ver-padron-ago',
    fecha: '2 Ago 2026',
    titulo: 'Fix crítico — VerPadrón + GenerarArrendamiento + Refactor UX global',
    subtitulo: 'Pagar alquiler ahora actualiza correctamente CancelaAlquiler en el padrón',
    tags: ['Backend', 'Frontend'],
    color: '#842029',
    icon: 'bi-bug-fill',
    items: [
      { cat: 'Backend', icon: 'bi-braces', text: 'CobranzaRepository.RegistrarPagoAsync — nuevo paso final: invoca ActualizarSituacionActualAsync para que CancelaAlquiler/CancelaMantenimiento pasen de PENDIENTE → CANCELADO en dbo.Padron al registrar el pago; antes la columna no se actualizaba nunca' },
      { cat: 'Backend', icon: 'bi-braces', text: 'ImpuestosRepository.GenerarArrendamientoAsync — fix doble: filtro Estado corregido a (Estado IS NULL OR Estado = 1) para incluir solo pagos activos; GROUP BY simplificado a (EmpresaId, Codigo) con MAX(Nombre)/MAX(Piso) para evitar filas duplicadas por tienda con movimientos en pisos distintos que violaban UNIQUE KEY' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'Refactor UX global: estilos y comportamientos homologados entre módulos; ConfiguracionGaleria integrada al menú; módulos de Formato y Finanzas completos en el sidebar' },
    ],
  },

  // ── Jul 2026 ───────────────────────────────────────────────────────────────
  {
    id: 'accesos-ux-reform-jul',
    fecha: '31 Jul 2026',
    titulo: 'Accesos — Reforma UX de roles y fix bug crítico de sincronización',
    subtitulo: 'Los cambios de módulos en la UI ahora se reflejan de inmediato en el menú real de los usuarios',
    tags: ['Backend', 'Frontend'],
    color: '#842029',
    icon: 'bi-shield-fill-check',
    items: [
      { cat: 'Backend', icon: 'bi-braces', text: 'ReemplazarModulosPorRolAsync — fix bug crítico: la UI guardaba en dbo.RolPermisos pero el menú de navegación se construye desde dbo.RoleModulos; ahora ambas tablas se sincronizan en una sola operación transaccional; los permisos se reflejan inmediatamente' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'RolesTab — tabla rediseñada con CellBadge de módulos asignados, preview "+N más", banner informativo cuando el rol no tiene módulos; AccesosMetrics con contadores según tab activa (roles vs usuarios)' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'ModalModulosRol — reescritura completa: two-ref para conteo inicial vs modificado, zona de alerta destructiva cuando se retiran todos los módulos, hooks movidos antes del early return' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'UsuariosTab — ModalCambiarRol inline sin columna de acción redundante; ModalGalerias con chips editables' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'ToastContext + ToastContainer — sistema de notificaciones toast globales reutilizable en toda la app; ErrorLogModal para captura y visualización de errores de módulo en tiempo de ejecución' },
    ],
  },
  {
    id: 'refactor-global-jul',
    fecha: '23 Jul 2026',
    titulo: 'Refactoring global — Formatters, diagramas draw.io y UX de permisos',
    subtitulo: 'Consolidación de utilidades, documentación arquitectónica y mejoras en control de acceso',
    tags: ['Frontend', 'UX'],
    color: '#0d6efd',
    icon: 'bi-tools',
    items: [
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'utils/formatters.js — formatNumber(value, decimals=2) robusto: null/undefined/NaN → "0.00"; ~20 páginas migradas al patrón canónico (Home, Descuentos, DeudaEnergia, AnulacionRecibos, PadronTiendasTabla, ModalMemo, todos los modales de Cobranzas, Impuestos, CuentaCorriente, LecturaLuzTable)' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'AccesoDenegado.jsx — dos componentes: AccesoDenegado (pantalla "Acceso no autorizado" con shield + botón volver) y ModuloNoEncontrado (URL inválida); aplicados en SubmoduloComprobante, SubmoduloImpuesto y SubmoduloReporte' },
      { cat: 'UX', icon: 'bi-palette', text: 'AccesosPage — banner contextual con rol actual del usuario: ícono, color y descripción semántica por rol (ROLE_INFO map); RolesTab muestra mensaje visible (no solo tooltip) cuando el usuario no puede gestionar módulos' },
      { cat: 'UX', icon: 'bi-palette', text: 'Diagramas draw.io: docs/diagrama-conexiones-modulos.drawio (Frontend módulos → Backend controllers → DB/Externa) y docs/diagrama-flujos-usuario.drawio (4 flujos: Login, Cobranza, Generación Deudas, Accesos RBAC)' },
    ],
  },
  {
    id: 'gastos-mant-fix-jul',
    fecha: '8 Jul 2026',
    titulo: 'Gastos Mantenimiento — Auto-cálculo de montos antes de generar deuda',
    subtitulo: 'Eliminado el paso obligatorio de presionar "Calcular" antes de "Generar Deuda"',
    tags: ['Frontend'],
    color: '#6c757d',
    icon: 'bi-kanban-fill',
    items: [
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'GastosMantenimiento/index.jsx — si hay filas marcadas sin monto calculado pero el campo MONTO tiene valor, el cálculo se aplica automáticamente antes de llamar a la API de generación; previene el error silencioso de generar deudas con monto 0' },
    ],
  },
  {
    id: 'cobranzas-ux-jul',
    fecha: '7 Jul 2026',
    titulo: 'Cobranzas — Búsqueda inline, responsive y unificación del módulo',
    subtitulo: 'Cobranza2 como único módulo de cobro; funciona sin selección previa desde el padrón',
    tags: ['Frontend', 'UX'],
    color: '#6f42c1',
    icon: 'bi-cash-coin',
    items: [
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'Cobranza2Page — cuando se accede desde el menú Comprobantes sin tiendaData en el router state, muestra panel de búsqueda inline: carga padrón, filtra en tiempo real por código/nombre/Reg/nivel; al seleccionar una fila el formulario de cobro se activa' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'Step-1 badge: alterna entre "activo" y "completado" según si se seleccionó la tienda; formulario, sidebar de saldos y acciones ocultos hasta completar el paso 1' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'Responsive completo: columnas Bootstrap ajustadas para mobile y tablet; sidebar de indicadores colapsable en pantallas pequeñas' },
      { cat: 'UX', icon: 'bi-palette', text: 'Cobranza legacy retirado del menú; todas las rutas de cobro redirigidas a Cobranza2; menú de navegación simplificado' },
    ],
  },
  {
    id: 'guias-inline-jul',
    fecha: '6 Jul 2026',
    titulo: 'Guías de uso inline — Callouts, step-flows y tooltips en 8 módulos',
    subtitulo: 'Orientación contextual sin salir del módulo para flujos complejos o poco obvios',
    tags: ['Frontend', 'UX'],
    color: '#198754',
    icon: 'bi-question-circle-fill',
    items: [
      { cat: 'UX', icon: 'bi-palette', text: 'Cobranza2: sección TC reescrita con botones conversores "$ → S/" y "S/ → $"; callout explicativo sobre cuándo usar conversión manual vs automática; form-text por campo que indica la dirección de conversión' },
      { cat: 'UX', icon: 'bi-palette', text: 'GastosMantenimiento: flujo de 4 pasos con step-badges numerados y atajos de teclado documentados inline (flechas ↑↓, barra espaciadora, Enter)' },
      { cat: 'UX', icon: 'bi-palette', text: 'DeudaAlquiler: flujo de 6 pasos con badges y chevrons; DeudaArbitrios: callout sobre cálculo proporcional y "clic para marcar" todas las tiendas' },
      { cat: 'UX', icon: 'bi-palette', text: 'DeudasVarias: callout con ejemplo de rango de códigos (ej. "00001–00050"); LecturaLuz: callout Lectura Actual + navegación Tab/Enter + tooltip Tarifa kWh' },
      { cat: 'UX', icon: 'bi-palette', text: 'RecibosMantenimiento: empty state informativo y contador "X de Y tiendas marcadas" en tiempo real; Gastos: guía rápida Nuevo / Modificar por número de recibo / búsqueda de afiliado por DNI con Enter' },
    ],
  },
  {
    id: 'ux-homologacion-jul',
    fecha: '6 Jul 2026',
    titulo: 'UX Homologación — Búsqueda en módulos de deuda y comprobantes',
    subtitulo: 'Deuda Arbitrios y Recibos Mantenimiento con filtros alineados al estilo del sistema',
    tags: ['Frontend'],
    color: '#fd7e14',
    icon: 'bi-funnel-fill',
    items: [
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'DeudaArbitrios — buscador en tiempo real por código, nombre e inquilino; counter "X de N tiendas" visible; selección múltiple persistente al filtrar o limpiar búsqueda' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'RecibosMantenimiento — filtro debounced homologado: búsqueda por puesto/nombre/inquilino, empty state informativo con ícono, navegación por teclado compatible con selección de filas' },
    ],
  },
  {
    id: 'infra-backup-jul',
    fecha: '6 Jul 2026',
    titulo: 'Infraestructura — Scripts de backup Dev → QA automatizados',
    subtitulo: 'Flujo completo de descarga de GaleriaDev y restore en GaleriaQA con SSH/SCP',
    tags: ['Infra', 'Base de datos'],
    color: '#6c757d',
    icon: 'bi-hdd-fill',
    items: [
      { cat: 'Infra', icon: 'bi-server', text: 'db-backup-dev.ps1 — SSH a Dev VPS, detecta contenedor SQL Server, extrae credenciales SA desde env vars, genera .bak con COMPRESSION y lo descarga via SCP a .\\backups\\' },
      { cat: 'Infra', icon: 'bi-server', text: 'db-restore-qa.ps1 — registro automático de llave SSH en primer uso, sube .bak via SCP a QA VPS, detecta nombres lógicos con FILELISTONLY y restaura GaleriaQA' },
      { cat: 'Infra', icon: 'bi-server', text: 'dev-tools.ps1 — comandos de shell: down db (backup Dev→local) y up db (restore local→QA); se auto-carga en el terminal de VS Code' },
      { cat: 'Infra', icon: 'bi-server', text: 'db-backup-dev.bat / db-restore-qa.bat — wrappers de doble clic para usuarios sin PowerShell abierto' },
      { cat: 'Base de datos', icon: 'bi-database-fill', text: 'Validación post-restore QA: tabla Movimiento con FechaCreacion del mismo día confirma que el backup es el más reciente de Dev' },
    ],
  },
  {
    id: 'deudores-jul',
    fecha: '2 Jul 2026',
    titulo: 'Reporte Deudores — Auto-carga, paginación y filtro de búsqueda',
    subtitulo: 'Los datos cargan al seleccionar grupo sin necesitar el botón Consultar',
    tags: ['Frontend'],
    color: '#dc3545',
    icon: 'bi-exclamation-circle-fill',
    items: [
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'useEffect sobre "grupo" — al cambiar entre Todos / Alquiler / Mantenimiento los datos se recargan automáticamente sin necesidad de botón "Consultar"' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'Paginación client-side PAGE_SIZE=50 con componente Paginacion reutilizable: elipsis, primera/última, "Mostrando X–Y de N"' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'Filtro de búsqueda en tiempo real por tienda, nombre de inquilino y piso; badge muestra "N de M con deuda" al filtrar' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'Spinner indicador de carga visible en el botón del grupo activo durante la petición' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'Botón Actualizar (↻) sin requerir cambio de grupo; botón Exportar CSV sobre el resultado filtrado' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'Totales de Deuda S/. y $ calculados sobre deudoresFiltrados (respetan el filtro de búsqueda, no el total bruto)' },
    ],
  },

  {
    id: 'modulos-financieros-jul',
    fecha: '2 Jul 2026',
    titulo: 'Módulos Financieros — Impuestos, Constantes, Series y Reportes completos',
    subtitulo: 'Stack completo de módulos fiscales y reportes de gestión para la galería',
    tags: ['Backend', 'Frontend'],
    color: '#0d6efd',
    icon: 'bi-graph-up-arrow',
    items: [
      { cat: 'Backend', icon: 'bi-braces', text: 'ImpuestosController — periodos + constantes + arrendamiento SUNAT; ConstantesController — CRUD con porcentajes IGV/Renta/Retención/UIT; SeriesController — catálogo de series de comprobantes por empresa' },
      { cat: 'Backend', icon: 'bi-braces', text: 'Nuevos servicios API: conceptoEgreso, constantes, descuento, impuestos, planCuentas, reportes, series, util — capa completa de acceso a datos para módulos fiscales y financieros' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'Impuestos: páginas Constantes (parámetros IGV/Renta), Generar (cálculo periodo), Periodos (historial), PorPeriodo (detalle por tienda), Reporte y Sunat con flujo de arrendamiento 5ta categoría' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'Mantenimiento: Constantes (parámetros de cálculo globales), Series (catálogo de numeración de comprobantes)' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'Reportes: AcumuladoEgresos/Ingresos, DetalleGastos, DeudasMantenimiento, EgresoCaja, FechasVencimiento, MovimientoCaja, PorConcepto, RecibosAnulados — 8 reportes nuevos con filtros de fecha y exportación CSV' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'ModalAyuda — componente contextual de ayuda reutilizable por módulo; ayudaContent.js — textos de ayuda estructurados por sección del sistema' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'Asignaciones: componentes + hooks dedicados; Cobranza2: nuevos modales Recibo y SeleccionTienda, indicadores de ratios y panel de pagos; EgresoCaja: modal MantenimientoConcepto' },
    ],
  },

  // ── Jun 2026 ───────────────────────────────────────────────────────────────
  {
    id: 'tipo-cambio-jun',
    fecha: '26 Jun 2026',
    titulo: 'Módulo Tipo de Cambio — Integración Peru API',
    subtitulo: 'Consulta diaria del tipo de cambio oficial desde apilista.pe',
    tags: ['Backend', 'Frontend'],
    color: '#fd7e14',
    icon: 'bi-currency-exchange',
    items: [
      { cat: 'Backend', icon: 'bi-braces', text: 'TipoCambioController — GET /tipo-cambio/hoy: consulta apilista.pe con API key; devuelve compra, venta y fecha vigente' },
      { cat: 'Backend', icon: 'bi-braces', text: 'API key e270b71e57201d182cc681aedab369f5 almacenada únicamente en appsettings.Development.json (nunca en el repositorio)' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'TipoCambioPage.jsx — muestra compra/venta con indicadores visuales de actualización; botón de recarga manual' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'tipoCambioService.js — getTipoCambioHoy() con manejo de error y fallback al estado anterior si la API externa falla' },
    ],
  },
  {
    id: 'padron-tiendas-jun',
    fecha: '22 Jun 2026',
    titulo: 'Padrón de Tiendas + Locales — Mejoras en modales y protección de datos',
    subtitulo: 'Vinculación tienda↔local mejorada y fix de sobreescritura de pago mensual',
    tags: ['Backend', 'Frontend'],
    color: '#0dcaf0',
    icon: 'bi-shop',
    items: [
      { cat: 'Backend', icon: 'bi-braces', text: 'PadronRepository.ActualizarPagoMensualPorTienda — protección: solo actualiza filas donde PagoMensual IS NULL o = 0 para no sobreescribir precios por asignación ya establecidos' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'ModalAgregarTienda / ModalModificarTienda — selector "VINCULAR A TIENDA" con auto-relleno de código, piso, metraje y UPE desde el catálogo de locales' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'VerPadronTable — columnas Alquileres/Mantenimiento con fondo rojo PENDIENTE / blanco CANCELADO para fidelidad visual FoxPro' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'GeneracionDeudasModal — genera deuda de alquiler (N meses, Desde/Hasta) directamente desde VerPadron' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'ModalCreateEditTienda — sección "Propietarios / Dueños": tabla inline con alta, edición y eliminación de propietarios por fila en modo edición' },
    ],
  },
  {
    id: 'lectura-luz-jun',
    fecha: '18 Jun 2026',
    titulo: 'Módulo Lectura de Luz — Implementación completa',
    subtitulo: 'Tabla editable con lectura actual, consumo calculado e importe por factor',
    tags: ['Backend', 'Frontend', 'Base de datos'],
    color: '#ffc107',
    icon: 'bi-lightning-charge-fill',
    items: [
      { cat: 'Backend', icon: 'bi-braces', text: 'GastoMantenimientoRepository.ObtenerPadronConLecturasAsync — SELECT con LecturaAnterior, LecturaActual, Consumo, Luz, MarcaLuz desde dbo.Padron' },
      { cat: 'Backend', icon: 'bi-braces', text: 'GastoMantenimientoRepository.ActualizarLecturasAsync — UPDATE masivo en transacción: shift L.Actual → L.Anterior, calcula Consumo y Luz × Factor' },
      { cat: 'Backend', icon: 'bi-braces', text: 'LecturaLuzController — GET /lectura-luz/padron y POST /lectura-luz/actualizar; validación de factor > 0 y empresa activa' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'LecturaLuz.jsx — tabla con Tienda, Piso, Nombre, L.Anterior, L.Actual (editable), Consumo (calculado), Importe (Consumo × Factor)' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'Factor configurable en input numérico con preview instantáneo de importes al escribir' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'Botón Guardar — actualiza dbo.Padron en bloque; confirma con toast y recarga la tabla con los nuevos valores' },
      { cat: 'Base de datos', icon: 'bi-database-fill', text: 'dbo.Padron: columnas LecturaAnterior, LecturaActual, Consumo, Luz, MarcaLuz usadas como estado persistente de lecturas' },
    ],
  },
  {
    id: 'asignaciones-jun',
    fecha: '14 Jun 2026',
    titulo: 'Clientes / Asignaciones — Auto-relleno al seleccionar inquilino',
    subtitulo: 'Labels clarificados y auto-fill de campos vacíos al elegir un inquilino del catálogo',
    tags: ['Frontend'],
    color: '#6f42c1',
    icon: 'bi-person-check-fill',
    items: [
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'handleFormChange — detecta name === "inquilinoId" y rellena DNI, RUC, Rep. Legal, Teléfono, Celular solo si esos campos están vacíos (no sobreescribe datos ya ingresados)' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'ModalAsignacion — labels renombrados: "DNI del inquilino", "RUC del inquilino", "Rep. Legal del inquilino" para distinguirlos de datos de la tienda' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'Subtítulo en selector de inquilino: "— al seleccionar se auto-completan los campos vacíos" para orientar al usuario' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'Campo "Nombre del Ocupante / Razón Social" separado visualmente de la sección del inquilino para evitar confusión' },
    ],
  },
  {
    id: 'gastos-mant-jun',
    fecha: '10 Jun 2026',
    titulo: 'Gastos de Mantenimiento — Filtro, fix teclado y conceptos duplicados',
    subtitulo: 'Filtro de búsqueda, navegación estable y corrección de duplicados en el dropdown',
    tags: ['Backend', 'Frontend'],
    color: '#6c757d',
    icon: 'bi-kanban-fill',
    items: [
      { cat: 'Backend', icon: 'bi-braces', text: 'ObtenerConceptosAsync — reemplazado SELECT DISTINCT por GROUP BY Concepto + MIN(CConcepto) para eliminar duplicados cuando un mismo concepto tiene múltiples CConcepto' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'GastosMantenimiento/index.jsx — filtro de búsqueda por puesto, nombre e inquilino con counter "X de N tiendas" y botón de limpiar' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'selectedIdx migrado de índice numérico a puesto (string) como identificador estable; fix de navegación con flechas arriba/abajo al filtrar' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'rowsFiltrados como useMemo calculado antes del early return para evitar error "hook condicional"' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'Columna "Situación" renombrada a "Obs." para mayor claridad' },
    ],
  },
  {
    id: 'fix-cobranza-jun',
    fecha: '6 Jun 2026',
    titulo: 'Fix crítico — Estado de pagos y Deudores SQL',
    subtitulo: 'Corrección del bug que marcaba todos los pagos como Anulados y deudores de mantenimiento vacíos',
    tags: ['Backend', 'Base de datos'],
    color: '#842029',
    icon: 'bi-bug-fill',
    items: [
      { cat: 'Backend', icon: 'bi-braces', text: 'CobranzaRepository.RegistrarPagoAsync — INSERT dbo.Movimiento: Estado cambiado de 0 → 1 (el campo bool indica 1=activo/pagado, 0=anulado; todos los pagos nuevos entraban como Anulados)' },
      { cat: 'Backend', icon: 'bi-braces', text: 'ObtenerDeudoresAsync — filtro cc.FFinal < GETDATE() reemplazado por ISNULL(cc.FFinal, cc.FechaVen) < GETDATE() para incluir registros de mantenimiento web (FFinal IS NULL)' },
      { cat: 'Backend', icon: 'bi-braces', text: 'ObtenerDeudoresAsync — Payments CTE: agregado filtro de Grupo cuando se consulta Alquiler o Mantenimiento específicamente; evita que cobros de un grupo cancelen deudas del otro' },
      { cat: 'Base de datos', icon: 'bi-database-fill', text: 'dbo.Movimiento.Estado: campo bool — 1 = activo/pagado, 0 = anulado; los registros de FoxPro usaban esta convención; la capa web no la respetaba en INSERT' },
    ],
  },
  {
    id: 'control-cobranza-jun',
    fecha: '3 Jun 2026',
    titulo: 'Consulta Cobranzas — Columna Estado y paginación',
    subtitulo: 'Badge Pagado/Anulado por fila y paginación client-side de 50 registros por página',
    tags: ['Backend', 'Frontend'],
    color: '#1e3a5f',
    icon: 'bi-table',
    items: [
      { cat: 'Backend', icon: 'bi-braces', text: 'HistorialCobranzaItem / Dto / CobranzaService — propiedad bool Estado expuesta en la respuesta del endpoint de historial de cobranzas' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'ControlCobranzaTable — columna "Estado" con badge verde "Pagado" (Estado=true) o rojo "Anulado" (Estado=false)' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'Paginación client-side PAGE_SIZE=50: useMemo para rowsPagina, reseteo a página 1 al cambiar filtros, componente Paginacion con elipsis' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'colSpan actualizado de 12 → 13 para incluir la columna Estado sin romper la fila de "Sin resultados"' },
    ],
  },

  // ── May 2026 (existentes) ──────────────────────────────────────────────────
  {
    id: 'comprobantes-may',
    fecha: '31 May 2026',
    titulo: 'Comprobantes — Gastos + Egreso de Caja',
    subtitulo: 'Ajustes funcionales, validaciones de guardado, impresión y estilo visual',
    tags: ['Backend', 'Frontend', 'Base de datos', 'UX'],
    color: '#1e3a5f',
    icon: 'bi-receipt-cutoff',
    items: [
      { cat: 'Backend', icon: 'bi-braces', text: 'Egreso de Caja: nuevo flujo sobre dbo.Movimiento con Op = EC, grabar / buscar / anular por recibo y validación de acceso por empresa' },
      { cat: 'Backend', icon: 'bi-braces', text: 'Egreso de Caja: correlativo automático si no se envía recibo; reutiliza el recibo existente cuando se guarda el mismo registro' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'Egreso de Caja: formulario FoxPro-like con búsqueda F2, modal de padrón, impresión habilitada solo después de guardar y recibo formateado para impresión' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'Egreso de Caja: modal de búsqueda con keys únicas para evitar warnings de React al listar padrón repetido' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'Egreso de Caja: impresión estilo recibo con encabezado, monto en letras, fecha, observación y firmas' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'Gastos: estilo visual alineado con Egreso de Caja, manteniendo la lógica existente' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'Gastos: fix del guardado para enviar Mes en formato numérico de dos dígitos y evitar truncamiento en dbo.Movimiento' },
      { cat: 'Base de datos', icon: 'bi-database-fill', text: 'Validación directa en SQL Server: los registros de gastos quedan en dbo.Movimiento con Op = E' },
      { cat: 'UX', icon: 'bi-palette', text: 'Egreso de Caja + Gastos: jerarquía visual con encabezados, cards limpias, inputs con foco azul y botones consistentes' },
    ],
  },
  {
    id: 'hu4',
    fecha: '29 May 2026',
    titulo: 'HU-4 — Vinculación Padrón ↔ Locales Comerciales',
    subtitulo: 'FK TiendaId + selector en modales + UX fidelidad FoxPro',
    tags: ['Backend', 'Frontend', 'Base de datos'],
    color: '#0d6efd',
    icon: 'bi-link-45deg',
    items: [
      { cat: 'Base de datos', icon: 'bi-database-fill', text: 'ALTER TABLE dbo.Padron ADD TiendaId INT NULL — FK → dbo.Tienda(TiendaId) ON DELETE SET NULL + índice IX_Padron_TiendaId' },
      { cat: 'Base de datos', icon: 'bi-database-fill', text: 'Script de migración: auto-vincula registros existentes por Codigo = Puesto AND EmpresaId' },
      { cat: 'Backend', icon: 'bi-braces', text: 'Padron.cs, PadronDto.cs, PadronSaveDto.cs → propiedad int? TiendaId añadida y mapeada en Service y Repository' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'ModalAgregarTienda — selector "VINCULAR A TIENDA" que carga locales del API y auto-rellena código, piso, metraje, UPE y N°Orden' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'ModalModificarTienda — mismo selector con pre-selección de la tienda ya vinculada' },
      { cat: 'UX', icon: 'bi-palette', text: 'Columnas Alquileres/Mantenimiento: fondo rojo #a40404 (PENDIENTE) y blanco (CANCELADO) — fidelidad visual exacta a FoxPro' },
      { cat: 'UX', icon: 'bi-palette', text: 'Botón COBRANZA: lógica FoxPro — busca primer registro PENDIENTE activo con mismo puesto+DNI antes de navegar' },
    ],
  },
  {
    id: 'hu3b',
    fecha: '28–29 May 2026',
    titulo: 'HU-3B — Tiendas Propietarios + Módulo Locales Comerciales',
    subtitulo: 'Multi-propietario por local + renombramiento del módulo',
    tags: ['Backend', 'Frontend', 'Base de datos'],
    color: '#198754',
    icon: 'bi-people-fill',
    items: [
      { cat: 'Base de datos', icon: 'bi-database-fill', text: 'CREATE TABLE dbo.TiendaPropietarios (TiendaPropietarioId, TiendaId FK, Ruc, Dni, RepresentanteLegal, Telefono, Celular, Direccion, Orden, FechaCreacion)' },
      { cat: 'Base de datos', icon: 'bi-database-fill', text: 'Migración de 1 propietario existente desde T-TEST-01 a la nueva tabla normalizada' },
      { cat: 'Backend', icon: 'bi-braces', text: 'LocalComercialPropietario.cs — entidad, DTOs, Repository CRUD y Service completo' },
      { cat: 'Backend', icon: 'bi-braces', text: 'LocalesComercialesController — 4 endpoints: GET/POST /locales-comerciales/{id}/propietarios, PUT/DELETE /{id}/propietarios/{propId}' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'ModalCreateEditTienda — sección "Propietarios / Dueños" en modo edición: tabla inline con formulario de alta, edición y eliminación por fila' },
    ],
  },
  {
    id: 'cobranzas',
    fecha: 'May 2026',
    titulo: 'Módulo Cobranzas — Motor de cobros de alquiler y mantenimiento',
    subtitulo: 'Registro de pagos, historial, anulación, control y estado de cuenta',
    tags: ['Backend', 'Frontend'],
    color: '#6f42c1',
    icon: 'bi-cash-coin',
    items: [
      { cat: 'Backend', icon: 'bi-braces', text: 'CobranzaService.cs — RegistrarPagoAsync, ListarMovimientosAsync, ObtenerPorReciboAsync, ObtenerDnisTiendaAsync, ObtenerEstadoCuentaAsync' },
      { cat: 'Backend', icon: 'bi-braces', text: 'CobranzasController — 5 endpoints; DeudaService + DeudasController — generación de líneas de deuda por rango de fechas' },
      { cat: 'Backend', icon: 'bi-braces', text: 'SituacionActualController — 4 endpoints: GET por empresa, tienda, padrón y reg' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'CobranzasPage — vista central con CobranzasSearch, CobranzasPagos, CobranzasRatios + 8 modales' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'AnulacionRecibos — búsqueda y confirmación de anulación; ControlCobranza — historial con filtros' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'DeudaAlquiler — generación de líneas de deuda con N meses, Desde/Hasta calculados automáticamente' },
    ],
  },
  {
    id: 'padron',
    fecha: 'May 2026',
    titulo: 'Módulo Padrón de Tiendas — CRUD + Renovación + Memorándum',
    subtitulo: 'Gestión completa del padrón con integración a cobranzas',
    tags: ['Backend', 'Frontend'],
    color: '#0dcaf0',
    icon: 'bi-shop',
    items: [
      { cat: 'Backend', icon: 'bi-braces', text: 'PadronController — 5 endpoints: GET listar, POST crear, PUT actualizar, DELETE eliminar, POST {id}/renovar' },
      { cat: 'Backend', icon: 'bi-braces', text: 'PadronRepository.cs — ListarPorEmpresaAsync, CrearAsync, ActualizarAsync, EliminarAsync, RenovarAsync' },
      { cat: 'Backend', icon: 'bi-braces', text: 'MemorandumController — GET next-number + POST preview (correlativo y vista previa completa)' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'PadronTiendas — lista paginada; VerPadron — detalle con VerPadronFilters, VerPadronTable, VerPadronActions' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'ModalCtaCte — cuenta corriente con selector Alquiler/Mantenimiento/Ambos; ModalMemo — configuración de memorándum' },
    ],
  },
  {
    id: 'pisos',
    fecha: 'May 2026',
    titulo: 'Módulo Pisos de Edificio — CRUD completo',
    subtitulo: 'Gestión de pisos con creación por rangos y búsqueda',
    tags: ['Backend', 'Frontend'],
    color: '#20c997',
    icon: 'bi-building',
    items: [
      { cat: 'Backend', icon: 'bi-braces', text: 'PisosEdificioController — 7 endpoints incluyendo POST batch para creación masiva por rango' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'Pisos.jsx — PanelRangoPisos (creación masiva), PisosTable (selección), modales alta/baja/vista' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'usePisos.js — hook centralizado con estado loading, error, successMessage, pisos, selectedPiso' },
    ],
  },
  {
    id: 'accesos-panel',
    fecha: 'Apr–May 2026',
    titulo: 'Panel de Accesos y Seguridad — Roles, usuarios y auditoría',
    subtitulo: 'Frontend completo del módulo de seguridad (HU-2 backend)',
    tags: ['Backend', 'Frontend'],
    color: '#dc3545',
    icon: 'bi-key-fill',
    items: [
      { cat: 'Backend', icon: 'bi-braces', text: 'AccesosController — GET roles, módulos catálogo, módulos-por-rol; GET/POST usuarios, POST/DELETE usuario-rol, PUT estado-usuario' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'Accesos.jsx — 3 pestañas: Roles, Usuarios, Auditoría; AccesosMetrics, RolesTab, UsuariosTab, AuditoriaTab' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'ModalCreateUsuario, ModalModulosRol, ModalGalerias — flujo completo de gestión de accesos' },
    ],
  },
  {
    id: 'inquilinos',
    fecha: 'May 2026',
    titulo: 'Módulo Inquilinos y Clientes — Gestión de arrendatarios',
    subtitulo: 'CRUD de inquilinos vinculados a la galería',
    tags: ['Backend', 'Frontend'],
    color: '#fd7e14',
    icon: 'bi-person-badge-fill',
    items: [
      { cat: 'Backend', icon: 'bi-braces', text: 'InquilinosController — 5 endpoints CRUD; validación de unicidad DNI/RUC por empresa' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'InquilinosPage — lista con búsqueda y paginación; ModalInquilinoForm, ModalEliminarInquilino' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'Asignaciones — vinculación de inquilino a tienda del padrón con formulario completo' },
    ],
  },
  {
    id: 'tiendas-base',
    fecha: 'Apr–May 2026',
    titulo: 'Módulo Locales Comerciales — CRUD base de tiendas',
    subtitulo: 'Gestión de locales comerciales por piso y empresa',
    tags: ['Backend', 'Frontend'],
    color: '#0d6efd',
    icon: 'bi-shop-window',
    items: [
      { cat: 'Backend', icon: 'bi-braces', text: 'TiendasController — GET listar, GET {id}, POST, PUT, DELETE; LocalComercialRepository con JOIN a Piso' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'Tiendas.jsx — TiendasTable, ModalCreateEditTienda (selector de piso), ModalDeleteTienda' },
    ],
  },
  {
    id: 'hu3a',
    fecha: '24 Apr – 05 May 2026',
    titulo: 'HU-3A — Usuarios, Roles y Módulos QA + Correlativo Memorándum',
    subtitulo: 'Seed de datos y configuración de permisos para entorno QA',
    tags: ['Base de datos'],
    color: '#fd7e14',
    icon: 'bi-shield-lock-fill',
    items: [
      { cat: 'Base de datos', icon: 'bi-database-fill', text: 'Correlativo de memorándums: secuencia automática por año y empresa (formato AAAA-NNNNN)' },
      { cat: 'Base de datos', icon: 'bi-database-fill', text: 'Seed QA: inquilino y tienda de prueba, permisos RolModulos QA mínimos' },
      { cat: 'Base de datos', icon: 'bi-database-fill', text: 'Administradores FachoQueCota y Ollaraya — cuentas de admin con acceso completo' },
      { cat: 'Base de datos', icon: 'bi-database-fill', text: 'Fix íconos SuperAdmin en sidebar (columna IconoCss en dbo.Modulo); usuarios Google seed' },
    ],
  },
  {
    id: 'hu2',
    fecha: '25 Mar 2026',
    titulo: 'HU-2 — Seguridad y Control de Accesos',
    subtitulo: 'JWT, auditoría, SuperAdmin, reglas de protección y tests TDD',
    tags: ['Backend', 'Base de datos', 'Tests'],
    color: '#842029',
    icon: 'bi-shield-fill-check',
    items: [
      { cat: 'Base de datos', icon: 'bi-database-fill', text: 'Fase A: Constraints FK de integridad referencial; Fase B: is_superadmin + is_protected en dbo.Usuario' },
      { cat: 'Base de datos', icon: 'bi-database-fill', text: 'dbo.AuditoriaSeguridad — log de login OK, login fallido, logout, cambio contraseña, acceso denegado' },
      { cat: 'Backend', icon: 'bi-braces', text: 'JWT Bearer Authentication; JwtTokenGenerator; PasswordHasher BCrypt cost factor 12' },
      { cat: 'Backend', icon: 'bi-braces', text: 'AuthController — POST /auth/login, GET /auth/empresas' },
      { cat: 'Tests', icon: 'bi-check2-square', text: 'JwtTokenGeneratorTests, PasswordHasherTests, AccesosServiceTests, AccesosEndpointIntegrationTests' },
    ],
  },
  {
    id: 'foundation',
    fecha: 'Mar 2026',
    titulo: 'Foundation — Arquitectura base del proyecto',
    subtitulo: 'Setup inicial: backend .NET 10, frontend React 19, infraestructura',
    tags: ['Backend', 'Frontend', 'Infra'],
    color: '#6c757d',
    icon: 'bi-layers-fill',
    items: [
      { cat: 'Backend', icon: 'bi-braces', text: 'Clean Architecture 4 capas; ADO.NET sin ORM; SQL Server 2022 en VPS' },
      { cat: 'Backend', icon: 'bi-braces', text: 'Patrón Repository + Service; multi-tenancy por empresaId en JWT' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'React 19 + Vite 7 + Bootstrap 5.3; RouteGuards RequireToken + RequireSelectedGaleria' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'AuthContext + AppContext; DashboardLayout con sidebar dinámico; axios interceptor JWT' },
      { cat: 'Infra', icon: 'bi-server', text: 'Dockerfile backend multi-stage .NET 10; Dockerfile frontend Vite → nginx:alpine con SPA fallback' },
    ],
  },
];

const TAG_COLORS = {
  'Backend':      { bg: '#e7f0ff', color: '#0d6efd' },
  'Frontend':     { bg: '#fff3cd', color: '#856404' },
  'Base de datos':{ bg: '#d1e7dd', color: '#0f5132' },
  'UX':           { bg: '#f8d7da', color: '#842029' },
  'Tests':        { bg: '#f3e8ff', color: '#6f42c1' },
  'Infra':        { bg: '#e2e3e5', color: '#495057' },
  'Seguridad':    { bg: '#fdecef', color: '#b02a37' },
};

const CAT_COLORS = {
  'Backend':      '#0d6efd',
  'Frontend':     '#fd7e14',
  'Base de datos':'#198754',
  'UX':           '#dc3545',
  'Tests':        '#6f42c1',
  'Infra':        '#6c757d',
  'Seguridad':    '#b02a37',
};

function Changelog() {
  const breadcrumbItems = [
    { label: 'Inicio', path: '/inicio' },
    { label: 'Historial de cambios', path: '/changelog' },
  ];

  const totalCambios = RELEASES.reduce((s, r) => s + r.items.length, 0);

  return (
    <div className="container-fluid" style={{ maxWidth: '900px', margin: '0 auto', paddingBottom: '3rem' }}>
      <Breadcrumb items={breadcrumbItems} />

      {/* Header */}
      <div className="mb-4 p-4 rounded-3 text-white" style={{ background: 'linear-gradient(135deg, #1e3a5f 0%, #0d6efd 100%)' }}>
        <div className="d-flex align-items-center gap-3">
          <i className="bi bi-clock-history" style={{ fontSize: '2.5rem', opacity: 0.9 }} />
          <div>
            <h2 className="fw-bold mb-1" style={{ fontSize: '1.4rem', letterSpacing: '0.02em' }}>
              Historial de Implementaciones
            </h2>
            <p className="mb-0 opacity-75" style={{ fontSize: '0.88rem' }}>
              Galería API — Registro de cambios {RELEASES[RELEASES.length - 1].fecha}–{RELEASES[0].fecha} · {totalCambios} cambios en {RELEASES.length} releases
            </p>
          </div>
          <div className="ms-auto text-end d-none d-md-block">
            <div style={{ fontSize: '0.75rem', opacity: 0.8 }}>Última actualización</div>
            <div className="fw-bold" style={{ fontSize: '0.95rem' }}>{RELEASES[0].fecha}</div>
          </div>
        </div>
      </div>

      {/* Timeline */}
      <div style={{ position: 'relative' }}>
        <div style={{
          position: 'absolute', left: '22px', top: '28px', bottom: '28px',
          width: '2px', background: '#dee2e6', zIndex: 0,
        }} />

        {RELEASES.map((release) => (
          <div key={release.id} style={{ position: 'relative', marginBottom: '2rem', paddingLeft: '60px' }}>
            {/* Círculo timeline */}
            <div style={{
              position: 'absolute', left: '0', top: '20px',
              width: '46px', height: '46px', borderRadius: '50%',
              backgroundColor: release.color, color: '#fff',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: `0 0 0 4px #fff, 0 0 0 6px ${release.color}33`,
              zIndex: 1,
            }}>
              <i className={`bi ${release.icon}`} style={{ fontSize: '1.1rem' }} />
            </div>

            {/* Card */}
            <div className="card border-0 shadow-sm">
              <div className="card-header d-flex align-items-start justify-content-between flex-wrap gap-2 py-3"
                style={{ background: `${release.color}0d`, borderBottom: `1px solid ${release.color}22` }}>
                <div>
                  <div className="d-flex align-items-center gap-2 flex-wrap mb-1">
                    <span className="fw-bold" style={{ fontSize: '1rem', color: release.color }}>{release.titulo}</span>
                    {release.tags.map((t) => (
                      <span key={t} className="badge rounded-pill" style={{
                        fontSize: '0.7rem', fontWeight: 600,
                        backgroundColor: TAG_COLORS[t]?.bg, color: TAG_COLORS[t]?.color,
                        border: `1px solid ${TAG_COLORS[t]?.color}44`,
                      }}>{t}</span>
                    ))}
                  </div>
                  <div className="text-muted" style={{ fontSize: '0.82rem' }}>{release.subtitulo}</div>
                </div>
                <span className="badge text-white rounded-pill px-3 py-2"
                  style={{ backgroundColor: release.color, fontSize: '0.75rem', whiteSpace: 'nowrap' }}>
                  <i className="bi bi-calendar3 me-1" />{release.fecha}
                </span>
              </div>

              <div className="card-body p-0">
                {release.items.map((item, idx) => (
                  <div key={idx} className="d-flex align-items-start gap-3 px-3 py-2" style={{
                    borderBottom: idx < release.items.length - 1 ? '1px solid #f0f0f0' : 'none',
                    fontSize: '0.83rem',
                  }}>
                    <span className="mt-1 flex-shrink-0" style={{
                      width: '20px', height: '20px', borderRadius: '50%', display: 'flex',
                      alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem',
                      backgroundColor: `${CAT_COLORS[item.cat]}18`, color: CAT_COLORS[item.cat],
                    }}>
                      <i className={`bi ${item.icon}`} />
                    </span>
                    <div className="flex-grow-1">
                      <span className="badge me-2 rounded-1" style={{
                        fontSize: '0.65rem', fontWeight: 700,
                        backgroundColor: `${CAT_COLORS[item.cat]}18`,
                        color: CAT_COLORS[item.cat],
                        border: `1px solid ${CAT_COLORS[item.cat]}33`,
                      }}>{item.cat}</span>
                      <span className="text-secondary">{item.text}</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="card-footer py-2 px-3 d-flex justify-content-between align-items-center"
                style={{ background: '#fafafa', fontSize: '0.75rem', color: '#9ca3af' }}>
                <span><i className="bi bi-check-circle-fill me-1 text-success" />{release.items.length} cambios en este release</span>
                <span style={{ fontFamily: 'monospace' }}>{release.id.toUpperCase()}</span>
              </div>
            </div>
          </div>
        ))}

        <div style={{
          position: 'absolute', left: '10px', bottom: '0',
          width: '24px', height: '24px', borderRadius: '50%',
          backgroundColor: '#dee2e6', border: '3px solid #fff',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1,
        }}>
          <i className="bi bi-circle-fill" style={{ fontSize: '6px', color: '#adb5bd' }} />
        </div>
      </div>

      <div className="text-center mt-4 text-muted" style={{ fontSize: '0.78rem' }}>
        <i className="bi bi-code-slash me-1" />
        Galería API · Backend ASP.NET Core .NET 10 · Frontend React 19 + Vite 7
      </div>
    </div>
  );
}

export default Changelog;
