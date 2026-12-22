import Breadcrumb from '../../components/Breadcrumb';

const RELEASES = [
  // ── Dic 2026 ─────────────────────────────────
  {
    id: 'cuadro-ingresos-egresos-dic',
    fecha: '10 Dic 2026',
    titulo: 'Movimiento de Caja: ingresos y egresos lado a lado, cada uno con su rango',
    subtitulo: 'El cuadre del sistema anterior (saldo_x) no tenía equivalente',
    tags: ['Frontend', 'Reportes'],
    color: '#0f766e',
    icon: 'bi-layout-split',
    items: [
      { cat: 'Reportes', icon: 'bi-layout-split', text: '«Cuadro de ingresos y egresos, lado a lado» al pie de Movimiento de Caja: cada lado con su propio rango de fechas y su caja, totales por concepto en soles y dólares, sin anulados, y Excel de dos hojas.' },
    ],
  },
  {
    id: 'brechas-menores-dic',
    fecha: '10 Dic 2026',
    titulo: 'Lo vencido al cobrar, subtotales en Detalle de Ingresos y otras brechas de FoxPro cerradas',
    subtitulo: 'Detalles que el sistema anterior tenía y la web todavía no',
    tags: ['Frontend', 'Backend', 'Cobranzas', 'Reportes'],
    color: '#475569',
    icon: 'bi-check2-all',
    items: [
      { cat: 'Cobranzas', icon: 'bi-exclamation-octagon', text: 'Cobranza: la lista de cuotas dice cuánto está vencido y marca cada cuota «Vencida» (CO-9).' },
      { cat: 'Reportes', icon: 'bi-list-columns', text: 'Detalle de Ingresos: con «Mostrar Usuario», la X del Control de Cobranza; la columna Neg si hay adelantos; y subtotales por tienda o por cajero (DI-4, DI-5).' },
      { cat: 'Cobranzas', icon: 'bi-person-check', text: 'Control de Cobranza: el cajero se elige de una lista con todos los que cobraron en el último año (CU-1).' },
      { cat: 'Mantenimiento', icon: 'bi-diagram-3', text: 'Plan de Cuentas agrupado por grupo, en pantalla y al imprimir (C1). La constante LUZ tiene que ser un número mayor que cero y no se borra (T1).' },
      { cat: 'Comprobantes', icon: 'bi-person-vcard', text: 'Gastos: el DNI o RUC del proveedor solo lleva dígitos, de 8 a 11 (GA-2). Anular por número ya no puede tomar un gasto que tenga ese número (AN-1).' },
    ],
  },
  {
    id: 'constancia-anulacion-dic',
    fecha: '10 Dic 2026',
    titulo: 'Constancia de anulación de un cobro, para imprimir o bajar en PDF',
    subtitulo: 'Al anular un recibo solo salía un aviso: no quedaba ningún documento para firmar',
    tags: ['Frontend', 'Cobranzas'],
    color: '#b91c1c',
    icon: 'bi-file-earmark-text',
    items: [
      { cat: 'Cobranzas', icon: 'bi-file-earmark-text', text: 'Anulación de Recibos: al anular un cobro, botón «Constancia de anulación» con el recibo, contrato, inquilino, importe, meses que pagaba, cuándo se cobró; quién, cuándo y por qué se anuló; qué deuda volvió a quedar pendiente, y firmas de la administración y del inquilino.' },
      { cat: 'Cobranzas', icon: 'bi-arrow-repeat', text: 'Se vuelve a sacar desde cada recibo anulado en Anulación de Recibos y desde «Ver anulados» de la Cobranza del contrato.' },
    ],
  },
  {
    id: 'clientes-excel-historial-dic',
    fecha: '10 Dic 2026',
    titulo: 'Inquilinos y Contratos se bajan en Excel, y cada inquilino lleva a su Historial',
    subtitulo: 'Hasta ahora esas listas no tenían Excel',
    tags: ['Frontend', 'Clientes'],
    color: '#15803d',
    icon: 'bi-people',
    items: [
      { cat: 'Clientes', icon: 'bi-file-earmark-excel', text: 'Inquilinos: «Excel» con los que se ven (nombre, RUC, DNI, representante, teléfonos, correo, dirección, situación).' },
      { cat: 'Clientes', icon: 'bi-file-earmark-excel', text: 'Contratos: «Excel» con todos los contratos del filtro, de todas las páginas (tienda, Reg., inquilino, metraje, pago, meses, fechas, situación).' },
      { cat: 'Clientes', icon: 'bi-clock-history', text: 'El nombre del inquilino abre su ficha en el Historial.' },
    ],
  },
  {
    id: 'cobranza-sobre-ratios-dic',
    fecha: '10 Dic 2026',
    titulo: 'Cobranza vuelve a tener el sobre, el gráfico de pagos, los ratios y el consolidado',
    subtitulo: 'Estaban en la pantalla de Cobranzas anterior, que ya no se abría',
    tags: ['Frontend', 'Cobranzas'],
    color: '#b91c1c',
    icon: 'bi-envelope-paper',
    items: [
      { cat: 'Cobranzas', icon: 'bi-envelope-paper', text: 'Panel «Sobre, gráfico, ratios y consolidado» al pie de Cobranza: el SOBRE del contrato (con o sin anulados), el GRÁFICO de pagos y R1, R2 y R3 «para estar al día».' },
      { cat: 'Cobranzas', icon: 'bi-table', text: 'Reportes de Ratios (con saldo o todos), Saldos con R3 y Consolidado, con «Ver» y Excel, como en FoxPro.' },
    ],
  },
  {
    id: 'ver-padron-mejoras-dic',
    fecha: '10 Dic 2026',
    titulo: 'Ver Padrón imprime todo lo filtrado, arranca sin las inactivas y muestra la Referencia',
    subtitulo: 'Como el padrón de FoxPro: la impresión solo traía la página visible y el DNI no aceptaba carné de extranjería',
    tags: ['Frontend', 'Padrón'],
    color: '#0f766e',
    icon: 'bi-card-list',
    items: [
      { cat: 'Padrón', icon: 'bi-printer', text: '«Imprimir» saca todo lo filtrado y ordenado (todas las páginas), en horizontal y con metraje, celular y fax.' },
      { cat: 'Padrón', icon: 'bi-eye-slash', text: 'La lista arranca sin las tiendas inactivas; la casilla «Inactivas» las muestra.' },
      { cat: 'Padrón', icon: 'bi-chat-left-text', text: 'La Referencia de cada registro se ve debajo del inquilino al recorrer la grilla.' },
      { cat: 'Padrón', icon: 'bi-person-vcard', text: 'Agregar y modificar tienda: el DNI admite de 8 a 12 dígitos (carné de extranjería); antes el campo cortaba en 8.' },
    ],
  },
  {
    id: 'acumulados-rango-comparar-dic',
    fecha: '10 Dic 2026',
    titulo: 'Los acumulados aceptan un rango de fechas libre y los reportes comparan años',
    subtitulo: 'Hasta ahora solo se podía ver un año entero, sin compararlo con otro',
    tags: ['Frontend', 'Backend', 'Reportes'],
    color: '#7c3aed',
    icon: 'bi-calendar-range',
    items: [
      { cat: 'Reportes', icon: 'bi-calendar-range', text: 'Acumulado de Ingresos y de Egresos → «Otras vistas» → «Rango de fechas»: una quincena, varios meses o de un año a otro (hasta 5 años), mes por mes y por caja, con Excel.' },
      { cat: 'Reportes', icon: 'bi-arrow-left-right', text: 'Acumulados, Ventas y Ganancias → «Comparar con otro año»: el año elegido contra otro, mes a mes, con la diferencia y el porcentaje (en Ganancias, ingresos menos egresos). Soles y dólares por separado.' },
      { cat: 'Backend', icon: 'bi-plug', text: 'acumulado-ingresos, acumulado-egresos y sus conceptos aceptan desde y hasta.' },
    ],
  },
  {
    id: 'anulaciones-por-mes-dic',
    fecha: '10 Dic 2026',
    titulo: 'Las anulaciones se ven mes a mes',
    subtitulo: 'Hasta ahora no había un cuadro del año con lo anulado por mes',
    tags: ['Frontend', 'Reportes'],
    color: '#b91c1c',
    icon: 'bi-calendar-month',
    items: [
      { cat: 'Reportes', icon: 'bi-x-circle', text: 'Recibos Anulados: botón «Este año» y, cuando lo traído abarca varios meses, el cuadro «Anulaciones por mes» (cobros y egresos anulados, soles y dólares).' },
      { cat: 'Reportes', icon: 'bi-arrow-left-right', text: 'Cobros y Anulaciones: período «Este año» y vista «Por mes» (cobrado, vigente, anulado y % anulado de cada mes), también en el Excel.' },
    ],
  },
  {
    id: 'reportes-imprimir-dic',
    fecha: '10 Dic 2026',
    titulo: 'Movimiento de Caja, Detalle de Ingresos, Deudores y Recibos Anulados se imprimen',
    subtitulo: 'Hasta ahora estos reportes solo se bajaban en Excel',
    tags: ['Frontend', 'Reportes'],
    color: '#1d4ed8',
    icon: 'bi-printer',
    items: [
      { cat: 'Reportes', icon: 'bi-printer', text: 'Botón «Imprimir» junto a Excel: la hoja con las mismas filas que se ven (con los filtros), con la galería, el usuario, la fecha y la hora; se imprime o se baja en PDF. Movimiento de Caja lleva el saldo anterior; Detalle de Ingresos, sus totales; Deudores, el total de la deuda.' },
      { cat: 'Reportes', icon: 'bi-info-circle', text: 'Deudores y Deudas de Mantenimiento explican la regla de vencido vigente: cada cuota cuenta desde su fecha de vencimiento.' },
    ],
  },
  {
    id: 'reporte-deuda-cobranza-dic',
    fecha: '10 Dic 2026',
    titulo: 'Nuevo reporte «Deuda y Cobranza por Mes»: lo generado contra lo cobrado, por concepto',
    subtitulo: 'No había forma de ver cuánto de lo que se cobra cada mes se llega a cobrar, ni el mantenimiento separado en energía, agua o arbitrios',
    tags: ['Frontend', 'Backend', 'Reportes'],
    color: '#0e7490',
    icon: 'bi-calendar3',
    items: [
      { cat: 'Reportes', icon: 'bi-table', text: 'Reportes → Deuda y Cobranza por Mes: por año, mes a mes y por concepto (alquiler, mantenimiento, seguridad, energía, agua…), lo generado, el descuento, lo cobrado de eso y el saldo. Soles y dólares por separado.' },
      { cat: 'Reportes', icon: 'bi-cash-stack', text: '«Entró a caja» muestra lo cobrado en ese mes por cada concepto, sea de la cuota que sea: es el desglose del mantenimiento que ningún reporte tenía.' },
      { cat: 'Reportes', icon: 'bi-shop', text: 'Con una tienda, además, cada cuota del año con sus recibos y la fecha en que se canceló (como el rdeuda de FoxPro). Excel con tres hojas.' },
      { cat: 'Accesos', icon: 'bi-shield-check', text: 'Lo ven los roles que ya veían Acumulado de Ingresos; se puede cambiar en Accesos.' },
    ],
  },
  {
    id: 'estado-cuenta-suelto-lote-dic',
    fecha: '10 Dic 2026',
    titulo: 'Cta. Cte. imprime el estado de cuenta, de un contrato o en lote, sin emitir memorándum',
    subtitulo: 'Hasta ahora el estado de cuenta en el formato de FoxPro solo salía dentro del memorándum, y Cta. Cte. mezclaba todos los contratos de la tienda',
    tags: ['Frontend', 'Backend', 'Cobranzas'],
    color: '#1d4ed8',
    icon: 'bi-journal-text',
    items: [
      { cat: 'Cobranzas', icon: 'bi-list-ol', text: 'Cta. Cte.: el Reg ahora se elige. Si la tienda tuvo varios contratos, se ve uno solo o «Todos».' },
      { cat: 'Cobranzas', icon: 'bi-printer', text: '«Imprimir» (junto a Excel): el estado de cuenta en el formato del sistema anterior (ctas.frx), con nombre, DNI o RUC, Rep. Legal, TOTAL DEUDA, TOTAL PAGOS, SALDO TOTAL y CANCELADO; se imprime o se baja en PDF.' },
      { cat: 'Cobranzas', icon: 'bi-stack', text: '«Estados de cuenta en lote»: uno por contrato vigente, de alquiler o de mantenimiento, de un piso o de todos, y si se quiere solo los que deben (hasta 400 a la vez). No gasta número de memorándum.' },
      { cat: 'Backend', icon: 'bi-plug', text: 'GET /api/cobranzas/estados-cuenta (módulo de Cobranzas): arma los estados de cuenta con la misma regla que el memorándum.' },
    ],
  },
  {
    id: 'historial-excel-dic',
    fecha: '10 Dic 2026',
    titulo: 'El Historial de una persona o de una tienda se baja en Excel',
    subtitulo: 'Hasta ahora solo se podía imprimir o bajar en PDF',
    tags: ['Frontend', 'Historial'],
    color: '#15803d',
    icon: 'bi-file-earmark-excel',
    items: [
      { cat: 'Historial', icon: 'bi-file-earmark-excel', text: 'Botón «Excel» en la ficha: un libro con una hoja por pestaña (Contratos, Cobros, Cuotas, Descuentos, Memorándums y Por año), con todo lo que hay y sin filtros. Los cobros anulados van con quién, cuándo y por qué.' },
    ],
  },
  {
    id: 'recibo-nota-cancelado-detalle-dic',
    fecha: '10 Dic 2026',
    titulo: 'El recibo de cobro dice qué pagó cuota por cuota, lleva su nota y la leyenda CANCELADO',
    subtitulo: 'Como el recibo de FoxPro: la nota se perdía y no se sabía si el cobro dejaba al día al inquilino',
    tags: ['Frontend', 'Backend', 'Cobranzas'],
    color: '#15803d',
    icon: 'bi-receipt',
    items: [
      { cat: 'Cobranzas', icon: 'bi-list-ol', text: 'En las dos copias del recibo (control interno y cliente) sale cada cuota que pagó: mes, concepto e importe.' },
      { cat: 'Cobranzas', icon: 'bi-sticky', text: '«Nota del recibo» (antes «Nota interna») se guarda con el cobro y se imprime en el recibo; también al reimprimirlo.' },
      { cat: 'Cobranzas', icon: 'bi-check2-circle', text: 'Si el cobro deja sin deuda el alquiler o el mantenimiento del contrato, el recibo dice CANCELADO, como en FoxPro. Los recibos de antes del 10/12/2026 no lo muestran porque no se guardaba ese dato.' },
      { cat: 'Cobranzas', icon: 'bi-eye-slash', text: '«Lectura Hasta» ya no sale vacía con «/ /»: aparece solo cuando hay lectura.' },
      { cat: 'Backend', icon: 'bi-database', text: 'Migración 048 (se aplica sola al arrancar): la nota y lo que queda debiendo el contrato después de cada cobro.' },
    ],
  },
  {
    id: 'vencido-una-sola-regla-dic',
    fecha: '10 Dic 2026',
    titulo: 'Una cuota está vencida cuando pasa su fecha de vencimiento, en todo el sistema',
    subtitulo: 'Deudores tomaba el alquiler vencido recién al terminar el mes y la Situación Actual al empezarlo',
    tags: ['Backend', 'Reportes'],
    color: '#b45309',
    icon: 'bi-calendar-x',
    items: [
      { cat: 'Reportes', icon: 'bi-people', text: 'Deudores, Deudas de Mantenimiento, el Historial y el inicio cuentan como vencida la cuota cuya fecha de vencimiento ya pasó, igual que la Situación Actual y el memorándum. Antes, en Deudores la cuota de alquiler del mes recién vencía cuando el mes terminaba: el mismo inquilino podía salir moroso en una pantalla y al día en otra.' },
      { cat: 'Reportes', icon: 'bi-graph-up', text: 'Por eso, a partir de ahora Deudores muestra más deuda vencida que antes: incluye la cuota del mes en curso apenas pasa su vencimiento.' },
    ],
  },
  {
    id: 'cobro-igual-a-lo-repartido-dic',
    fecha: '10 Dic 2026',
    titulo: 'Con cuotas marcadas, el cobro tiene que ser igual a lo que se reparte entre ellas',
    subtitulo: 'Antes se podía grabar un recibo por más de lo repartido y el resto no rebajaba ninguna cuota',
    tags: ['Frontend', 'Backend', 'Cobranzas'],
    color: '#b91c1c',
    icon: 'bi-cash-coin',
    items: [
      { cat: 'Cobranzas', icon: 'bi-check2-square', text: 'Si marcas cuotas, el monto cobrado tiene que ser igual a la suma de lo que va a cada cuota. Si es más, no se graba y el sistema dice cuánto se cobra y cuánto se reparte. Antes preguntaba «¿Grabar así?» y el resto quedaba en el recibo sin rebajar ninguna cuota, aunque el aviso decía que amortizaba la deuda más antigua.' },
      { cat: 'Cobranzas', icon: 'bi-arrow-down-up', text: 'Sin cuotas marcadas todo sigue igual: el monto se reparte solo, de la cuota más antigua a la más nueva.' },
      { cat: 'Backend', icon: 'bi-shield-check', text: 'La API aplica la misma regla, aunque el pedido llegue sin pasar por la pantalla.' },
    ],
  },
  // ── Nov 2026 ───────────────────────────────────────────────────────────────
  {
    id: 'sesion-12h-cierre-20h-nov',
    fecha: '16 Nov 2026',
    titulo: 'Las sesiones duran hasta 12 horas y todas se cierran a las 8 p. m.',
    subtitulo: 'Ya no se cierran por dejar el sistema quieto 30 minutos',
    tags: ['Frontend', 'Backend', 'Seguridad'],
    color: '#0f766e',
    icon: 'bi-clock-history',
    items: [
      { cat: 'Seguridad', icon: 'bi-clock', text: 'Cada sesión dura hasta 12 horas desde el ingreso y vence a las 8 p. m. de Lima, lo que llegue antes, para todos los roles. Quien entra después de las 8 p. m. puede trabajar hasta 12 horas (su corte es el del día siguiente)' },
      { cat: 'Frontend', icon: 'bi-box-arrow-left', text: 'Sin cierre por inactividad ni aviso de «Seguir trabajando». A la hora de cierre la pantalla vuelve sola al ingreso y dice el motivo' },
      { cat: 'Backend', icon: 'bi-gear', text: 'Configurable: Sesion:InactividadMinutos (0 = sin cierre por inactividad) y Sesion:HoraDeCierre (hora de Lima, vacía = sin corte)' },
    ],
  },
  {
    id: 'galerias-orden-nov',
    fecha: '12 Nov 2026',
    titulo: 'Las galerías salen en el orden que fija el SuperAdmin',
    subtitulo: 'Hasta ahora salían por nombre, sin forma de cambiarlo',
    tags: ['Frontend', 'Backend', 'Accesos'],
    color: '#1d4ed8',
    icon: 'bi-sort-numeric-down',
    items: [
      { cat: 'Accesos', icon: 'bi-arrows-move', text: 'Accesos → Galerías → «Orden de las galerías» (solo SuperAdmin): se arrastran las filas (con el ratón o con el dedo desde el asa) o se mueven con las flechas, y se guarda con «Guardar orden». Ese orden es el de la pantalla de elegir galería y el de las listas de Accesos, para todos los usuarios' },
      { cat: 'Backend', icon: 'bi-shield-check', text: 'Solo el SuperAdmin puede guardar el orden (los demás reciben 403); tiene que traer cada galería activa una sola vez. El cambio queda en la Auditoría con el orden de antes y el nuevo. Al principio el orden es el de siempre (por nombre) y una galería nueva va al final' },
    ],
  },
  {
    id: 'galerias-foto-datos-nov',
    fecha: '11 Nov 2026',
    titulo: 'El SuperAdmin cambia la foto, la dirección y el teléfono de cada galería',
    subtitulo: 'Hasta ahora esos datos solo se podían cambiar en la base de datos, sin dejar registro',
    tags: ['Frontend', 'Backend', 'Accesos'],
    color: '#1d4ed8',
    icon: 'bi-buildings',
    items: [
      { cat: 'Accesos', icon: 'bi-buildings', text: 'Accesos → Galerías (solo SuperAdmin): cada galería con su foto, su nombre, razón social y RUC (que no se cambian aquí), y su dirección y teléfono de contacto para corregir. La dirección también es la del arrendador en los contratos que se impriman desde ese momento' },
      { cat: 'Frontend', icon: 'bi-image', text: 'Foto de la galería: se elige una foto JPG, PNG o WEBP, se ve antes de guardarla y se sube achicada (1600 px como mucho, sin los datos de ubicación del celular). «Quitar foto» vuelve a la genérica. La pantalla de elegir galería ya muestra la foto de cada una' },
      { cat: 'Backend', icon: 'bi-shield-check', text: 'Solo el SuperAdmin puede cambiar estos datos (los demás reciben 403) y la API no acepta otros campos. La foto se acepta por su contenido (no por el nombre), hasta 2 MB, queda en la carpeta de archivos del servidor y solo la ve quien puede entrar a esa galería. Cada cambio queda en la Auditoría con lo que había antes; la foto anterior no se borra' },
    ],
  },
  {
    id: 'pdf-tablet-plantilla-nov',
    fecha: '05 Nov 2026',
    titulo: 'PDF iguales en cualquier pantalla, sistema usable en tablet y una plantilla de contrato más fácil de editar',
    subtitulo: 'El «Descargar PDF» de las vistas previas salía roto según el tamaño de la ventana, en la tablet acostada todo se corría de costado y en la plantilla un marcador mal escrito salía impreso en el contrato',
    tags: ['Frontend', 'Backend', 'Contratos'],
    color: '#0f766e',
    icon: 'bi-file-earmark-pdf',
    items: [
      { cat: 'Frontend', icon: 'bi-file-earmark-pdf', text: 'Vista previa de impresión (Ver Padrón, Cta. Cte., Energía, Deuda de Servicio, Plan de Cuentas): el PDF se arma con el ancho de una hoja A4, igual desde un monitor grande, una ventana chica, una tablet o un celular. Antes dependía de la pantalla: en una ventana de 800 px salían decenas de hojas con un trozo del título y en el celular faltaban columnas' },
      { cat: 'Frontend', icon: 'bi-tablet-landscape', text: 'Tablet acostada y pantallas de hasta 1199 px: el menú lateral se oculta y se abre con ☰, como en el celular. Antes quedaba fijo, la barra de arriba no entraba y todas las pantallas se corrían de costado' },
      { cat: 'Frontend', icon: 'bi-hand-index', text: 'En pantallas táctiles: botones de al menos 36 px, campos con letra de 16 px (el iPhone ya no agranda la pantalla al tocarlos) y las explicaciones que salían al pasar el mouse ahora salen al tocar (o al mantener presionado un botón)' },
      { cat: 'Frontend', icon: 'bi-layout-sidebar-inset-reverse', text: 'En las tablas que no entran a lo ancho (Contratos, Inquilinos, Tiendas, Clientes, Pisos, Usuarios y otras) la columna de acciones queda fija a la derecha mientras se desliza la tabla' },
      { cat: 'Contratos', icon: 'bi-123', text: 'El contrato y la adenda (PDF y Word) llevan en cada hoja espacio para las iniciales de las dos partes y «Página N de M». La última cláusula y las firmas van siempre juntas: las firmas ya no quedan solas en una hoja aparte. Un plazo de 1 mes dice «01 (UN) MES» y setiembre se escribe como en el resto del sistema' },
      { cat: 'Contratos', icon: 'bi-person-gear', text: 'La Plantilla de Contrato la ven y la cambian también los administradores de la galería (antes, solo el SuperAdmin), con el botón «Plantilla del contrato» en Contratos. Cada versión guarda quién la guardó y su rol, la hora, la IP con que llegó al servidor, el navegador y el equipo (el nombre se pide una vez en cada equipo: el navegador no deja leer el de la máquina)' },
      { cat: 'Backend', icon: 'bi-database', text: 'Migración 042 (se aplica sola al arrancar): columnas de autoría en las versiones de la plantilla; las de antes quedan sin esos datos' },
      { cat: 'Contratos', icon: 'bi-braces', text: 'Plantilla de Contrato: los marcadores se insertan con un clic donde está el cursor y muestran su ejemplo a la vista; uno mal escrito pone la cláusula en rojo y ofrece el correcto, y el sistema no deja guardarlo. Vista previa en PDF con datos de ejemplo sin guardar; agregar, quitar y ordenar cláusulas con numeración automática; borrador en el equipo y aviso al salir con cambios sin guardar; botón de Ayuda' },
    ],
  },
  {
    id: 'reimprimir-egreso-anulado-nov',
    fecha: '04 Nov 2026',
    titulo: 'Los egresos de caja se reimprimen desde Anulación de Recibos y el anulado lleva su marca',
    subtitulo: 'Desde Anulación de Recibos la impresora de un egreso decía «no encontrado», y un egreso anulado se imprimía igual que uno vigente',
    tags: ['Frontend'],
    color: '#b91c1c',
    icon: 'bi-printer',
    items: [
      { cat: 'Frontend', icon: 'bi-printer', text: 'En Anulación de Recibos, con el grupo «Egreso Caja» (o buscando el número de un egreso), la impresora abre el recibo de egreso. Antes lo buscaba entre los recibos de cobro y no lo encontraba' },
      { cat: 'Frontend', icon: 'bi-x-octagon', text: 'El recibo de un egreso anulado sale con «ANULADO EL dd/mm/aaaa» y un sello ANULADO, y el que se vuelve a imprimir (abierto por su número o desde Anulación) sale como «REIMPRESIÓN», igual que el recibo de cobro: una copia o un egreso sin efecto ya no pasan por el original. El recién grabado sale sin marcas' },
      { cat: 'Frontend', icon: 'bi-building', text: 'La cabecera del recibo de egreso lleva el nombre de la galería elegida; antes decía siempre «GALERIA EXPORTADORES»' },
    ],
  },
  {
    id: 'reportes-se-leen-mejor-nov',
    fecha: '04 Nov 2026',
    titulo: 'Los reportes se leen mejor: orden, fechas, colores y PDF completo',
    subtitulo: 'Repaso de cómo se ven los reportes e impuestos en pantalla, en Excel y en el PDF de la vista previa de impresión',
    tags: ['Frontend', 'UX'],
    color: '#1d4ed8',
    icon: 'bi-layout-text-sidebar',
    items: [
      { cat: 'Frontend', icon: 'bi-file-earmark-pdf', text: 'Vista previa de impresión (Ver Padrón, Cta. Cte., Energía, Deuda de Servicio, Plan de Cuentas): «Descargar PDF» trae la tabla entera (antes solo las filas que cabían en la caja de la pantalla), no parte ninguna fila entre dos hojas y numera cada hoja («Pág. 2 de 7»). Al imprimir, cada hoja lleva su número en lugar del «Pag. : 1» fijo' },
      { cat: 'UX', icon: 'bi-table', text: 'Movimiento de Caja: al bajar por la tabla, el encabezado de dos filas (Soles / Dólares) queda fijo y entero; antes una fila tapaba a la otra y se veía pasar el movimiento de abajo. En laptops (1366 px) la tabla entra sin desplazarse a los costados' },
      { cat: 'UX', icon: 'bi-palette', text: 'Lista de Deudores y Reporte por Concepto: los importes en dólares salen en ámbar oscuro; el amarillo de antes casi no se leía sobre blanco' },
      { cat: 'UX', icon: 'bi-calendar3', text: 'Fechas de Vencimiento, Egreso de Caja e Impuestos muestran las fechas como dd/mm/aaaa (antes «4/9/2026») y Vencimientos dice «Vencido hace 31 días» / «Faltan 36 días» en todas las filas' },
      { cat: 'UX', icon: 'bi-sort-numeric-down', text: 'Reporte de Ocupación: los pisos van en orden (Piso 2 antes que Piso 10). Detalle de Ingresos: dentro de un mismo día los recibos van en el orden en que se cobraron y el encabezado «Monto» queda sobre sus cifras' },
      { cat: 'UX', icon: 'bi-graph-up', text: 'Reporte de Ganancias: encabezados legibles, columna de resultado en dólares y un total debajo de cada columna. Acumulado de Ingresos y de Egresos: la tabla va en su tarjeta y las columnas dicen US$' },
      { cat: 'Frontend', icon: 'bi-file-earmark-excel', text: 'Excel de los reportes: la tienda, el recibo y el registro salen como texto («003» ya no se convierte en 3) y las fechas como dd/mm/aaaa' },
    ],
  },
  {
    id: 'historial-imprimir-pdf-nov',
    fecha: '04 Nov 2026',
    titulo: 'Historial: imprimir o bajar en PDF todo lo de una persona o una tienda',
    subtitulo: 'Contratos, recibos cobrados y anulados (cada uno con su contrato) y la deuda de hoy, con un rango de fechas',
    tags: ['Frontend', 'UX'],
    color: '#0e7490',
    icon: 'bi-printer',
    items: [
      { cat: 'Frontend', icon: 'bi-printer', text: 'Historial: el botón «Imprimir / PDF» de la ficha de una persona o de una tienda arma la hoja A4 con sus contratos, los recibos cobrados de todo tipo (alquiler, mantenimiento, energía…) y los anulados con quién, cuándo y por qué, cada recibo debajo del contrato al que pertenece (Reg, tienda, piso y fechas), con subtotales, y la deuda pendiente de hoy. Se imprime o se descarga en PDF desde el visor' },
      { cat: 'UX', icon: 'bi-calendar-range', text: 'Se elige el rango de fechas (Todo, Este año, el año anterior, Este mes, Últimos 12 meses o desde/hasta) y qué secciones lleva. Los cobros van por la fecha del recibo y los anulados por la fecha en que se anularon' },
      { cat: 'UX', icon: 'bi-file-earmark-text', text: 'Memorándum: los códigos de tienda largos (TDA-320, MU-0116) salían cortados en la columna «Tda.» y en el recuadro «TIENDA:»; ahora la letra se ajusta para que entren' },
      { cat: 'UX', icon: 'bi-receipt', text: 'Recibo de cobro: al imprimirlo, si el control interno y la copia del cliente con su historial no entran en una hoja A4, se reducen por igual (como ya hacía el PDF) en vez de partir la copia del cliente entre dos hojas' },
    ],
  },
  {
    id: 'contrato-firmado-versiones-nov',
    fecha: '05 Nov 2026',
    titulo: 'Contratos: se sube el contrato firmado y cada contrato guarda su versión de la plantilla',
    subtitulo: 'El escaneo del contrato firmado a mano queda en el sistema, y cambiar la plantilla ya no cambia el texto de los contratos que ya se registraron',
    tags: ['Contratos', 'Backend', 'Frontend'],
    color: '#1d4ed8',
    icon: 'bi-pen',
    items: [
      { cat: 'Contratos', icon: 'bi-upload', text: 'Contratos de Tienda: el botón de documentos de cada fila abre «Documentos del contrato», que además de bajarlo en Word o PDF permite subir el contrato firmado a mano y escaneado (PDF o fotos JPG, PNG o WEBP, hasta 20 MB cada uno) y las adendas firmadas; se ven ahí mismo o se bajan. Queda quién subió cada archivo y cuándo' },
      { cat: 'Contratos', icon: 'bi-check2-square', text: 'La lista de contratos tiene la columna «Firmado» (Firmado / Falta), que también abre los documentos' },
      { cat: 'Seguridad', icon: 'bi-shield-check', text: 'Quitar un archivo firmado lo hace la administración y pide el motivo; el archivo no se borra: queda en «Quitados» con quién, cuándo y por qué. Se aceptan solo PDF y fotos, reconocidos por su contenido (no por el nombre)' },
      { cat: 'Contratos', icon: 'bi-bookmark-check', text: 'Plantilla de Contrato con versiones: cada guardado con cambios crea una versión nueva y la pantalla lista todas, con su fecha, quién la guardó, cuántos contratos la usan y su texto. Cada contrato se imprime con la versión que regía cuando se registró (alta o renovación); antes, al cambiar la plantilla, los contratos viejos salían con el texto nuevo' },
      { cat: 'Backend', icon: 'bi-database', text: 'Migración 041 (se aplica sola al arrancar): versiones de la plantilla, la versión de cada contrato y los archivos firmados. La plantilla guardada de cada galería pasa a ser su versión 1' },
    ],
  },
  // ── Oct 2026 ───────────────────────────────────────────────────────────────
  {
    id: 'sin-traduccion-automatica-oct',
    fecha: '16 Oct 2026',
    titulo: 'La pantalla ya no se queda en blanco si el navegador traduce la página',
    subtitulo: 'El sistema se declaraba en inglés y algunos navegadores lo traducían: «SOLES» salía como «SUELAS» y, al guardar un inquilino o una tienda, la pantalla quedaba en blanco',
    tags: ['Frontend', 'Ayuda'],
    color: '#0369a1',
    icon: 'bi-translate',
    items: [
      { cat: 'Frontend', icon: 'bi-translate', text: 'La página se declara en español y pide al navegador que no la traduzca. Antes decía «inglés»: Chrome y Edge, con la traducción automática activa, cambiaban los textos («SOLES» → «SUELAS») y movían los elementos por debajo del sistema, que se rompía y dejaba la pantalla en blanco al registrar un inquilino o una tienda. Solo le pasaba a quien tenía activada la traducción' },
      { cat: 'Ayuda', icon: 'bi-journal-text', text: 'La ayuda de «Ingreso, bloqueo y cierre de sesión» explica qué hacer si la pantalla queda en blanco o aparecen palabras cambiadas: desactivar la traducción del navegador y recargar con Ctrl + F5' },
    ],
  },
  {
    id: 'gastos-mantenimiento-ver-recibo-oct',
    fecha: '16 Oct 2026',
    titulo: 'Gastos de Mantenimiento: el número de recibo abre el recibo de la tienda',
    subtitulo: 'Un clic en «Recibo …» de la columna Deuda muestra el aviso de mantenimiento de esa tienda y ese mes, para verlo, imprimirlo o bajarlo en PDF',
    tags: ['Mantenimiento', 'Frontend'],
    color: '#a16207',
    icon: 'bi-receipt',
    items: [
      { cat: 'UX', icon: 'bi-receipt', text: 'Gastos de Mantenimiento: en la columna «Deuda», el número de recibo de una tienda que ya tiene la deuda del mes es un enlace; abre el recibo de esa tienda (el mismo aviso de mantenimiento de «Recibos de Mantenimiento», con todos sus conceptos) en el visor, para verlo, imprimirlo o bajarlo en PDF. Quien no tiene el módulo Recibos de Mantenimiento (Contabilidad) ve el número sin enlace' },
      { cat: 'Ayuda', icon: 'bi-journal-text', text: 'La ayuda de la pantalla explica por qué todas las tiendas dicen «Sin monto» y «Generar Deuda» está apagado (falta el monto), y que la energía eléctrica se genera normalmente en Deuda de Energía' },
    ],
  },
  {
    id: 'ayuda-anulaciones-oct',
    fecha: '16 Oct 2026',
    titulo: 'El Centro de Ayuda explica con fotos cómo anular un cobro y volver a cobrar',
    subtitulo: 'Fotos y pasos nuevos de las anulaciones, un flujo «Corregir un Cobro Mal Hecho» y los flujos de cobranza, cierre y contratos al día',
    tags: ['Ayuda', 'Frontend'],
    color: '#0d9488',
    icon: 'bi-images',
    items: [
      { cat: 'Ayuda', icon: 'bi-x-circle', text: 'Anulación de Recibos: 5 pasos con foto (buscar, elegir el recibo, «Qué pasará al anular», motivo y confirmación, y cómo queda). Las fotos anteriores de los pasos 2 y 3 mostraban un aviso de error y se rehicieron' },
      { cat: 'Ayuda', icon: 'bi-slash-circle', text: 'Cobranza del contrato: fotos del botón «Ver anulados» y del cuadro con los recibos anulados del contrato, quién los anuló y por qué' },
      { cat: 'Ayuda', icon: 'bi-arrow-left-right', text: 'Reportes: guía nueva con 6 fotos de «Cobros y Anulaciones» y fotos de «Recibos Anulados» con las columnas nuevas (quién anuló, a qué hora, por qué y qué meses pagaba)' },
      { cat: 'Ayuda', icon: 'bi-clock-history', text: 'Historial: foto de la pestaña Cobros, donde cada recibo anulado dice quién lo anuló y por qué' },
      { cat: 'Ayuda', icon: 'bi-diagram-3', text: 'Flujos de trabajo: nuevo «Corregir un Cobro Mal Hecho» (anular el recibo, cobrar de nuevo y comprobar lo anulado); Cobranza Mensual, Cierre Mensual y Anular un Contrato ahora nombran las anulaciones' },
      { cat: 'Ayuda', icon: 'bi-image', text: 'Las fotos salen de una copia con nombres y documentos inventados, como las anteriores' },
      { cat: 'UX', icon: 'bi-x-square', text: 'Recibos Anulados: el número del recibo ya no se parte en dos líneas («CO-» y «00082») cuando la tabla se estrecha' },
    ],
  },
  {
    id: 'anulacion-pagos-oct',
    fecha: '16 Oct 2026',
    titulo: 'Anulaciones de pagos: «Ver anulados», quién, cuándo y por qué, y dos reportes nuevos',
    subtitulo: 'Cada contrato muestra los recibos que se le anularon, toda anulación queda registrada con su motivo y se puede cruzar lo anulado con lo cobrado',
    tags: ['Cobranza', 'Reportes', 'Frontend', 'Backend'],
    color: '#b91c1c',
    icon: 'bi-x-circle',
    items: [
      { cat: 'Cobranza', icon: 'bi-slash-circle', text: 'Cobranza del contrato: botón «Ver anulados», solo si el contrato tuvo recibos anulados (de alquiler o de mantenimiento). Muestra el importe, los meses que pagaba, quién lo anuló, cuándo y por qué, y permite reimprimirlo' },
      { cat: 'Cobranza', icon: 'bi-journal-check', text: 'Anulación de Recibos: antes de anular dice qué pasará (cuántas cuotas vuelven a quedar pendientes, cuáles conservan pagos de otros recibos, cómo cambia la caja de hoy y si el recibo es de otro día) y pide el motivo, que queda registrado con el nombre de quien anula y la hora de Lima; vale igual para los egresos de caja' },
      { cat: 'Backend', icon: 'bi-database-check', text: 'Cada anulación deja un registro (recibo, contrato, importe, cuotas reabiertas, pagos anulados, quién, cuándo y por qué). Los anulados de antes del registro siguen apareciendo, sin esos datos' },
      { cat: 'Cobranza', icon: 'bi-check2-circle', text: 'Corrección: al anular el recibo que había cancelado un contrato, la marca «CANCELADO» del padrón volvía a quedar puesta aunque la deuda ya estuviera pendiente; ahora vuelve a «PENDIENTE»' },
      { cat: 'Clientes', icon: 'bi-clock-history', text: 'Historial: en la lista de cobros de una tienda o de una persona, cada recibo anulado dice quién lo anuló, cuándo y por qué (con el motivo completo al pasar el mouse)' },
      { cat: 'Reportes', icon: 'bi-x-square', text: 'Recibos Anulados: ahora trae la hora, quién anuló, el motivo, los meses que pagaba el recibo y las cuotas reabiertas; permite quedarse solo con cobros o con egresos y buscar por texto. La Excel lleva los mismos datos' },
      { cat: 'Reportes', icon: 'bi-arrow-left-right', text: 'Reporte nuevo «Cobros y Anulaciones»: de lo cobrado en un período, cuánto se anuló (cantidad, importe y porcentaje), por día, concepto y cajero, y qué anulados volvieron a cobrarse del todo, en parte o nada. Excel con una hoja por vista' },
      { cat: 'Seguridad', icon: 'bi-shield-lock', text: 'Los dos reportes de anulaciones piden su propio módulo en Accesos (Recibos Anulados y Cobros y Anulaciones): antes, cualquier rol con Reportes podía pedir el listado de anulados a la API aunque no lo viera en el menú' },
      { cat: 'Frontend', icon: 'bi-file-earmark-excel', text: 'Todas las descargas a Excel: las columnas de fechas y de horas salían como un número (el día o la hora: «02/09/2026» como 2) y las cifras con comas de miles como 1; ahora las fechas y horas salen como texto y los números con comas se leen bien' },
    ],
  },
  {
    id: 'lectura-luz-nombre-local-oct',
    fecha: '14 Oct 2026',
    titulo: 'La hoja de lectura de luz sale derecha y se baja en Excel; el nombre del local ya no hace de razón social; «Número de tienda»',
    subtitulo: 'Imprimir abre la hoja lista para papel (o PDF), nueva descarga a Excel, la razón social del contrato sale del inquilino y no del nombre del local, y el identificador de la tienda se llama «Número de tienda»',
    tags: ['Mantenimiento', 'Contratos', 'Frontend', 'Backend'],
    color: '#a16207',
    icon: 'bi-lightning-charge',
    items: [
      { cat: 'UX', icon: 'bi-printer', text: 'Impresión de Lectura de Luz: «Imprimir» abre la hoja lista para papel A4 —galería, usuario, fecha, hora y página, con las columnas completas— y también se puede bajar en PDF; antes se imprimía la pantalla con el menú y la tabla salía cortada y chueca' },
      { cat: 'Frontend', icon: 'bi-file-earmark-excel', text: 'Lectura de Luz: botón «Excel» que baja la misma lista (puesto, nombre, lectura anterior, lectura actual y consumo); los puestos como «003» se quedan como texto' },
      { cat: 'Contratos', icon: 'bi-pencil-square', text: 'El nombre del local ya no hace de razón social del contrato: al elegir una tienda no se copia su nombre y «Nombre / razón social» se llena solo con el inquilino elegido; antes, con una tienda sin nombre de local y un inquilino elegido, la casilla quedaba vacía y bloqueada y el contrato no se podía grabar. En Mantenimiento → Tiendas el «Nombre del local» sigue siendo opcional y ahora lo dice' },
      { cat: 'Backend', icon: 'bi-shield-check', text: 'La API aplica la misma regla al guardar un contrato: sin nombre escrito toma el del inquilino elegido; sin nombre y sin inquilino lo rechaza con un mensaje claro' },
      { cat: 'UX', icon: 'bi-shop', text: 'Lo que antes decía «Código» de la tienda ahora dice «Número de tienda»: en Mantenimiento → Tiendas (formulario, grilla, buscador y Excel), en el alta de contrato y en los buscadores de tienda de Cobranza, Anulación de Recibos, Control de Cobranza, Deuda de Alquiler, Padrón e Historial; solo cambió la etiqueta, también en los avisos y en la Ayuda' },
      { cat: 'UX', icon: 'bi-person-check', text: 'Al grabar un contrato, el aviso con los botones de Word y PDF dice «A nombre de:» y el nombre de quien alquila, en vez de «Tienda:»' },
    ],
  },
  {
    id: 'correcciones-qa-oct',
    fecha: '9 Oct 2026',
    titulo: 'Correcciones del control de calidad de octubre',
    subtitulo: 'Un aviso claro cuando el servidor no responde, la cuenta de emergencia bien protegida y cobros solo sobre contratos que existen',
    tags: ['Calidad', 'Seguridad', 'Cobranza', 'Frontend', 'Backend'],
    color: '#0f766e',
    icon: 'bi-wrench-adjustable',
    items: [
      { cat: 'UX', icon: 'bi-wifi-off', text: 'Si el servidor no responde (un reinicio, un corte), una franja amarilla lo dice —«Sin conexión con el servidor»— en vez de dejar listas y formularios vacíos como si no hubiera datos. Vuelve a probar sola y avisa cuando regresa la conexión' },
      { cat: 'UX', icon: 'bi-arrow-clockwise', text: 'Recargar la página mientras el servidor no responde ya no saca del sistema: se queda en la misma pantalla y sigue cuando vuelve la conexión. La sesión solo se cierra si el servidor la rechaza' },
      { cat: 'Seguridad', icon: 'bi-shield-lock', text: 'La cuenta protegida de emergencia vuelve a estar protegida: no se le puede quitar el rol SuperAdmin, darle otros roles ni cambiarle las galerías, y un administrador de galería no puede restablecerle la clave. Si se intenta desactivarla, el mensaje explica el motivo' },
      { cat: 'Cobranza', icon: 'bi-cash-coin', text: 'Un cobro «a cuenta» o adelanto solo se registra sobre un contrato que existe: ya no se acepta para una tienda inexistente, para el contrato de otra tienda ni para un contrato anulado' },
    ],
  },
  {
    id: 'permisos-coherentes-oct',
    fecha: '5 Oct 2026',
    titulo: 'Cada pantalla pide su permiso',
    subtitulo: 'Lo que ve cada rol es lo que el sistema le va a aceptar: ni pantallas vacías con errores ni datos de más',
    tags: ['Seguridad', 'Accesos', 'Frontend', 'Backend'],
    color: '#b45309',
    icon: 'bi-shield-check',
    items: [
      { cat: 'Seguridad', icon: 'bi-lock', text: 'Una pantalla solo se abre con su módulo: quien escribe la dirección de una que su rol no tiene ve «Acceso no autorizado» con el botón para volver, en vez de una pantalla vacía llena de errores' },
      { cat: 'Seguridad', icon: 'bi-person-lock', text: 'Los datos personales piden la pantalla que los usa: propietarios y documentos de las tiendas (Tiendas), inquilinos, contratos y saldos (Padrón, Contratos, Cobranzas…). Constantes, series y datos de la galería, que ninguna otra pantalla lee, son del SuperAdmin' },
      { cat: 'Seguridad', icon: 'bi-lightning-charge', text: 'Cada escritura pide el módulo de su pantalla: la lectura de energía por campo es de Deuda de Energía, las lecturas y el factor del agua son de Deuda de Agua y las constantes de Impuestos solo las cambia el SuperAdmin (Datos SUNAT las lee)' },
      { cat: 'Seguridad', icon: 'bi-x-octagon', text: 'Sale una puerta trasera que nadie usaba: cambiar el alquiler y la moneda de un contrato sin validar ni dejar registro' },
      { cat: 'UX', icon: 'bi-eye-slash', text: 'Ya no se ofrece lo que el servidor iba a negar: «Estado del Sistema» solo para el SuperAdmin, el engranaje de conceptos de Egreso de Caja solo con el Plan de Cuentas y «Deudores» de Cuenta Corriente y de Ver Padrón solo con el reporte de Deudores' },
      { cat: 'UX', icon: 'bi-slash-circle', text: 'El rol de consulta ve apagados, con el motivo, los botones que graban en Anulación de Recibos, Lectura de Luz, Eliminación de Recibos Generados, Deuda de Alquiler, Generar Impuesto, Gastos de Mantenimiento, Descuentos y la emisión del memorándum; sí puede ver la vista previa del memorándum' },
      { cat: 'Ayuda', icon: 'bi-journal-text', text: 'Nuevos temas en el Centro de Ayuda: «Roles y permisos» (qué puede cada rol) e «Ingreso y sesión»' },
    ],
  },
  {
    id: 'historial-oct',
    fecha: '5 Oct 2026',
    titulo: 'Historial: todo lo de un cliente o de una tienda en un solo lugar',
    subtitulo: 'Busca a una persona o una tienda y mira sus contratos, cobros, cuotas, descuentos y memorándums',
    tags: ['Clientes', 'Contratos', 'Cobranza', 'Frontend', 'Backend'],
    color: '#0e7490',
    icon: 'bi-clock-history',
    items: [
      { cat: 'Clientes', icon: 'bi-search', text: 'Módulo nuevo «Historial»: se busca por nombre, DNI, carné, RUC o código de tienda, sin importar mayúsculas, tildes ni guiones («mu0116» encuentra MU-0116)' },
      { cat: 'Clientes', icon: 'bi-person-vcard', text: 'La ficha de la persona junta todos sus contratos —también los vencidos, anulados y dados de baja— con lo que cobró y debe cada uno, sus recibos, cuotas (pagadas, a cuenta, pendientes y vencidas), descuentos, memorándums y lo cobrado por año' },
      { cat: 'Clientes', icon: 'bi-shop', text: 'La ficha de la tienda muestra los contratos de todos sus inquilinos, quién la tiene hoy y la misma historia de cobros; de una ficha se salta a la otra con un clic' },
      { cat: 'Cobranza', icon: 'bi-cash-coin', text: 'Los importes cobrados salen de la misma regla de la Caja y de los reportes: un recibo anulado no cuenta y uno en dólares pagado en soles entró en soles' },
      { cat: 'Contratos', icon: 'bi-exclamation-triangle', text: 'Avisa de lo que quedó huérfano: cuotas por cobrar de contratos que ya no existen o están anulados o dados de baja, y recibos que no dicen a qué contrato pertenecen' },
      { cat: 'UX', icon: 'bi-link-45deg', text: 'La ficha abierta vive en la dirección: «atrás» vuelve a la anterior y se puede copiar el enlace para mandarlo' },
    ],
  },
  {
    id: 'anular-contrato-oct',
    fecha: '5 Oct 2026',
    titulo: 'Anular un contrato en vez de borrarlo',
    subtitulo: 'El sistema dice qué va a pasar antes, pide el motivo y deja registro',
    tags: ['Contratos', 'Cobranza', 'Frontend', 'Backend'],
    color: '#b91c1c',
    icon: 'bi-file-earmark-x',
    items: [
      { cat: 'Contratos', icon: 'bi-eye', text: '«Anular contrato» reemplaza al «Eliminar»: antes de pedir nada muestra las cuotas y cargos pendientes que se quitan (con sus totales), qué queda de la tienda y qué queda registrado' },
      { cat: 'Contratos', icon: 'bi-journal-check', text: 'Pide el motivo (al menos 10 letras) y deja registrado quién anuló, cuándo y por qué; el contrato sigue visible en el Historial como ANULADO' },
      { cat: 'Cobranza', icon: 'bi-shield-exclamation', text: 'Un contrato con recibos cobrados, pagos a cuenta o descuentos no se anula, y el mensaje dice cuáles son y qué hacer primero; antes el borrado dejaba deuda pendiente sin contrato' },
      { cat: 'Seguridad', icon: 'bi-person-gear', text: 'Solo lo hace la administración (administrador de galería o SuperAdmin); todo en una sola operación, con candado para que dos personas no lo hagan a la vez' },
    ],
  },
  {
    id: 'accesos-sesiones-oct',
    fecha: '5 Oct 2026',
    titulo: 'Ingreso más seguro: intentos limitados y sesión que se cierra sola',
    subtitulo: 'Bloqueo por contraseñas incorrectas, sesión en el servidor y contraseñas solo de la administración',
    tags: ['Seguridad', 'Accesos', 'Frontend', 'Backend'],
    color: '#1d4ed8',
    icon: 'bi-shield-lock',
    items: [
      { cat: 'Seguridad', icon: 'bi-shield-exclamation', text: 'Cinco contraseñas incorrectas seguidas bloquean la cuenta cinco minutos; si al volver fallan otras cinco, la cuenta queda bloqueada y los SuperAdmin reciben el aviso en la campana de la cabecera (solo ellos la desbloquean)' },
      { cat: 'Seguridad', icon: 'bi-hourglass-split', text: 'La sesión se cierra sola tras 30 minutos sin usar el sistema (con un aviso dos minutos antes y «Seguir trabajando») y a las 12 horas; «Salir» la cierra también en el servidor, y el cierre dice el motivo en la pantalla de ingreso' },
      { cat: 'Seguridad', icon: 'bi-key', text: 'Nadie cambia su propia contraseña: la pone y la restablece la administración y se la entrega en privado; restablecerla cierra las sesiones de esa persona' },
      { cat: 'Accesos', icon: 'bi-people', text: 'Como máximo 3 SuperAdmin. El administrador de galería gestiona los usuarios de sus galerías (crear, corregir, restablecer la contraseña, cambiar el rol —menos SuperAdmin—, asignar galerías y activar o desactivar) pero no crea ni es SuperAdmin' },
      { cat: 'Accesos', icon: 'bi-person-badge', text: 'Pestaña «Sesiones» para el SuperAdmin y «Cerrar sesiones» por persona; cambiar el rol, el estado o las galerías de alguien, o los módulos de un rol, cierra las sesiones afectadas' },
      { cat: 'Seguridad', icon: 'bi-speedometer', text: 'Además de la cuenta, cada dirección de red tiene un tope de intentos de ingreso por minuto, y un usuario que no existe tarda lo mismo en fallar que uno que sí' },
    ],
  },
  {
    id: 'factor-agua-historial-oct',
    fecha: '4 Oct 2026',
    titulo: 'El factor del agua ya no vuelve a 1.00',
    subtitulo: 'La deuda de agua abre con el último factor guardado y cada cambio queda en un historial',
    tags: ['Cobranza', 'Frontend', 'Backend'],
    color: '#0a5c8c',
    icon: 'bi-droplet-half',
    items: [
      { cat: 'Cobranza', icon: 'bi-droplet', text: 'La pantalla trae el último factor (S/ por m³) en vez de arrancar en 1.00: si nadie lo corregía, las lecturas nuevas se cobraban a S/ 1.00' },
      { cat: 'Cobranza', icon: 'bi-clock-history', text: 'Cada factor distinto que se guarda con las lecturas queda en un historial con la fecha y quién lo guardó («Ver historial»)' },
      { cat: 'UX', icon: 'bi-exclamation-triangle', text: 'Si el factor cambió, al guardar se pide confirmarlo; sin factor escrito no deja guardar las lecturas' },
    ],
  },
  {
    id: 'ayuda-fotos-ejemplo-oct',
    fecha: '4 Oct 2026',
    titulo: 'Las fotos del Centro de Ayuda vuelven, con datos de ejemplo',
    subtitulo: 'Los 48 pasos que se habían quedado sin foto la tienen otra vez, sin datos de inquilinos',
    tags: ['Ayuda'],
    color: '#0d9488',
    icon: 'bi-images',
    items: [
      { cat: 'Ayuda', icon: 'bi-image', text: 'Las fotos se rehicieron sobre una copia con nombres, documentos y teléfonos inventados; la del estado del servidor ya no muestra sus datos' },
      { cat: 'Ayuda', icon: 'bi-123', text: 'Cada número de la foto coincide con su explicación: se corrigieron los pasos que marcaban otra cosa (contrato, búsqueda del padrón, deudores y control de cobranzas)' },
      { cat: 'Ayuda', icon: 'bi-aspect-ratio', text: 'Las fotos que se veían chicas, con franjas a los lados, ahora ocupan todo su recuadro' },
    ],
  },
  {
    id: 'revision-qa-4-oct',
    fecha: '3 Oct 2026',
    titulo: 'Montos en letras correctos y anulaciones a prueba de doble clic',
    subtitulo: 'Arreglos de la cuarta revisión completa del sistema',
    tags: ['Cobranza', 'Contratos', 'Seguridad', 'Frontend', 'Backend'],
    color: '#7c3aed',
    icon: 'bi-shield-check',
    items: [
      { cat: 'Cobranza', icon: 'bi-type', text: 'El monto en letras del recibo, del egreso y del contrato redondea al céntimo (10,995 ya no sale «Diez y 100/100»), escribe «Veintidós» y dice «Soles»' },
      { cat: 'Cobranza', icon: 'bi-x-octagon', text: 'Si dos personas anulan el mismo recibo a la vez, la segunda recibe «ya se encuentra anulado» y la deuda del contrato no se devuelve dos veces; anular un cobro en soles repone también su saldo en soles' },
      { cat: 'Contratos', icon: 'bi-calendar-check', text: 'El N° de meses es un número entero y tiene que calzar con las fechas (unos días de diferencia por el «último día» o un mes corto)' },
      { cat: 'Contratos', icon: 'bi-file-earmark-text', text: 'La plantilla del contrato no se puede grabar vacía, y un memorándum no se emite sin elegir su tipo' },
      { cat: 'Seguridad', icon: 'bi-shield-lock', text: 'Los errores ya no muestran nombres internos del sistema, la clave nueva tiene que ser distinta de la actual y al salir se borra el registro de errores de esa sesión' },
      { cat: 'UX', icon: 'bi-chat-left-text', text: 'El rol de consulta ve «su rol es de consulta» antes que cualquier aviso de datos, y un reporte con una fecha mal escrita lo dice en vez de traer todo el historial' },
    ],
  },
  {
    id: 'revision-qa-3-oct',
    fecha: '3 Oct 2026',
    titulo: 'Cobros, plazos y botones del rol de consulta, revisados otra vez',
    subtitulo: 'Arreglos de la tercera revisión completa del sistema',
    tags: ['Cobranza', 'Contratos', 'Seguridad', 'UX', 'Frontend', 'Backend'],
    color: '#15803d',
    icon: 'bi-clipboard2-check',
    items: [
      { cat: 'Cobranza', icon: 'bi-cash-coin', text: 'Un cobro de mantenimiento ya no puede cancelar cuotas de alquiler (ni al revés), y un cobro repetido se rechaza también cuando no se eligieron importes por cuota' },
      { cat: 'Cobranza', icon: 'bi-currency-exchange', text: 'Los soles de un cobro en dólares tienen que salir del tipo de cambio del día; si no, el sistema dice cuánto corresponde' },
      { cat: 'Contratos', icon: 'bi-calendar-range', text: 'En Ver Padrón → Modificar, cambiar el N° de meses corrige la fecha final (y al revés), y un plazo que no calza con las fechas se avisa al guardar' },
      { cat: 'Contratos', icon: 'bi-calendar-x', text: 'Fechas fuera de 1900–2100 se rechazan, y un contrato posterior que ya venció no traba la adenda del actual' },
      { cat: 'Seguridad', icon: 'bi-eye', text: 'El rol de consulta ve apagados, con el motivo, los botones que graban en Tiendas, Inquilinos, Clientes, Pisos, deudas, impuestos, plantilla de contrato, Cobranza e Inicio' },
      { cat: 'UX', icon: 'bi-chat-left-text', text: 'Un dato demasiado largo, un número enorme o una fecha imposible responden con un mensaje claro en español, que dice qué campo corregir' },
      { cat: 'Frontend', icon: 'bi-tag', text: 'En el catálogo de tiendas, «A futuro» sale en amarillo, como en Contratos' },
    ],
  },
  {
    id: 'ayuda-sin-datos-reales-oct',
    fecha: '3 Oct 2026',
    titulo: 'El Centro de Ayuda ya no muestra datos de inquilinos',
    subtitulo: 'Esos pasos siguen con su explicación mientras sus fotos se rehacen con datos de ejemplo',
    tags: ['Seguridad', 'Ayuda'],
    color: '#b91c1c',
    icon: 'bi-shield-lock',
    items: [
      { cat: 'Seguridad', icon: 'bi-eye-slash', text: 'Se quitaron de la ayuda las fotos que mostraban nombres, documentos o deudas de inquilinos, y la del estado del servidor' },
      { cat: 'Ayuda', icon: 'bi-journal-text', text: 'Los pasos de esas fotos siguen con su texto; las fotos vuelven con datos de ejemplo' },
    ],
  },
  {
    id: 'contratos-arreglos-qa-oct',
    fecha: '3 Oct 2026',
    titulo: 'Contratos con fin «último día» sin meses repetidos ni perdidos',
    subtitulo: 'La adenda y el contrato siguiente empiezan el día después de la última cuota, y otros arreglos de la revisión',
    tags: ['Contratos', 'Cobranza', 'Seguridad', 'Frontend', 'Backend'],
    color: '#0369a1',
    icon: 'bi-calendar-check',
    items: [
      { cat: 'Contratos', icon: 'bi-calendar-check', text: 'Un contrato del 01/01 al 31/12 ampliado 6 meses genera las cuotas de enero a junio y termina el 30/06, y el contrato siguiente se propone desde el 01/01 (antes repetía un mes o perdía el último)' },
      { cat: 'Contratos', icon: 'bi-hourglass-split', text: 'Todo contrato que empieza después de hoy queda «A futuro», también en una tienda libre: así no se le cobra el mes antes de empezar' },
      { cat: 'Contratos', icon: 'bi-calculator', text: 'Contratos y Ver Padrón cuentan igual los meses (del 01/01 al 31/12 son 12) y el 31/01 más un mes es el 28/02' },
      { cat: 'Contratos', icon: 'bi-shield-check', text: 'El puesto tiene que ser el de la tienda elegida, un doble clic ya no deja dos adendas y el aviso de tienda ocupada ya no se queda con la tienda que se eligió antes' },
      { cat: 'Cobranza', icon: 'bi-cash-coin', text: 'Una cuota no recibe más que su saldo y un cobro repetido de cuotas ya pagadas se rechaza, en lugar de grabar otro recibo que no paga nada' },
      { cat: 'Seguridad', icon: 'bi-lock', text: 'Las adendas solo se ven con los módulos de contratos, Cobranzas baja el contrato que registra y el rol de consulta ve apagados los botones de Ver Padrón que modifican' },
      { cat: 'UX', icon: 'bi-person-x', text: 'Si una cuenta se desactiva mientras está dentro, la pantalla de ingreso dice por qué se cerró la sesión' },
      { cat: 'Frontend', icon: 'bi-funnel', text: 'El catálogo de tiendas y Clientes se pueden filtrar por «A futuro»' },
    ],
  },
  {
    id: 'contrato-futuro-adenda-oct',
    fecha: '3 Oct 2026',
    titulo: 'El contrato siguiente se firma por adelantado y los meses extra salen con adenda',
    subtitulo: 'Antes de sumar meses se elige: adenda del mismo contrato o contrato nuevo a continuación',
    tags: ['Contratos', 'Frontend', 'Backend', 'Seguridad'],
    color: '#0d9488',
    icon: 'bi-file-earmark-plus',
    items: [
      { cat: 'Contratos', icon: 'bi-calendar-plus', text: 'Una tienda con contrato vigente ya puede tener firmado el siguiente: empieza el día en que termina el vigente, queda «A futuro» y ese día pasa solo a ACTUAL' },
      { cat: 'Contratos', icon: 'bi-file-earmark-plus', text: '«Ampliar o renovar»: se elige si los meses se suman al mismo contrato con una adenda (con sus cuotas y la adenda en Word y PDF para firmar) o con un contrato nuevo a continuación, aunque el vigente no haya terminado' },
      { cat: 'Contratos', icon: 'bi-pencil-square', text: 'Si al editar un contrato se suben los meses a mano, la pantalla avisa que así no hay documento ni cuotas y lleva a «Ampliar o renovar»' },
      { cat: 'Contratos', icon: 'bi-shield-check', text: 'Ya no se pueden tener dos contratos vigentes en la misma tienda ni contratos con fechas cruzadas: el sistema dice hasta cuándo va el vigente' },
      { cat: 'Contratos', icon: 'bi-funnel', text: 'Contratos tiene la pestaña y el contador «A futuro», y Ver Padrón y Gestionar situación muestran esos contratos' },
      { cat: 'Contratos', icon: 'bi-card-text', text: 'La partida electrónica, el carné y «tienda libre» del contrato se guardan (se perdían al grabar desde Contratos)' },
      { cat: 'Seguridad', icon: 'bi-person-x', text: 'Una cuenta dada de baja deja de entrar al momento, y el aviso del ingreso lo menciona; Contabilidad abre sus reportes de ingresos' },
      { cat: 'Frontend', icon: 'bi-printer', text: 'Si al contrato le falta el documento o el domicilio del inquilino, el contrato y la adenda impresos dejan la línea para completarlo a mano' },
    ],
  },
  {
    id: 'seguridad-pantallas-oct',
    fecha: '2 Oct 2026',
    titulo: 'Anular es de la administración y las pantallas se ven bien en el celular',
    subtitulo: 'Más seguridad en el ingreso y los arreglos de la revisión de calidad',
    tags: ['Seguridad', 'Frontend', 'Backend', 'UX'],
    color: '#7c3aed',
    icon: 'bi-shield-lock',
    items: [
      { cat: 'Seguridad', icon: 'bi-slash-circle', text: 'Anular un egreso de caja o eliminar un gasto lo hacen solo el administrador de la galería y el SuperAdmin: los demás ven el botón apagado con el motivo, y el servidor también lo impide' },
      { cat: 'Seguridad', icon: 'bi-receipt', text: 'Anular un recibo de cobranza exige el permiso «Anulación de Recibos»: Cobranzas cobra pero no anula, como el nivel 2 de FoxPro' },
      { cat: 'Seguridad', icon: 'bi-person-x', text: 'Ya no se pueden crear usuarios desde afuera del sistema: los crea el SuperAdmin en Accesos' },
      { cat: 'Seguridad', icon: 'bi-journal-check', text: 'Cada ingreso a la aplicación queda anotado en la Auditoría de Accesos: quién, desde qué IP y, si no entró, por qué' },
      { cat: 'Backend', icon: 'bi-speedometer2', text: 'Accesos carga más rápido: los permisos de todos los roles salen de una sola consulta' },
      { cat: 'Frontend', icon: 'bi-phone', text: 'En el celular ya no se salen del ancho Egreso de Caja, Contratos, Detalle de Ingresos ni este historial' },
      { cat: 'UX', icon: 'bi-lock', text: 'El rol de consulta ve apagados los botones de grabar, anular o eliminar, con el motivo al lado, en lugar de un error al pulsarlos' },
      { cat: 'UX', icon: 'bi-calendar3', text: 'Fechas como 10/09/2026 en Contratos y Clientes, el dólar siempre como US$, «Setiembre» en Gastos y un aviso más claro en Deuda de Alquiler' },
      { cat: 'Frontend', icon: 'bi-universal-access', text: 'Cada campo de los formularios tiene su etiqueta enlazada: los lectores de pantalla la leen y al tocar la etiqueta se pasa al campo' },
      { cat: 'UX', icon: 'bi-question-circle', text: 'El Centro de Ayuda explica cómo cargar el tipo de cambio desde la cabecera, quién puede corregirlo y cómo queda un egreso en dólares' },
      { cat: 'Frontend', icon: 'bi-journal-text', text: 'Este historial se reescribió en palabras de todos los días' },
    ],
  },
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
    titulo: 'Pagar el alquiler ya deja la tienda al día en el padrón',
    subtitulo: 'Y el impuesto de arrendamiento sin tiendas repetidas',
    tags: ['Backend', 'Frontend'],
    color: '#842029',
    icon: 'bi-bug-fill',
    items: [
      { cat: 'Backend', icon: 'bi-cash-coin', text: 'Al registrar un pago, el padrón pasa la tienda de PENDIENTE a CANCELADO en Alquileres o Mantenimiento; antes quedaba siempre en PENDIENTE' },
      { cat: 'Backend', icon: 'bi-receipt', text: 'El impuesto de arrendamiento toma solo los pagos válidos y ya no repite una tienda que tuvo movimientos en dos pisos' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'Las pantallas se ven y se usan igual en todos los módulos; Configuración de Galería, Formato y Finanzas aparecen en el menú' },
    ],
  },

  // ── Jul 2026 ───────────────────────────────────────────────────────────────
  {
    id: 'accesos-ux-reform-jul',
    fecha: '31 Jul 2026',
    titulo: 'Accesos: los permisos de cada rol se aplican al momento',
    subtitulo: 'Al cambiar los módulos de un rol, el menú de sus usuarios cambia de inmediato',
    tags: ['Backend', 'Frontend'],
    color: '#842029',
    icon: 'bi-shield-fill-check',
    items: [
      { cat: 'Backend', icon: 'bi-shield-check', text: 'Los módulos que se marcan para un rol en Accesos ahora sí cambian el menú de sus usuarios; antes se guardaban en un lugar que el menú no leía' },
      { cat: 'Frontend', icon: 'bi-table', text: 'La lista de roles muestra qué módulos tiene cada uno y avisa cuando un rol se queda sin ninguno' },
      { cat: 'Frontend', icon: 'bi-exclamation-triangle', text: 'Al editar los módulos de un rol se ve cuántos se agregan o se quitan, con una alerta si se le quitan todos' },
      { cat: 'Frontend', icon: 'bi-person-gear', text: 'El rol y las galerías de cada usuario se cambian desde su propia fila, sin pasos de más' },
      { cat: 'Frontend', icon: 'bi-bell', text: 'Avisos breves en la esquina confirman lo que se guardó en toda la aplicación, y los errores quedan en un registro para enviarlo a soporte' },
    ],
  },
  {
    id: 'montos-acceso-jul',
    fecha: '23 Jul 2026',
    titulo: 'Montos uniformes y pantalla de acceso no permitido',
    subtitulo: 'Formatos iguales en todas partes y mensajes claros cuando un rol no puede entrar',
    tags: ['Frontend', 'UX'],
    color: '#0d6efd',
    icon: 'bi-tools',
    items: [
      { cat: 'Frontend', icon: 'bi-123', text: 'Los montos se muestran igual en unas 20 pantallas, con dos decimales; un monto vacío sale como 0.00 en vez de un texto raro' },
      { cat: 'Frontend', icon: 'bi-shield-x', text: 'Si un rol entra a una sección que no tiene, ve «Acceso no autorizado» con un botón para volver; si la dirección no existe, «Módulo no encontrado»' },
      { cat: 'UX', icon: 'bi-person-badge', text: 'Accesos muestra arriba el rol de quien está usando el sistema y explica a la vista, no solo al pasar el mouse, cuando ese rol no puede cambiar permisos' },
      { cat: 'UX', icon: 'bi-diagram-3', text: 'Diagramas de cómo se conectan los módulos y de los recorridos principales (ingreso, cobranza, generación de deudas y accesos), para el equipo técnico' },
    ],
  },
  {
    id: 'gastos-mant-fix-jul',
    fecha: '8 Jul 2026',
    titulo: 'Gastos de Mantenimiento: ya no hace falta pulsar «Calcular»',
    subtitulo: 'El monto se calcula solo antes de generar la deuda',
    tags: ['Frontend'],
    color: '#6c757d',
    icon: 'bi-kanban-fill',
    items: [
      { cat: 'Frontend', icon: 'bi-calculator', text: 'Si hay tiendas marcadas sin monto calculado y el campo MONTO tiene valor, se calcula solo antes de generar; antes se podían generar deudas en 0 sin aviso' },
    ],
  },
  {
    id: 'cobranzas-ux-jul',
    fecha: '7 Jul 2026',
    titulo: 'Cobranza: elegir la tienda en la misma pantalla y usarla en el celular',
    subtitulo: 'Una sola pantalla de cobro, también desde el menú sin pasar por el padrón',
    tags: ['Frontend', 'UX'],
    color: '#6f42c1',
    icon: 'bi-cash-coin',
    items: [
      { cat: 'Frontend', icon: 'bi-search', text: 'Entrando desde Comprobantes, Cobranza muestra un buscador para elegir la tienda por código, nombre o registro, sin ir antes al padrón' },
      { cat: 'Frontend', icon: 'bi-1-circle', text: 'El paso 1 (elegir la tienda) se marca como hecho al elegirla; el formulario y los saldos aparecen recién entonces' },
      { cat: 'Frontend', icon: 'bi-phone', text: 'Se adapta al celular y a la tablet; el panel de indicadores se puede plegar' },
      { cat: 'UX', icon: 'bi-signpost', text: 'La cobranza antigua salió del menú: todo cobro va a la pantalla nueva' },
    ],
  },
  {
    id: 'guias-inline-jul',
    fecha: '6 Jul 2026',
    titulo: 'Guías de uso dentro de las pantallas',
    subtitulo: 'Pasos numerados y explicaciones donde el flujo no es obvio',
    tags: ['Frontend', 'UX'],
    color: '#198754',
    icon: 'bi-question-circle-fill',
    items: [
      { cat: 'UX', icon: 'bi-currency-exchange', text: 'Cobranza: botones para convertir US$ → S/ y S/ → US$, una explicación de cuándo convertir a mano y, bajo cada campo, hacia dónde convierte' },
      { cat: 'UX', icon: 'bi-keyboard', text: 'Gastos de Mantenimiento: los 4 pasos numerados y los atajos de teclado (flechas, barra espaciadora, Enter) explicados en pantalla' },
      { cat: 'UX', icon: 'bi-list-ol', text: 'Deuda de Alquiler: los 6 pasos numerados; Deuda de Arbitrios: cómo se reparte y cómo marcar todas las tiendas con un clic' },
      { cat: 'UX', icon: 'bi-lightbulb', text: 'Deudas Varias: ejemplo de rango de códigos (00001 a 00050); Lectura de Luz: qué es la lectura actual, cómo moverse con Tab y Enter, y la tarifa por kWh' },
      { cat: 'UX', icon: 'bi-info-circle', text: 'Recibos de Mantenimiento: mensaje cuando no hay tiendas y contador «X de Y marcadas»; Gastos: guía rápida de Nuevo, Modificar por número de recibo y búsqueda del afiliado por DNI' },
    ],
  },
  {
    id: 'ux-homologacion-jul',
    fecha: '6 Jul 2026',
    titulo: 'Buscadores en Deuda de Arbitrios y Recibos de Mantenimiento',
    subtitulo: 'Los mismos filtros que en el resto del sistema',
    tags: ['Frontend'],
    color: '#fd7e14',
    icon: 'bi-funnel-fill',
    items: [
      { cat: 'Frontend', icon: 'bi-search', text: 'Deuda de Arbitrios: buscador al instante por código, nombre e inquilino, con «X de N tiendas»; lo marcado se mantiene al filtrar o limpiar' },
      { cat: 'Frontend', icon: 'bi-search', text: 'Recibos de Mantenimiento: buscador por tienda, nombre o inquilino, mensaje cuando no hay resultados y uso con teclado' },
    ],
  },
  {
    id: 'infra-backup-jul',
    fecha: '6 Jul 2026',
    titulo: 'Copias de la base de desarrollo a QA',
    subtitulo: 'Para probar en QA con los datos de desarrollo',
    tags: ['Infra', 'Base de datos'],
    color: '#6c757d',
    icon: 'bi-hdd-fill',
    items: [
      { cat: 'Infra', icon: 'bi-cloud-download', text: 'Una herramienta baja a la PC una copia comprimida de la base de desarrollo' },
      { cat: 'Infra', icon: 'bi-cloud-upload', text: 'Otra la sube al servidor de QA y la restaura' },
      { cat: 'Infra', icon: 'bi-terminal', text: 'Comandos cortos para hacer las dos cosas desde la terminal' },
      { cat: 'Infra', icon: 'bi-mouse', text: 'Accesos directos de doble clic para hacerlo sin abrir la terminal' },
      { cat: 'Base de datos', icon: 'bi-check2-circle', text: 'Después de restaurar se comprueba que la copia es la más reciente' },
    ],
  },
  {
    id: 'deudores-jul',
    fecha: '2 Jul 2026',
    titulo: 'Lista de Deudores: carga sola, por páginas y con buscador',
    subtitulo: 'Al elegir el grupo los datos aparecen sin pulsar Consultar',
    tags: ['Frontend'],
    color: '#dc3545',
    icon: 'bi-exclamation-circle-fill',
    items: [
      { cat: 'Frontend', icon: 'bi-arrow-repeat', text: 'Al cambiar entre Todos, Alquiler y Mantenimiento la lista se actualiza sola, sin el botón «Consultar»' },
      { cat: 'Frontend', icon: 'bi-files', text: 'Se ve de a 50 por página, con «Mostrando X–Y de N» y saltos a la primera y la última' },
      { cat: 'Frontend', icon: 'bi-search', text: 'Buscador al instante por tienda, inquilino o piso; arriba dice «N de M con deuda» al filtrar' },
      { cat: 'Frontend', icon: 'bi-hourglass-split', text: 'El botón del grupo muestra que está cargando mientras llegan los datos' },
      { cat: 'Frontend', icon: 'bi-download', text: 'Un botón actualiza sin cambiar de grupo y otro exporta lo que se está viendo' },
      { cat: 'Frontend', icon: 'bi-calculator', text: 'Los totales en S/ y US$ suman solo lo filtrado' },
    ],
  },

  {
    id: 'modulos-financieros-jul',
    fecha: '2 Jul 2026',
    titulo: 'Impuestos, Constantes, Series y ocho reportes nuevos',
    subtitulo: 'Los módulos fiscales y los reportes de gestión de la galería',
    tags: ['Backend', 'Frontend'],
    color: '#0d6efd',
    icon: 'bi-graph-up-arrow',
    items: [
      { cat: 'Backend', icon: 'bi-percent', text: 'Impuestos: períodos, constantes (IGV, Renta, Retención, UIT) y el arrendamiento para SUNAT; Series: la numeración de comprobantes de cada galería' },
      { cat: 'Frontend', icon: 'bi-calculator', text: 'Impuestos: constantes, generar el impuesto del período, historial de períodos, detalle por tienda, reporte y SUNAT (arrendamiento de quinta categoría)' },
      { cat: 'Frontend', icon: 'bi-sliders', text: 'Mantenimiento: Constantes (parámetros de cálculo) y Series (numeración de comprobantes)' },
      { cat: 'Frontend', icon: 'bi-bar-chart-line', text: 'Ocho reportes nuevos con filtro de fechas y exportación: Acumulado de Ingresos y de Egresos, Detallado de Gastos, Deudas de Mantenimiento, Egreso de Caja, Fechas de Vencimiento, Movimiento de Caja, Por Concepto y Recibos Anulados' },
      { cat: 'Frontend', icon: 'bi-question-circle', text: 'Botón «Ayuda» en cada módulo, con la guía de esa pantalla' },
      { cat: 'Frontend', icon: 'bi-window-stack', text: 'Contratos con su propio formulario; Cobranza con recibo, selección de tienda, indicadores y panel de pagos; Egreso de Caja con el mantenimiento de conceptos' },
    ],
  },

  // ── Jun 2026 ───────────────────────────────────────────────────────────────
  {
    id: 'tipo-cambio-jun',
    fecha: '26 Jun 2026',
    titulo: 'El tipo de cambio del día en el sistema',
    subtitulo: 'Consulta diaria del tipo de cambio oficial',
    tags: ['Backend', 'Frontend'],
    color: '#fd7e14',
    icon: 'bi-currency-exchange',
    items: [
      { cat: 'Backend', icon: 'bi-currency-exchange', text: 'El sistema consulta cada día el tipo de cambio oficial (compra, venta y fecha) a un servicio externo' },
      { cat: 'Frontend', icon: 'bi-arrow-clockwise', text: 'Mantenimiento → Tipo de Cambio muestra compra y venta, cuándo se actualizaron y un botón para volver a consultar' },
      { cat: 'Frontend', icon: 'bi-shield-check', text: 'Si el servicio externo falla, la pantalla sigue mostrando el último valor en lugar de un error' },
    ],
  },
  {
    id: 'padron-tiendas-jun',
    fecha: '22 Jun 2026',
    titulo: 'Padrón de Tiendas: tienda vinculada a su local y pago mensual protegido',
    subtitulo: 'Al vincular una tienda se completan sus datos; el pago mensual ya fijado no se pisa',
    tags: ['Backend', 'Frontend'],
    color: '#0dcaf0',
    icon: 'bi-shop',
    items: [
      { cat: 'Backend', icon: 'bi-shield-lock', text: 'Actualizar precios ya no pisa el pago mensual de un contrato que lo tenía: solo completa los que estaban vacíos o en 0' },
      { cat: 'Frontend', icon: 'bi-link-45deg', text: 'Al agregar o modificar una tienda del padrón, «Vincular a tienda» completa código, piso, metraje y UPE desde el catálogo de locales' },
      { cat: 'Frontend', icon: 'bi-palette', text: 'Alquileres y Mantenimiento en rojo cuando está PENDIENTE y en blanco cuando está CANCELADO, como en FoxPro' },
      { cat: 'Frontend', icon: 'bi-receipt', text: 'La deuda de alquiler (N meses, desde/hasta) se genera directamente desde el padrón' },
      { cat: 'Frontend', icon: 'bi-people', text: 'Cada local puede tener varios propietarios: se agregan, editan y quitan en la ficha de la tienda' },
    ],
  },
  {
    id: 'lectura-luz-jun',
    fecha: '18 Jun 2026',
    titulo: 'Lectura de Luz: tabla para anotar los medidores',
    subtitulo: 'Lectura actual, consumo calculado e importe por factor',
    tags: ['Backend', 'Frontend', 'Base de datos'],
    color: '#ffc107',
    icon: 'bi-lightning-charge-fill',
    items: [
      { cat: 'Backend', icon: 'bi-lightning', text: 'La lectura actual pasa a ser la anterior y se calculan consumo e importe (consumo × factor) para todas las tiendas a la vez; si algo falla no queda nada a medias' },
      { cat: 'Backend', icon: 'bi-shield-check', text: 'No deja guardar con el factor en 0 ni para una galería inactiva' },
      { cat: 'Frontend', icon: 'bi-table', text: 'Tabla con tienda, piso, nombre, lectura anterior, lectura actual (se escribe), consumo e importe' },
      { cat: 'Frontend', icon: 'bi-calculator', text: 'El factor se escribe arriba y los importes se recalculan al momento' },
      { cat: 'Frontend', icon: 'bi-save', text: 'Guardar actualiza todas las lecturas juntas, confirma con un aviso y vuelve a mostrar la tabla' },
    ],
  },
  {
    id: 'asignaciones-jun',
    fecha: '14 Jun 2026',
    titulo: 'Contratos: los datos del inquilino se completan solos',
    subtitulo: 'Etiquetas más claras y los campos vacíos se llenan al elegir el inquilino',
    tags: ['Frontend'],
    color: '#6f42c1',
    icon: 'bi-person-check-fill',
    items: [
      { cat: 'Frontend', icon: 'bi-magic', text: 'Al elegir el inquilino se completan DNI, RUC, representante legal, teléfono y celular, solo si esos campos estaban vacíos: no pisa lo que ya se escribió' },
      { cat: 'Frontend', icon: 'bi-tag', text: 'Las etiquetas dicen «DNI del inquilino», «RUC del inquilino» y «Rep. Legal del inquilino», para no confundirlos con los datos de la tienda' },
      { cat: 'Frontend', icon: 'bi-info-circle', text: 'Junto al selector del inquilino se avisa que al elegirlo se completan los campos vacíos' },
      { cat: 'Frontend', icon: 'bi-person-vcard', text: 'El nombre del ocupante o razón social va separado de los datos del inquilino' },
    ],
  },
  {
    id: 'gastos-mant-jun',
    fecha: '10 Jun 2026',
    titulo: 'Gastos de Mantenimiento: buscador, teclado estable y conceptos sin repetir',
    subtitulo: 'Filtro de búsqueda, flechas que no se pierden y lista de conceptos limpia',
    tags: ['Backend', 'Frontend'],
    color: '#6c757d',
    icon: 'bi-kanban-fill',
    items: [
      { cat: 'Backend', icon: 'bi-list-check', text: 'La lista de conceptos ya no repite un concepto que tenía varios códigos' },
      { cat: 'Frontend', icon: 'bi-search', text: 'Buscador por tienda, nombre e inquilino, con «X de N tiendas» y un botón para limpiar' },
      { cat: 'Frontend', icon: 'bi-keyboard', text: 'Las flechas ↑ ↓ siguen en la tienda correcta aunque la lista esté filtrada' },
      { cat: 'Frontend', icon: 'bi-bug', text: 'Se corrigió un error que podía dejar la pantalla en blanco al filtrar' },
      { cat: 'Frontend', icon: 'bi-type', text: 'La columna «Situación» pasó a llamarse «Obs.»' },
    ],
  },
  {
    id: 'fix-cobranza-jun',
    fecha: '6 Jun 2026',
    titulo: 'Arreglo importante: los pagos nuevos ya no salen como anulados',
    subtitulo: 'Y la Lista de Deudores vuelve a mostrar el mantenimiento',
    tags: ['Backend', 'Base de datos'],
    color: '#842029',
    icon: 'bi-bug-fill',
    items: [
      { cat: 'Backend', icon: 'bi-check-circle', text: 'Los pagos registrados desde la web quedaban marcados como anulados; ahora quedan válidos, como en FoxPro' },
      { cat: 'Backend', icon: 'bi-calendar-x', text: 'Deudores vuelve a incluir las deudas de mantenimiento generadas en la web, que no tenían fecha final y se quedaban afuera' },
      { cat: 'Backend', icon: 'bi-funnel', text: 'Al consultar solo Alquiler o solo Mantenimiento, los pagos de un grupo ya no cancelan deudas del otro' },
      { cat: 'Base de datos', icon: 'bi-database-check', text: 'Cada movimiento respeta la marca de FoxPro: válido o anulado' },
    ],
  },
  {
    id: 'control-cobranza-jun',
    fecha: '3 Jun 2026',
    titulo: 'Consulta de Cobranzas: estado de cada recibo y páginas',
    subtitulo: 'Pagado o Anulado en cada fila, de a 50 por página',
    tags: ['Backend', 'Frontend'],
    color: '#1e3a5f',
    icon: 'bi-table',
    items: [
      { cat: 'Backend', icon: 'bi-check2-square', text: 'El historial de cobranzas informa si cada recibo está pagado o anulado' },
      { cat: 'Frontend', icon: 'bi-tag', text: 'Columna «Estado» con «Pagado» en verde o «Anulado» en rojo' },
      { cat: 'Frontend', icon: 'bi-files', text: 'De a 50 por página; al cambiar un filtro vuelve a la primera' },
      { cat: 'Frontend', icon: 'bi-table', text: 'La fila «Sin resultados» se ve completa con la columna nueva' },
    ],
  },

  // ── May 2026 (existentes) ──────────────────────────────────────────────────
  {
    id: 'comprobantes-may',
    fecha: '31 May 2026',
    titulo: 'Gastos y Egreso de Caja',
    subtitulo: 'Guardado con validaciones, recibo impreso y el mismo estilo en las dos pantallas',
    tags: ['Backend', 'Frontend', 'Base de datos', 'UX'],
    color: '#1e3a5f',
    icon: 'bi-receipt-cutoff',
    items: [
      { cat: 'Backend', icon: 'bi-box-arrow-up-right', text: 'Egreso de Caja: grabar, buscar y anular por número de recibo, solo dentro de la galería de cada usuario' },
      { cat: 'Backend', icon: 'bi-123', text: 'Egreso de Caja: si no se escribe el número toma el siguiente; al guardar de nuevo el mismo egreso conserva su número' },
      { cat: 'Frontend', icon: 'bi-keyboard', text: 'Egreso de Caja como en FoxPro: búsqueda con F2, ventana del padrón e impresión habilitada recién después de guardar' },
      { cat: 'Frontend', icon: 'bi-bug', text: 'Egreso de Caja: la búsqueda en el padrón ya no falla cuando hay nombres repetidos' },
      { cat: 'Frontend', icon: 'bi-printer', text: 'Egreso de Caja: recibo impreso con encabezado, monto en letras, fecha, observación y firmas' },
      { cat: 'Frontend', icon: 'bi-palette', text: 'Gastos con el mismo estilo que Egreso de Caja' },
      { cat: 'Frontend', icon: 'bi-calendar', text: 'Gastos: el mes se guarda completo; antes podía quedar cortado' },
      { cat: 'Base de datos', icon: 'bi-database-check', text: 'Verificado que los gastos y egresos quedan registrados como movimientos de caja' },
      { cat: 'UX', icon: 'bi-layout-text-window', text: 'Egreso de Caja y Gastos: títulos, tarjetas, campos y botones en el mismo orden visual' },
    ],
  },
  {
    id: 'hu4',
    fecha: '29 May 2026',
    titulo: 'El padrón, vinculado a los locales comerciales',
    subtitulo: 'Cada contrato del padrón sabe a qué local pertenece',
    tags: ['Backend', 'Frontend', 'Base de datos'],
    color: '#0d6efd',
    icon: 'bi-link-45deg',
    items: [
      { cat: 'Base de datos', icon: 'bi-link-45deg', text: 'Cada contrato del padrón queda ligado a su local; si el local se borra, el contrato sigue sin el vínculo' },
      { cat: 'Base de datos', icon: 'bi-magic', text: 'Los contratos que ya existían se ligaron solos por el código de la tienda' },
      { cat: 'Backend', icon: 'bi-arrow-left-right', text: 'El padrón guarda y devuelve el local vinculado' },
      { cat: 'Frontend', icon: 'bi-shop', text: 'Al agregar una tienda al padrón, «Vincular a tienda» trae el local y completa código, piso, metraje, UPE y N° de orden' },
      { cat: 'Frontend', icon: 'bi-pencil', text: 'Al modificarla, el local vinculado ya viene elegido' },
      { cat: 'UX', icon: 'bi-palette', text: 'Alquileres y Mantenimiento en rojo cuando están PENDIENTE y en blanco cuando están CANCELADO, igual que en FoxPro' },
      { cat: 'UX', icon: 'bi-cash-stack', text: 'El botón COBRANZA busca, como en FoxPro, el primer contrato pendiente de la misma tienda y DNI antes de abrir el cobro' },
    ],
  },
  {
    id: 'hu3b',
    fecha: '28–29 May 2026',
    titulo: 'Locales comerciales con varios propietarios',
    subtitulo: 'Cada local puede tener más de un dueño',
    tags: ['Backend', 'Frontend', 'Base de datos'],
    color: '#198754',
    icon: 'bi-people-fill',
    items: [
      { cat: 'Base de datos', icon: 'bi-people', text: 'Cada local guarda su lista de propietarios: RUC, DNI, representante legal, teléfonos, dirección y orden' },
      { cat: 'Base de datos', icon: 'bi-arrow-right', text: 'El propietario que ya estaba cargado pasó a la lista nueva' },
      { cat: 'Backend', icon: 'bi-person-plus', text: 'Se pueden agregar, modificar y quitar propietarios de un local' },
      { cat: 'Frontend', icon: 'bi-person-lines-fill', text: 'En la ficha del local, sección «Propietarios / Dueños» para agregarlos, editarlos y quitarlos' },
    ],
  },
  {
    id: 'cobranzas',
    fecha: 'May 2026',
    titulo: 'Cobranzas: cobro de alquiler y mantenimiento',
    subtitulo: 'Registro de pagos, historial, anulación, control y estado de cuenta',
    tags: ['Backend', 'Frontend'],
    color: '#6f42c1',
    icon: 'bi-cash-coin',
    items: [
      { cat: 'Backend', icon: 'bi-cash-coin', text: 'Registrar pagos, ver los movimientos y el estado de cuenta de cada tienda y buscar un recibo por su número' },
      { cat: 'Backend', icon: 'bi-receipt', text: 'Generación de las líneas de deuda por rango de fechas' },
      { cat: 'Backend', icon: 'bi-clipboard-data', text: 'Situación actual por galería, tienda y contrato' },
      { cat: 'Frontend', icon: 'bi-window', text: 'Pantalla de Cobranzas con búsqueda, pagos, indicadores y sus ventanas de detalle' },
      { cat: 'Frontend', icon: 'bi-slash-circle', text: 'Anulación de Recibos con búsqueda y confirmación; Control de Cobranza con filtros' },
      { cat: 'Frontend', icon: 'bi-calendar-range', text: 'Deuda de Alquiler: genera N meses con las fechas desde y hasta calculadas' },
    ],
  },
  {
    id: 'padron',
    fecha: 'May 2026',
    titulo: 'Padrón de Tiendas: alta, cambios, renovación y memorándum',
    subtitulo: 'El padrón completo, unido a la cobranza',
    tags: ['Backend', 'Frontend'],
    color: '#0dcaf0',
    icon: 'bi-shop',
    items: [
      { cat: 'Backend', icon: 'bi-list-ul', text: 'Listar, crear, modificar, eliminar y renovar contratos del padrón' },
      { cat: 'Backend', icon: 'bi-envelope-paper', text: 'Memorándums con número correlativo y vista previa' },
      { cat: 'Frontend', icon: 'bi-table', text: 'Padrón de Tiendas por páginas; Ver Padrón con filtros, tabla y acciones' },
      { cat: 'Frontend', icon: 'bi-journal-text', text: 'Cuenta corriente de alquiler, mantenimiento o ambos, y configuración del memorándum' },
    ],
  },
  {
    id: 'pisos',
    fecha: 'May 2026',
    titulo: 'Pisos del edificio',
    subtitulo: 'Alta de pisos de a uno o por rango, y búsqueda',
    tags: ['Backend', 'Frontend'],
    color: '#20c997',
    icon: 'bi-building',
    items: [
      { cat: 'Backend', icon: 'bi-building', text: 'Crear, modificar y dar de baja pisos, también varios de una vez por rango' },
      { cat: 'Frontend', icon: 'bi-window-stack', text: 'Pantalla de Pisos con creación por rango, selección y ventanas de alta, baja y detalle' },
    ],
  },
  {
    id: 'accesos-panel',
    fecha: 'Apr–May 2026',
    titulo: 'Accesos y seguridad: roles, usuarios y auditoría',
    subtitulo: 'La pantalla para administrar quién entra y qué ve',
    tags: ['Backend', 'Frontend'],
    color: '#dc3545',
    icon: 'bi-key-fill',
    items: [
      { cat: 'Backend', icon: 'bi-shield-lock', text: 'Roles con sus módulos y usuarios (alta, rol y estado) desde una sola sección protegida' },
      { cat: 'Frontend', icon: 'bi-ui-checks', text: 'Tres pestañas: Roles, Usuarios y Auditoría, con contadores arriba' },
      { cat: 'Frontend', icon: 'bi-person-plus', text: 'Crear usuarios, asignar módulos a cada rol y elegir las galerías de cada usuario' },
    ],
  },
  {
    id: 'inquilinos',
    fecha: 'May 2026',
    titulo: 'Inquilinos y clientes',
    subtitulo: 'Los arrendatarios de cada galería',
    tags: ['Backend', 'Frontend'],
    color: '#fd7e14',
    icon: 'bi-person-badge-fill',
    items: [
      { cat: 'Backend', icon: 'bi-person-check', text: 'Alta, cambios y baja de inquilinos; no deja repetir un DNI o RUC en la misma galería' },
      { cat: 'Frontend', icon: 'bi-search', text: 'Lista de inquilinos con buscador y páginas, y ventanas para agregar, editar y eliminar' },
      { cat: 'Frontend', icon: 'bi-shop', text: 'Contratos: se asigna un inquilino a una tienda del padrón con todos sus datos' },
    ],
  },
  {
    id: 'tiendas-base',
    fecha: 'Apr–May 2026',
    titulo: 'Locales comerciales',
    subtitulo: 'Los locales de cada piso y galería',
    tags: ['Backend', 'Frontend'],
    color: '#0d6efd',
    icon: 'bi-shop-window',
    items: [
      { cat: 'Backend', icon: 'bi-shop', text: 'Alta, cambios y baja de locales, cada uno con su piso' },
      { cat: 'Frontend', icon: 'bi-window-stack', text: 'Pantalla de Tiendas con su tabla y ventanas para crear, editar (eligiendo el piso) y eliminar' },
    ],
  },
  {
    id: 'hu3a',
    fecha: '24 Apr – 05 May 2026',
    titulo: 'Usuarios, roles y numeración de memorándums',
    subtitulo: 'Datos iniciales y permisos del ambiente de pruebas',
    tags: ['Base de datos'],
    color: '#fd7e14',
    icon: 'bi-shield-lock-fill',
    items: [
      { cat: 'Base de datos', icon: 'bi-123', text: 'Memorándums numerados solos por año y galería (formato AAAA-NNNNN)' },
      { cat: 'Base de datos', icon: 'bi-box-seam', text: 'Inquilino y tienda de prueba, y permisos mínimos para el ambiente de pruebas' },
      { cat: 'Base de datos', icon: 'bi-person-gear', text: 'Cuentas de administración con acceso completo' },
      { cat: 'Base de datos', icon: 'bi-images', text: 'Íconos del menú del SuperAdmin corregidos y usuarios de Google cargados' },
    ],
  },
  {
    id: 'hu2',
    fecha: '25 Mar 2026',
    titulo: 'Seguridad y control de accesos',
    subtitulo: 'Inicio de sesión seguro, SuperAdmin protegido y auditoría',
    tags: ['Backend', 'Base de datos', 'Tests'],
    color: '#842029',
    icon: 'bi-shield-fill-check',
    items: [
      { cat: 'Base de datos', icon: 'bi-diagram-3', text: 'Reglas de integridad entre los datos; marca de SuperAdmin y de usuario protegido' },
      { cat: 'Base de datos', icon: 'bi-journal-check', text: 'Auditoría de seguridad: los cambios de usuarios, roles y permisos quedan anotados' },
      { cat: 'Backend', icon: 'bi-key', text: 'Inicio de sesión con credencial firmada y contraseñas guardadas con cifrado de una sola vía' },
      { cat: 'Backend', icon: 'bi-door-open', text: 'Ingreso y elección de galería' },
      { cat: 'Tests', icon: 'bi-check2-square', text: 'Pruebas automáticas del inicio de sesión, las contraseñas y Accesos' },
    ],
  },
  {
    id: 'foundation',
    fecha: 'Mar 2026',
    titulo: 'Arranque del proyecto',
    subtitulo: 'La base técnica de la aplicación web',
    tags: ['Backend', 'Frontend', 'Infra'],
    color: '#6c757d',
    icon: 'bi-layers-fill',
    items: [
      { cat: 'Backend', icon: 'bi-server', text: 'Servidor de la aplicación en .NET 10 con SQL Server, organizado por capas' },
      { cat: 'Backend', icon: 'bi-building-lock', text: 'Cada galería ve solo sus datos' },
      { cat: 'Frontend', icon: 'bi-window', text: 'Aplicación web con menú lateral según el rol' },
      { cat: 'Frontend', icon: 'bi-person-lock', text: 'Sesión al entrar y galería elegida antes de trabajar' },
      { cat: 'Infra', icon: 'bi-box', text: 'Instalación en los servidores con Docker' },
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
  'Contratos':    { bg: '#ccfbf1', color: '#0f766e' },
};

const CAT_COLORS = {
  'Backend':      '#0d6efd',
  'Frontend':     '#fd7e14',
  'Base de datos':'#198754',
  'UX':           '#dc3545',
  'Tests':        '#6f42c1',
  'Infra':        '#6c757d',
  'Seguridad':    '#b02a37',
  'Contratos':    '#0d9488',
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
                    <div className="flex-grow-1 text-break" style={{ minWidth: 0 }}>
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
