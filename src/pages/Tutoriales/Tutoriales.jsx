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
      'Para auditar un cobro específico, combina varios filtros simultáneamente (tienda + grupo + rango de fechas).',
      'Usa Exportar CSV para generar reportes offline del período filtrado.',
    ],
    fields: ['Tienda', 'Piso', 'Grupo', 'Fecha desde', 'Fecha hasta', 'Serie', 'Reg', 'Estado'],
    tips: [
      'Un badge "Anulado" en un pago reciente indica que se ejecutó AnularRecibo; el registro permanece para auditoría pero los montos quedan en 0.',
      'La paginación es client-side: todos los datos ya están en memoria — navegar entre páginas es instantáneo sin llamadas adicionales al servidor.',
      'El campo Reg corresponde al número de registro en el padrón; puede diferir del código de tienda si hubo renumeraciones.',
      'Si no ves un pago que acabas de registrar, limpia todos los filtros y recarga — puede estar en una página posterior.',
      'Combina filtros Grupo + Fecha para obtener cierres mensuales por tipo de cobro.',
    ],
  },
  {
    id: 'cobranzas',
    seccion: 'Comprobantes',
    fecha: 'Jul 2026',
    titulo: 'Cobranzas',
    subtitulo: 'Cobrar alquileres o mantenimiento y revisar el estado de cuenta',
    color: '#6f42c1',
    icon: 'bi-cash-coin',
    ruta: '/comprobantes/cobranzas',
    steps: [
      'Accede desde el Padrón (botón COBRANZA en Ver Padrón) para tener la tienda preseleccionada, o desde el menú Comprobantes para buscar desde cero.',
      'Si entras sin tienda preseleccionada, usa el panel de búsqueda inline: escribe código, nombre o Reg y haz clic en la fila.',
      'Selecciona el grupo (Alquiler o Mantenimiento), verifica moneda, monto, concepto y período antes de grabar.',
      'Revisa el panel de indicadores: muestra saldo pendiente, último pago y estado de cuenta resumido.',
      'Para cobros en dólares, ingresa el monto en $ y usa el botón de conversión para calcular el equivalente en soles con el TC del día.',
      'Confirma el recibo generado automáticamente e imprímelo si el inquilino lo solicita.',
    ],
    fields: ['Tienda', 'Grupo', 'Monto', 'Moneda', 'TC', 'Concepto', 'Período', 'DNI', 'Recibo'],
    tips: [
      'No mezcles Alquiler y Mantenimiento en la misma sesión: el estado de cuenta se filtra por grupo y los totales podrían confundirse.',
      'El tipo de cambio se toma del módulo Tipo de Cambio del día; si el indicador muestra "sin TC", sincroniza primero antes de cobrar en dólares.',
      'Tras registrar el pago, Ver Padrón debe mostrar el mes como CANCELADO (fondo blanco); si sigue en rojo PENDIENTE, recarga la página.',
      'Antes de anular un recibo, verifica con el inquilino si el problema es el monto o el período — puede ser más simple emitir un nuevo recibo.',
      'El estado de cuenta combina cargos y cobros en una sola línea por período; si ves saldo en rojo, hay cargos sin cobrar para ese mes.',
    ],
  },
  {
    id: 'deuda-alquiler',
    seccion: 'Comprobantes',
    fecha: 'Jul 2026',
    titulo: 'Deuda de Alquiler',
    subtitulo: 'Generar cargos mensuales de alquiler para una o varias tiendas del padrón',
    color: '#6f42c1',
    icon: 'bi-calendar-plus-fill',
    ruta: '/comprobantes/deuda-alquiler',
    steps: [
      'Selecciona la tienda desde el buscador o ingresa el código directamente; el sistema carga los datos del contrato activo (monto, moneda, piso).',
      'Indica el número de meses a generar (1 a 12) y la fecha Desde; el campo Hasta se calcula automáticamente.',
      'Revisa el resumen antes de confirmar: monto por mes, total de períodos, moneda y fechas de inicio y fin.',
      'Presiona Generar; el sistema crea una línea de deuda por mes en dbo.Movimiento (Op=D) y actualiza CancelaAlquiler en el Padrón a PENDIENTE.',
      'Verifica en Ver Padrón que los meses generados aparezcan en rojo (PENDIENTE) antes de proceder al cobro.',
    ],
    fields: ['Tienda', 'Meses', 'Fecha desde', 'Fecha hasta', 'Monto', 'Moneda', 'Concepto'],
    tips: [
      'Prerequisito: la tienda debe tener un registro activo en el Padrón (Situación = ACTUAL) antes de generar deuda.',
      'Si la tienda paga en dólares y no hay tipo de cambio del día, el sistema usa el último TC conocido — verifícalo en Tipo de Cambio antes de generar.',
      'No generes deuda duplicada: si un mes ya tiene línea PENDIENTE, volver a generarlo crea un doble cargo. Consulta el estado de cuenta primero.',
      'Los cargos generados aparecen en la Cuenta Corriente de la tienda con la fecha de emisión ingresada.',
      'Para generar deuda masiva de mantenimiento (varios inquilinos a la vez), usa el módulo Gastos de Mantenimiento.',
    ],
  },
  {
    id: 'anulacion-recibos',
    seccion: 'Comprobantes',
    fecha: 'Jul 2026',
    titulo: 'Anulación de Recibos',
    subtitulo: 'Buscar, verificar y anular un recibo de cobranza',
    color: '#dc3545',
    icon: 'bi-x-circle-fill',
    ruta: '/comprobantes/anulacion-recibos',
    steps: [
      'Ingresa el número de recibo (ej. CO-00001) en el buscador; el sistema muestra los datos: tienda, fecha, monto, grupo y estado.',
      'Verifica que el recibo no esté ya anulado (badge rojo "Anulado"); intentar anular dos veces devuelve error 400.',
      'Confirma la anulación en el modal que muestra el resumen del recibo a anular.',
      'El sistema marca el movimiento con Estado=0 y revierte los saldos en SituacionActual (ACuenta/SaldoDólares para alquiler, SaldoSoles para mantenimiento).',
      'Nota: la columna CancelaAlquiler/CancelaMantenimiento en el Padrón NO se revierte automáticamente — actualiza la situación desde Ver Padrón si es necesario.',
    ],
    fields: ['Número de recibo', 'Tienda', 'Grupo', 'Fecha', 'Monto', 'Estado'],
    tips: [
      'Solo se pueden anular recibos con Op=CO (cobranza); los egresos (EC) tienen su propio flujo en Egreso de Caja.',
      'La anulación revierte montos a 0 pero el registro permanece en dbo.Movimiento — nunca se borra físicamente para conservar la auditoría.',
      'Si anulas el último pago del mes y Ver Padrón sigue mostrando CANCELADO, el estado del padrón no cambia automáticamente — es una acción manual.',
      'Antes de anular, consulta el estado de cuenta del inquilino para entender el impacto en el saldo pendiente.',
      'Si necesitas anular un recibo de un mes cerrado, coordina con el administrador — puede afectar reportes de cierre ya enviados.',
    ],
  },
  {
    id: 'gastos-mant',
    seccion: 'Comprobantes',
    fecha: 'Jul 2026',
    titulo: 'Gastos de Mantenimiento',
    subtitulo: 'Generación masiva de deudas de mantenimiento por mes y concepto',
    color: '#6c757d',
    icon: 'bi-kanban-fill',
    ruta: '/comprobantes/gastos-mantenimiento',
    steps: [
      'Selecciona mes, año y concepto antes de cargar; el concepto define el tipo de cargo (LUZ, AGUA, ARBITRIOS, etc.).',
      'Usa "Cargar Mes Anterior" para reutilizar los importes del período previo como base; edítalos en las celdas de la tabla.',
      'Edita el monto de cada tienda directamente en la celda; usa flechas arriba/abajo para moverte entre filas, Tab para avanzar columna.',
      'Marca/desmarca tiendas con el checkbox de cada fila o la barra espaciadora; usa el checkbox del encabezado para seleccionar/deseleccionar todas.',
      'El campo MONTO global aplica el mismo importe a todas las tiendas marcadas al presionar Calcular.',
      'Confirma concepto, fecha de emisión y vencimiento, y presiona Generar — el cálculo se aplica automáticamente si hay montos pendientes.',
    ],
    fields: ['Mes', 'Año', 'Concepto', 'Monto global', 'Fecha emisión', 'Fecha vencimiento', 'Selección'],
    tips: [
      'Prerequisito: los conceptos de mantenimiento deben estar en el catálogo (Constantes → Conceptos Egreso) antes de usarlos aquí.',
      'El filtro de búsqueda no afecta la generación: se generan cargos solo para tiendas marcadas, aunque no estén visibles en el resultado filtrado.',
      'Desde Jul 2026, si hay filas marcadas con MONTO pendiente de calcular, el sistema aplica el cálculo automáticamente al presionar Generar.',
      'Actualiza las lecturas de luz desde el módulo Lectura de Luz antes de generar si el concepto es de electricidad.',
      'Si el dropdown Concepto muestra duplicados, actualiza el backend (fix GROUP BY en ObtenerConceptosAsync aplicado en Jun 2026).',
    ],
  },
  {
    id: 'recibos-mantenimiento',
    seccion: 'Comprobantes',
    fecha: 'Jul 2026',
    titulo: 'Recibos de Mantenimiento',
    subtitulo: 'Consulta y cobro de cargos de mantenimiento pendientes por mes',
    color: '#6c757d',
    icon: 'bi-receipt',
    ruta: '/comprobantes/recibos-mantenimiento',
    steps: [
      'Selecciona el mes y año para cargar los cargos de mantenimiento generados; la lista muestra tiendas con deuda pendiente.',
      'Usa el buscador en tiempo real para filtrar por código de tienda, nombre o inquilino.',
      'El contador "X de Y tiendas" muestra cuántas tiendas marcadas hay del total visible.',
      'Marca las tiendas a cobrar y presiona Cobrar Seleccionadas para proceder al registro de pago.',
      'Verifica el resumen del cobro antes de confirmar: monto total, número de tiendas y concepto.',
    ],
    fields: ['Mes', 'Año', 'Tienda', 'Concepto', 'Monto', 'Estado'],
    tips: [
      'Solo aparecen tiendas con cargos PENDIENTES del período seleccionado; si una tienda no aparece, verifica que se haya generado la deuda en Gastos de Mantenimiento.',
      'Puedes cobrar a varias tiendas en un solo lote si tienen el mismo concepto y período.',
      'Si el listado aparece vacío al cambiar de mes, asegúrate de haber generado los cargos del mes correcto primero.',
      'El filtro de búsqueda es compatible con la navegación por teclado: Tab y flechas funcionan sobre la lista filtrada.',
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
      'Selecciona el tipo de documento (Boleta, Factura, etc.) y escribe el número de recibo; el sistema busca automáticamente si ya existe.',
      'Si el recibo no existe, el formulario queda limpio para nuevo ingreso; si existe, se cargan los datos para edición.',
      'Ingresa DNI o nombre del proveedor; presiona Enter en el campo DNI para que el sistema autocomplete el nombre si existe en el catálogo.',
      'Completa concepto, mes, año, monto en soles y/o dólares, y observación.',
      'Grabar crea o actualiza el movimiento (Op=E); Eliminar borra el registro solo si no está en un período cerrado.',
    ],
    fields: ['Documento', 'Recibo', 'Fecha', 'DNI', 'Afiliado', 'Concepto', 'MontoS', 'MontoD', 'Mes', 'Año', 'Obs.'],
    tips: [
      'El recibo debe ser único dentro del mismo tipo de documento — duplicados dan error 409.',
      'Un 404 al buscar el recibo es comportamiento normal si es nuevo; el formulario se limpia automáticamente.',
      'Usa mes numérico de dos dígitos (01-12); mes en texto puede truncarse al guardarse en dbo.Movimiento.',
      'Para modificar un gasto ya registrado: ingresa el mismo número de recibo, el sistema lo carga, edita y Grabar sobreescribe.',
    ],
  },
  {
    id: 'egreso-caja',
    seccion: 'Comprobantes',
    fecha: 'Jul 2026',
    titulo: 'Egreso de Caja',
    subtitulo: 'Registrar, buscar, imprimir y anular un egreso de caja',
    color: '#1e3a5f',
    icon: 'bi-receipt-cutoff',
    ruta: '/comprobantes/egreso-caja',
    steps: [
      'Presiona el botón (...) junto al campo Recibo para habilitarlo; el sistema asigna el correlativo automáticamente si lo dejas en blanco.',
      'Completa fecha, nombre o DNI del beneficiario y concepto. Presiona F2 para abrir el buscador del padrón.',
      'Ingresa monto y moneda; si la moneda es dólares, incluye el tipo de cambio para el equivalente en soles.',
      'Guarda el registro para generar el recibo de caja; la impresión se habilita automáticamente tras guardar.',
      'Revisa nombre, DNI, concepto y monto en letras en la vista previa antes de imprimir.',
      'Para anular, usa el botón Eliminar y confirma; el movimiento queda con Estado=0 (Op=EC).',
    ],
    fields: ['Recibo', 'Fecha', 'Nombre', 'DNI', 'Código tienda', 'Concepto', 'Monto', 'Moneda', 'TC', 'Obs.'],
    tips: [
      'F2 abre el buscador del padrón filtrado por código, nombre o piso — útil cuando el beneficiario es un arrendatario de la galería.',
      'El correlativo de egreso usa la serie "EC"; si necesitas una serie diferente, configúrala en Mantenimiento → Series.',
      'La impresión incluye monto en letras calculado automáticamente; si el monto es 0, el backend rechaza el guardado con error 400.',
      'El recibo se puede reimprimir en cualquier momento buscándolo por número — no es necesario guardarlo de nuevo.',
      'Si anulas por error, el recibo anulado queda en el historial con Estado=0; el correlativo ya no se reutiliza.',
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
      'Si L. Actual < L. Anterior el consumo queda en 0 (medidor reseteado o error de lectura); corrígelo antes de guardar.',
      'El factor debe configurarse antes de revisar los importes; cada cambio recalcula toda la tabla.',
      'Los datos guardados quedan en dbo.Padron; L. Actual de este mes pasa a ser L. Anterior el siguiente.',
      'Si una tienda no aparece en la lista, verifica que tenga Situación = ACTUAL en el Padrón.',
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
      'La renovación crea un registro nuevo — no sobrescribe el contrato anterior; el historial queda intacto.',
      'El Pago Mensual de la asignación tiene prioridad sobre el valor del catálogo de tiendas.',
      'Si Ver Padrón muestra un mes en rojo (PENDIENTE) que ya fue pagado, verifica el grupo: puede ser Mantenimiento pendiente y Alquiler cancelado, o viceversa.',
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
      'Si el sistema muestra "sin TC" al cobrar en dólares, sincroniza el tipo de cambio primero desde este módulo.',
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
      'El Pago Mensual de la asignación tiene prioridad sobre el valor del catálogo cuando se genera deuda de alquiler.',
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
  {
    id: 'memorandum',
    seccion: 'Clientes',
    fecha: 'Jul 2026',
    titulo: 'Memorándum',
    subtitulo: 'Generar e imprimir carta de notificación de deuda para inquilinos',
    color: '#842029',
    icon: 'bi-envelope-paper-fill',
    ruta: '/clientes/memorandum',
    steps: [
      'Accede desde Ver Padrón (botón Memorándum en la ficha del inquilino) o desde el menú Clientes → Memorándum.',
      'Selecciona la tienda; el sistema carga automáticamente el nombre del inquilino, Rep. Legal, RUC y monto de deuda pendiente.',
      'Revisa los datos del encabezado: fecha, número de memorándum, número de tienda y nombre del inquilino.',
      'Ajusta el cuerpo del memorándum si es necesario (conceptos de deuda, período, observaciones).',
      'Presiona Imprimir para generar el PDF; el documento se abre en una nueva pestaña lista para imprimir o descargar.',
    ],
    fields: ['Tienda', 'Inquilino', 'RUC', 'Rep. Legal', 'Deuda S/.', 'Deuda $', 'Período', 'Observaciones'],
    tips: [
      'Prerequisito: la tienda debe tener un padrón activo (Situación = ACTUAL) y al menos una deuda PENDIENTE para que el memorándum muestre saldo.',
      'El número de memorándum se asigna automáticamente en secuencia; anota el número para referencia en seguimiento de cobranza.',
      'Si el nombre del inquilino o RUC está desactualizado, corrígelo primero en Clientes → Inquilinos y luego genera el memorándum.',
      'Puedes generar un memorándum aunque el saldo sea 0 para formalizar notificaciones administrativas (por ejemplo, de vencimiento de contrato).',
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
      'El botón de actualizar recarga sin cambiar el grupo seleccionado.',
      'Para saber si un deudor tiene deuda mixta (alquiler + mantenimiento), selecciona "Todos" y verifica ambas columnas de monto.',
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

  // ── Finanzas ─────────────────────────────────────────────────────────────────
  {
    id: 'impuestos-arrendamiento',
    seccion: 'Finanzas',
    fecha: 'Jul 2026',
    titulo: 'Impuestos y Arrendamiento SUNAT',
    subtitulo: 'Períodos, cálculo de IGV/Renta y declaración mensual de arrendamiento',
    color: '#0d6efd',
    icon: 'bi-graph-up-arrow',
    ruta: '/finanzas/impuestos',
    steps: [
      'Ve a Finanzas → Impuestos y verifica que las constantes estén configuradas: PorcentajeIGV (18%), PorcentajeRenta y UIT.',
      'Crea un Período (mes + año) en el panel de Períodos; el estado inicial es ABIERTO.',
      'Con el período seleccionado, presiona Generar Arrendamiento; el sistema calcula IGV, Renta y Monto Neto por tienda desde los movimientos de alquiler del mes.',
      'Revisa la tabla de arrendamiento generada: MontoBruto, IGV, MontoNeto e ImpuestoRenta por tienda.',
      'Ajusta o regenera si hay tiendas faltantes (el sistema aplica Estado=1 para incluir solo pagos activos).',
      'Cuando el período es correcto, ciérralo con el botón Cerrar Período para congelarlo y evitar modificaciones.',
    ],
    fields: ['Período', 'Tienda', 'MontoBruto', 'IGV', 'MontoNeto', 'ImpuestoRenta', 'Estado'],
    tips: [
      'Prerequisito: configura las Constantes de Impuesto (IGV, Renta) antes de generar el primer período; sin ellas el cálculo usa 0%.',
      'El cálculo agrupa por tienda (no por piso): si un inquilino ocupa varios pisos, los montos se suman en una sola fila.',
      'Si al generar aparece error de clave única, regenera — el sistema limpia el cálculo previo antes de insertar.',
      'El período CERRADO no se puede volver a generar; verifica la tabla antes de cerrarlo.',
      'La columna ImpuestoRenta es el monto a declarar en PDT 616 para la galería como agente de retención.',
    ],
  },

  // ── Seguridad ────────────────────────────────────────────────────────────────
  {
    id: 'accesos',
    seccion: 'Seguridad',
    fecha: 'Jul 2026',
    titulo: 'Accesos y Seguridad',
    subtitulo: 'Roles, usuarios, permisos y auditoría del sistema',
    color: '#842029',
    icon: 'bi-shield-fill-check',
    ruta: '/accesos',
    steps: [
      'Crea usuarios con email, contraseña y rol inicial; asigna la galería correspondiente desde el selector de empresa.',
      'Administra permisos desde la pestaña Roles: activa o desactiva módulos por rol con los toggles de la tabla de permisos.',
      'Al modificar permisos de un rol, los cambios se sincronizan automáticamente para todos los usuarios con ese rol activo.',
      'Revisa la pestaña Auditoría para identificar logins, accesos denegados y cambios críticos con timestamp e IP.',
      'Para cambiar el rol de un usuario, edita el usuario y selecciona el nuevo rol; los permisos se actualizan al siguiente login.',
      'Mantén protegidas las cuentas SuperAdmin; solo el administrador principal debe tener ese flag.',
    ],
    fields: ['Email', 'Rol', 'Estado', 'Galería', 'Módulos', 'Auditoría'],
    tips: [
      'Los cambios de permisos de rol se reflejan inmediatamente para usuarios con sesión activa en la próxima verificación de ruta.',
      'Los cambios críticos quedan registrados en auditoría con timestamp y IP — útil para detectar accesos no autorizados.',
      'La cuenta SuperAdmin puede ver todas las galerías del sistema; no la compartas ni la uses para trabajo diario.',
      'Si un usuario reporta "Acceso Denegado" en un módulo que debería tener, verifica el rol asignado y los permisos del rol desde esta pantalla.',
    ],
  },
];

const SECCIONES = [
  { id: 'Comprobantes', icon: 'bi-receipt-cutoff', color: '#1e3a5f' },
  { id: 'Mantenimiento', icon: 'bi-tools', color: '#198754' },
  { id: 'Clientes', icon: 'bi-people-fill', color: '#6f42c1' },
  { id: 'Reportes', icon: 'bi-bar-chart-fill', color: '#dc3545' },
  { id: 'Finanzas', icon: 'bi-graph-up-arrow', color: '#0d6efd' },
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
              {TUTORIALS.length} guías rápidas — Mar–Ago 2026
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
