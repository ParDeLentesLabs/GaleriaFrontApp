// Contenido de ayuda contextual por submódulo
// Campos nuevos: icono, color, resumen, pasos[], tips[], errores[]
// Campos legacy (backward-compat): finalidad, queHacerDespues[], reporte, pasoAPaso[]

export const AYUDA = {

  // ─── CONTRATOS / ASIGNACIONES ────────────────────────────────────────────────

  'contratos': {
    titulo: 'Contratos de Tienda',
    icono: 'bi-file-earmark-text',
    color: 'primary',
    resumen: 'Gestiona los contratos de alquiler entre inquilinos y tiendas de la galería.',
    finalidad:
      'Registrar y administrar los contratos de arrendamiento de cada tienda. ' +
      'Permite vincular un inquilino con una tienda, definir fechas, monto mensual y condiciones.',
    pasos: [
      { titulo: 'Nuevo Contrato', desc: 'Clic en "Nuevo Contrato". Usa el catálogo de tiendas para autocompletar datos.', icono: 'bi-plus-circle',
        imagen: '/tutoriales/clientes/asignaciones-01.webp',
        ratio: 1.784,
        senales: [
          'Busca por nombre, tienda, DNI o RUC.',
          'Filtra por piso.',
          '«Nuevo Contrato» arma un contrato: elige tienda, inquilino, importe y plazo.',
          'El piso.',
          'La tienda con su inquilino.',
          'Y el metraje del local.',
        ],
      },
      { titulo: 'Seleccionar Tienda', desc: 'Filtra por código, nombre o piso. Las tiendas con ● ya tienen contrato activo.', icono: 'bi-shop' },
      { titulo: 'Seleccionar Inquilino', desc: 'Elige el inquilino del listado para autocompletar RUC, DNI y contacto.', icono: 'bi-person' },
      { titulo: 'Definir Fechas', desc: 'Ingresa fecha inicio + meses → la fecha fin se calcula sola. O ingresa inicio + fin → se calculan los meses.', icono: 'bi-calendar-range' },
      { titulo: 'Guardar', desc: 'Revisa los datos y guarda. El contrato queda en estado ACTUAL.', icono: 'bi-floppy' },
    ],
    tips: [
      'Si la tienda aparece con ●, tiene un contrato activo previo. Verifica que haya finalizado.',
      'El metraje, piso y partida electrónica se cargan solos al seleccionar la tienda del catálogo.',
      'El carnet extra y datos de contacto se cargan al seleccionar el inquilino.',
      'Puedes buscar inquilinos por RUC o DNI usando el botón de búsqueda en el padrón.',
      'Renovar (botón verde con flechas): crea el contrato nuevo con su propio Reg, que empieza cuando termina el actual, con el mismo plazo y pago (se pueden cambiar). Genera sus cuotas, deja el contrato nuevo ACTUAL y el anterior VENCIDO; lo que deba el anterior se le sigue cobrando.',
      'Solo se renueva el último contrato de la tienda, y una sola vez: si ya se renovó, el sistema dice cuál es el contrato nuevo.',
      'Historial (botón con reloj): todos los contratos del cliente (por DNI, RUC o ficha) y los de su tienda, con su saldo, de qué contrato viene cada renovación y los memorándums que se le enviaron.',
    ],
    errores: [
      'No dejes la situación en VENCIDO si el contrato sigue vigente — actualiza la fecha fin.',
      'Verifica que el RUC tenga 11 dígitos y el DNI 8 dígitos exactos.',
    ],
    queHacerDespues: [
      'Ir a Comprobantes → Deuda de Alquiler para generar el primer recibo.',
      'Verificar en Ver Padrón que la tienda aparece con el inquilino correcto.',
    ],
    reporte: 'Reportes → Ocupación | Reportes → Ventas',
    pasoAPaso: [
      'Clic en "Nuevo Contrato".',
      'Seleccionar la tienda del catálogo.',
      'Seleccionar el inquilino.',
      'Definir fechas y monto mensual.',
      'Guardar.',
    ],
  },

  'asignaciones': {
    titulo: 'Contratos de Tienda',
    icono: 'bi-file-earmark-text',
    color: 'primary',
    resumen: 'Gestiona los contratos de arrendamiento entre inquilinos y tiendas.',
    finalidad: 'Registrar y administrar contratos de arrendamiento vinculando inquilinos con tiendas.',
    pasos: [
      { titulo: 'Nuevo Contrato', desc: 'Clic en "Nuevo Contrato". Selecciona tienda e inquilino del catálogo.', icono: 'bi-plus-circle',
        imagen: '/tutoriales/clientes/asignaciones-01.webp',
        ratio: 1.784,
        senales: [
          'Busca por nombre, tienda, DNI o RUC.',
          'Filtra por piso.',
          '«Nuevo Contrato» arma un contrato: elige tienda, inquilino, importe y plazo.',
          'El piso.',
          'La tienda con su inquilino.',
          'Y el metraje del local.',
        ],
      },
      { titulo: 'Fechas y condiciones', desc: 'Ingresa fecha inicio y meses para calcular la fecha fin automáticamente.', icono: 'bi-calendar-range' },
      { titulo: 'Guardar', desc: 'Revisa y guarda. El contrato queda en estado ACTUAL.', icono: 'bi-floppy' },
    ],
    tips: ['Las tiendas con ● ya tienen contrato activo.', 'El sistema calcula los meses automáticamente.'],
    errores: [],
    queHacerDespues: ['Ir a Deuda Alquiler para generar el primer recibo.'],
    reporte: 'Reportes → Ocupación',
    pasoAPaso: ['Clic en Nuevo Contrato.', 'Seleccionar tienda e inquilino.', 'Definir fechas y monto.', 'Guardar.'],
  },

  // ─── COMPROBANTES ────────────────────────────────────────────────────────────

  'deuda-alquiler': {
    titulo: 'Deuda de Alquiler',
    icono: 'bi-house-door',
    color: 'primary',
    resumen: 'Genera, corrige y elimina las cuotas de alquiler de un contrato.',
    finalidad:
      'Armar el cronograma de cuotas de alquiler de un contrato (una por mes) y corregirlo mientras no se cobre: ' +
      'cambio de renta o de moneda, importe mal digitado, mes de gracia o baja anticipada. ' +
      'El alta y la renovación del contrato ya generan sus cuotas; aquí se completan o se corrigen.',
    pasos: [
      { titulo: 'Buscar el contrato', desc: 'Clic en "Buscar Tienda" y elige la fila del contrato (tienda y Reg). Solo salen los contratos activos.', icono: 'bi-search',
        imagen: '/tutoriales/comprobantes/deuda-alquiler-01.webp',
        ratio: 2.08,
        senales: [
          '«Buscar Tienda» abre el listado para elegir a quien se le genera la deuda.',
          'Una vez elegida, la pantalla arma la grilla con los meses a cobrar y sus importes.',
        ],
      },
      { titulo: 'Revisar las cuotas ya generadas', desc: 'Aparecen con su estado: pendiente, pago a cuenta, con descuento o cobrada.', icono: 'bi-list-check' },
      { titulo: 'Corregir o eliminar pendientes', desc: 'En las pendientes se cambia el importe, la moneda o el vencimiento y se pulsa "Guardar cambios"; o se marcan y se pulsa "Eliminar".', icono: 'bi-pencil-square' },
      { titulo: 'Generar meses que faltan', desc: 'Ajusta Desde y N° de meses, pulsa "Generar Deuda", revisa las líneas y "Guardar Deudas".', icono: 'bi-file-earmark-plus' },
    ],
    tips: [
      'Los meses que ya tienen cuota en el contrato no se vuelven a generar: se corrigen en "Cuotas ya generadas".',
      'Un contrato que empieza el 29, 30 o 31 tiene su cuota de febrero con vencimiento el último día del mes.',
      '"Eliminar Linea" quita la línea elegida: haz clic en la fila primero.',
      'Solo se generan cuotas dentro del período del contrato: para ampliar el plazo se renueva el contrato.',
    ],
    errores: [
      'Una cuota con pagos a cuenta o con descuento no se corrige ni se elimina: primero se anula el cobro o se quita el descuento.',
      'Si el contrato está dado de baja, no se le generan cuotas.',
      'Si el monto está en 0, el contrato no tiene pago mensual configurado.',
    ],
    queHacerDespues: [
      'Ir a Cobranzas para registrar el pago de las cuotas.',
      'Consultar Cuenta Corriente para ver el saldo del inquilino.',
    ],
    reporte: 'Reportes → Deudores | Reportes → Detalle de Ingresos',
    pasoAPaso: [
      'Buscar el contrato con "Buscar Tienda".',
      'Revisar las cuotas ya generadas y corregir o eliminar las pendientes que haga falta.',
      'Para los meses que faltan: ajustar Desde y N° de meses y pulsar "Generar Deuda".',
      'Revisar las líneas y pulsar "Guardar Deudas".',
    ],
  },

  'gastos-mantenimiento': {
    titulo: 'Gastos de Mantenimiento',
    icono: 'bi-tools',
    color: 'warning',
    resumen: 'Genera la deuda de mantenimiento del mes a las tiendas del padrón, como el formulario de FoxPro.',
    finalidad:
      'Cargar a cada tienda activa del padrón la deuda del mes de un concepto del grupo MANTENIMIENTO. ' +
      'La grilla dice, tienda por tienda, si ya tiene la deuda del mes, con su recibo y si se cobró.',
    pasos: [
      { titulo: 'Elegir concepto y período', desc: 'En el panel derecho: concepto (con su código), mes, año y las fechas de vencimiento, emisión y lectura hasta. La grilla se actualiza sola.', icono: 'bi-calendar-check',
        imagen: '/tutoriales/comprobantes/gastos-mantenimiento-01.webp',
        ratio: 2.08,
        senales: [
          'Busca una tienda concreta, o dejalo vacio para ver todas.',
          'El concepto que vas a generar: agua, energia o mantenimiento.',
          'El mes al que se carga.',
          'Los botones filtran entre todas las tiendas y las que aun no tienen la deuda del mes.',
          'El piso.',
          'El nombre del inquilino.',
          'Y el metraje, que es lo que multiplica la tarifa.',
        ],
      },
      { titulo: 'Poner los montos', desc: 'Escribir el monto en la columna celeste, o elegir "Por Monto" o "Por Metro Cuadrado", escribir el MONTO y pulsar "Calcular". "Cargar Datos del Mes Anterior" trae los montos con que se generó el mes pasado.', icono: 'bi-cash-stack' },
      { titulo: 'Marcar y generar', desc: 'Se generan las tiendas marcadas (X) que tienen monto y todavía no tienen la deuda del mes. "Generar Deuda" muestra el resumen y pide escribir el período para confirmar.', icono: 'bi-gear' },
    ],
    tips: [
      'Al abrir, todas las tiendas sin la deuda del mes quedan marcadas. La barra espaciadora sobre la columna Marca pone o quita la X.',
      '"Calcular", "Marcar Todo" y "Desmarcar Todo" actúan sobre las tiendas a la vista: con el buscador o las pestañas se trabaja por piso o por grupo.',
      'Por Metro Cuadrado: monto × metraje de cada tienda, hacia arriba a soles enteros.',
      'La pestaña "Sin monto" muestra las marcadas que todavía no tienen monto y no se generarían.',
      'Las tiendas libres en el padrón no generan deuda.',
      'Solo aparecen conceptos de cobro del grupo MANTENIMIENTO; el mantenimiento se genera con E006, como el sistema anterior. Un mes generado antes con VA002 cuenta como generado y no se cobra dos veces.',
      'El selector de concepto muestra el código porque hay conceptos con el mismo nombre, y el control de duplicados va por código.',
    ],
    errores: [
      'Una tienda que ya tiene la deuda del concepto en ese mes se omite: el aviso dice cuántas se generaron y cuántas se omitieron.',
      'Cambiar de período o de concepto con montos o marcas sin generar pide confirmación: esos cambios se pierden.',
      'Si otra persona está generando el mismo concepto y mes, esperar a que termine y volver a intentar.',
    ],
    queHacerDespues: [
      'Ir a Cobranzas para registrar el cobro: la deuda aparece ahí con su recibo.',
      'Consultar Reportes → Deudas Mantenimiento ("Ver Deudas") para verificar lo generado.',
    ],
    reporte: 'Reportes → Deudas Mantenimiento | Reportes → Detalle de Ingresos',
    pasoAPaso: [
      'Elegir el concepto, el mes y el año en el panel derecho, y revisar las fechas.',
      'Poner los montos: escribirlos en la columna celeste, usar "Calcular" o "Cargar Datos del Mes Anterior".',
      'Quitar la X (barra espaciadora) a las tiendas que no deben generar.',
      'Revisar la pestaña "Sin monto" y el resumen del panel.',
      'Pulsar "Generar Deuda", revisar el resumen y escribir el período para confirmar.',
    ],
  },

  'cobranzas': {
    titulo: 'Cobranzas',
    icono: 'bi-cash-coin',
    color: 'success',
    resumen: 'Registra los pagos de alquiler, mantenimiento y otros conceptos de cada tienda.',
    finalidad:
      'Registrar el pago de deudas pendientes de una tienda. ' +
      'Es el módulo central del flujo de cobranza mensual — aquí se "cobra" lo que fue generado en Deudas.',
    pasos: [
      { titulo: 'Buscar tienda', desc: 'Ingresa el código de la tienda o búscala por nombre.', icono: 'bi-search',
        imagen: '/tutoriales/comprobantes/cobranza-01.webp',
        ratio: 2.08,
        senales: [
          'Si vas a reimprimir un recibo ya emitido, escribe su numero aqui.',
          'Para cobrar, filtra por codigo de tienda, nombre del inquilino, numero de registro o nivel.',
          'Reimprimir saca otra copia del recibo que pusiste arriba.',
          'El Reg. es el numero del contrato.',
          'El inquilino al que vas a cobrar.',
          'Y su nivel. Haz clic en la fila para entrar a cobrarle.',
        ],
      },
      { titulo: 'Ver deudas pendientes', desc: 'El sistema muestra todas las deudas pendientes de esa tienda por concepto.', icono: 'bi-list-check' },
      { titulo: 'Seleccionar a cobrar', desc: 'Marca las deudas que el inquilino pagará en esta visita.', icono: 'bi-check-square' },
      { titulo: 'Ingresar monto', desc: 'Ingresa el monto recibido. El sistema calcula el vuelto o saldo automáticamente.', icono: 'bi-calculator' },
      { titulo: 'Guardar y emitir recibo', desc: 'Guarda la cobranza. Se genera el recibo que puedes imprimir.', icono: 'bi-printer' },
    ],
    tips: [
      'Puedes cobrar múltiples conceptos en una sola visita (alquiler + mantenimiento + energía).',
      'Si el inquilino paga parcialmente, el sistema registra el saldo pendiente.',
      'El recibo generado puede imprimirse directamente desde el sistema.',
      'Revisa siempre la Cuenta Corriente antes de cobrar para ver si hay saldos previos.',
    ],
    errores: [
      'No cierres la ventana antes de guardar — el pago no queda registrado hasta hacer clic en Guardar.',
      'Si el monto ingresado es mayor al total, el sistema registra un saldo a favor (crédito).',
    ],
    queHacerDespues: [
      'Imprimir el recibo para el inquilino.',
      'Verificar en Cuenta Corriente que el saldo quede en 0 o positivo.',
      'Al final del día, revisar Reportes → Movimiento de Caja.',
    ],
    reporte: 'Reportes → Movimiento de Caja | Reportes → Detalle de Ingresos | Reportes → Recibos',
    pasoAPaso: [
      'Buscar la tienda por código o nombre.',
      'Seleccionar las deudas a cobrar en esta visita.',
      'Ingresar el monto recibido.',
      'Guardar y emitir el recibo.',
    ],
  },

  'deuda-energia-electrica': {
    titulo: 'Cálculo de Consumo de Energía Eléctrica',
    icono: 'bi-lightning-charge',
    color: 'warning',
    resumen: 'Lecturas de los medidores de luz, el consumo de cada tienda y la deuda del mes, como en el sistema anterior.',
    finalidad:
      'Llevar las lecturas de los medidores de un mes al siguiente y cargar a cada inquilino su consumo: la diferencia ' +
      'entre la L. Actual y la L. Anterior (kW) por el factor (S/ por kW), redondeada hacia arriba a soles enteros.',
    pasos: [
      { titulo: '1. Lectura manual', desc: 'Escribe la lectura de cada medidor en la columna Lect. Manual (o en Mantenimiento → Impresión de Lectura de Luz). Se guarda al salir de la casilla.', icono: 'bi-pencil',
        imagen: '/tutoriales/comprobantes/deuda-energia-01.webp',
        ratio: 2.08,
        senales: [
          'Busca una tienda concreta, o dejalo vacio para trabajar con todas.',
          'El factor de luz: cuantos soles vale cada kW. Sale de Constantes.',
          'El mes que vas a cobrar.',
          'Los botones filtran: todas las tiendas, o solo las que aun no tienen lectura anotada.',
          'La lectura anterior, que trae el sistema del mes pasado.',
          'La lectura actual, que es la que anotaste en la hoja.',
          'Y el consumo que sale de restar una de otra.',
        ],
      },
      { titulo: '2. Actual → Anterior', desc: 'Convertir Lectura Actual en Lectura Anterior: la L. Actual pasa a L. Anterior y queda en cero. Solo toca las tiendas que tienen L. Actual.', icono: 'bi-arrow-left' },
      { titulo: '3. Manual → Actual', desc: 'Convertir Lectura Manual en Lectura Actual: la lectura manual pasa a L. Actual, se calcula el consumo y queda en el historial del mes.', icono: 'bi-arrow-right' },
      { titulo: 'Generar Deuda', desc: 'Revisa factor, mes, año y fechas en el panel derecho y genera escribiendo el período. Solo tiendas marcadas, con consumo y no libres.', icono: 'bi-gear' },
    ],
    tips: [
      'Todas las tiendas empiezan marcadas: la barra espaciadora en la columna Marca (o un clic) las marca o desmarca.',
      'Imprimir Lectura saca la hoja para leer los medidores; Lectura de Medidores, el consumo en kW de las marcadas.',
      '"Redondear" sube el consumo a soles enteros, como el sistema anterior; desactivado, va con céntimos.',
      'La columna Deuda muestra las tiendas que ya tienen la deuda del mes con su importe: al generar se omiten.',
      'La L. Anterior y la L. Actual se pueden corregir a mano; el consumo se recalcula al momento.',
    ],
    errores: [
      'Repetir el paso 2 no borra lecturas: solo convierte las tiendas que todavía tienen L. Actual.',
      'Si el paso 3 avisa que falta el paso 2, primero pase la L. Actual a L. Anterior.',
      'Genere la deuda del mes antes de volver a hacer el paso 2: después, ese consumo ya no se puede generar.',
    ],
    queHacerDespues: [
      'Ir a Cobranzas para cobrar el consumo de energía.',
      'Revisar Reportes → Deudas de Mantenimiento.',
    ],
    reporte: 'Reportes → Deudas de Mantenimiento',
    pasoAPaso: [
      'Imprimir Lectura y anotar la lectura de cada medidor.',
      'Escribir las lecturas en la columna Lect. Manual.',
      'Convertir Lectura Actual en Lectura Anterior (paso 2).',
      'Convertir Lectura Manual en Lectura Actual (paso 3).',
      'Revisar factor, mes, año y fechas, y Generar Deuda escribiendo el período.',
    ],
  },

  'deuda-agua': {
    titulo: 'Deuda de Agua',
    icono: 'bi-droplet',
    color: 'info',
    resumen: 'Registra la lectura de los medidores de agua y genera el cobro del consumo del mes.',
    finalidad:
      'Tomar la lectura del medidor de agua de cada tienda, calcular el consumo (m³) contra la lectura anterior ' +
      'y generar la deuda del mes multiplicando ese consumo por el factor (S/ por m³).',
    pasos: [
      { titulo: 'Fijar el factor', desc: 'Escribe en el toolbar el precio en soles por m³. Es el mismo con el que se guardan las lecturas y con el que se calcula el recibo.', icono: 'bi-currency-dollar',
        imagen: '/tutoriales/comprobantes/deuda-agua-01.webp',
        ratio: 1.909,
        senales: [
          'Elige el servicio: aqui va Agua.',
          'El factor con el que se convierte el consumo en soles.',
          '«Generar Deuda» crea el cargo para las tiendas con lectura.',
          'La tienda.',
          'Su piso.',
          'Y el socio al que se le carga.',
        ],
      },
      { titulo: 'Ingresar lecturas', desc: 'Escribe la lectura del medidor en la columna Lect. Manual. La pantalla muestra el consumo y el importe estimado de cada tienda.', icono: 'bi-speedometer2' },
      { titulo: 'Guardar lecturas', desc: 'Al guardar, la L. Actual pasa a L. Anterior y la lectura nueva queda como L. Actual.', icono: 'bi-floppy' },
      { titulo: 'Generar deuda', desc: 'Elige mes, año y fechas, y genera el cargo para las tiendas marcadas con consumo.', icono: 'bi-file-earmark-plus' },
    ],
    tips: [
      'Solo se guardan y se cobran las tiendas marcadas; desmarca la que no quieras incluir.',
      'Deja la celda vacía si no tomaste la lectura: un 0 no se guarda, porque dejaría el medidor en cero.',
      'El mismo combo de arriba cambia entre Agua y Energía Eléctrica: es la misma pantalla.',
    ],
    errores: [
      'Si la lectura nueva es menor que la actual, el consumo se toma como 0 — revisa la lectura antes de guardar.',
      'No generes el mismo mes dos veces: el sistema salta las tiendas que ya lo tienen y avisa que no generó nada.',
    ],
    queHacerDespues: [
      'Ir a Cobranzas para cobrar el consumo de agua.',
      'Imprimir la hoja de lecturas para el archivo o para el inquilino.',
    ],
    reporte: 'Reportes → Deudas de Mantenimiento',
    pasoAPaso: [
      'Abrir Deuda de Agua.',
      'Escribir el factor (S/ por m³) del mes.',
      'Ingresar la lectura de cada medidor en Lect. Manual.',
      'Guardar Lecturas y verificar consumo e importe.',
      'Generar Deuda con el mes, año y fechas del período.',
    ],
  },

  'cta-cte': {
    titulo: 'Cuenta Corriente',
    icono: 'bi-journal-bookmark',
    color: 'secondary',
    resumen: 'Consulta los cargos, pagos y descuentos de una tienda y su saldo por moneda.',
    finalidad:
      'Ver el estado de cuenta de una tienda: cargos emitidos (alquiler, mantenimiento, luz, agua), pagos recibidos ' +
      'y descuentos, con el saldo acumulado. Incluye todos los contratos de la tienda. El botón Deudores lista las ' +
      'tiendas con saldo pendiente.',
    pasos: [
      { titulo: 'Buscar tienda', desc: 'Pulsa la lupa y elige la tienda en la lista.', icono: 'bi-search',
        imagen: '/tutoriales/comprobantes/cta-cte-01.webp',
        ratio: 2.08,
        senales: [
          'Elige la tienda cuyo estado de cuenta quieres ver.',
          'El rango de fechas, si quieres acotarlo.',
          'Y hasta que fecha.',
          '«Ver Cta. Cte.» arma el estado de cuenta: lo que se le cargo, lo que pago y el saldo.',
        ],
      },
      { titulo: 'Elegir el tipo', desc: 'Alquiler, Mantenimiento o Ambos.', icono: 'bi-ui-radios' },
      { titulo: 'Ver Cta. Cte.', desc: 'Salen los movimientos por fecha, con el saldo acumulado de cada moneda.', icono: 'bi-list-ul' },
      { titulo: 'Revisar los totales', desc: 'Al pie: cargos, pagos, descuentos y saldo, uno por moneda (soles y dólares no se suman).', icono: 'bi-calculator' },
    ],
    tips: [
      'Saldo positivo (rojo): el inquilino debe ese importe. Saldo negativo (verde): tiene saldo a favor.',
      'Un contrato de alquiler en dólares y su mantenimiento en soles se muestran con saldos separados.',
      'El descuento por inicio de contrato aparece como una línea «Descuento»; el cargo se ve con su importe original.',
      'Úsala para resolver dudas con el inquilino: muestra el historial completo.',
    ],
    errores: [],
    queHacerDespues: ['Si hay saldo pendiente, registrar el pago en Cobranza.'],
    reporte: 'Esta pantalla es el reporte de cuenta corriente (con exportación a Excel).',
    pasoAPaso: ['Buscar la tienda.', 'Elegir el tipo.', 'Ver Cta. Cte. y revisar el saldo de cada moneda.'],
  },

  'anulacion-recibos': {
    titulo: 'Anulación de Recibos',
    icono: 'bi-x-circle',
    color: 'danger',
    resumen: 'Anula recibos emitidos por error para corregir cobros indebidos.',
    finalidad:
      'Anular comprobantes de cobro emitidos incorrectamente. ' +
      'La anulación revierte el pago y deja la deuda pendiente nuevamente.',
    pasos: [
      { titulo: 'Buscar recibo', desc: 'Escribe el número completo (CO-00068) o solo el número (68), o busca por tienda, piso o cliente.', icono: 'bi-search',
        imagen: '/tutoriales/comprobantes/anulacion-recibos-01.webp',
        ratio: 2.08,
        senales: [
          'Si tienes el numero del recibo, escribelo aqui: vale el corto (68) o el largo (CO-00068).',
          'Tambien puedes llegar por codigo de tienda.',
          'O por piso.',
          'Buscar trae el recibo para revisarlo antes de anularlo.',
        ],
      },
      { titulo: 'Verificar datos', desc: 'Confirma que es el recibo correcto antes de anular.', icono: 'bi-eye' },
      { titulo: 'Anular', desc: 'Clic en "Anular". El sistema pedirá confirmación. La deuda vuelve a estado pendiente.', icono: 'bi-x-circle' },
    ],
    tips: [
      'Antes de anular puedes reimprimir el recibo para adjuntarlo al sustento: sale marcado como REIMPRESIÓN.',
      'Al anular, la cuota vuelve a quedar pendiente y el recibo queda marcado como ANULADO con su fecha.',
      'Después de anular, puedes emitir el recibo correcto desde Cobranzas.',
    ],
    errores: ['No anules recibos que ya fueron conciliados con el banco — consulta al administrador.'],
    queHacerDespues: ['Emitir el nuevo recibo correcto desde Cobranzas.'],
    reporte: 'Reportes → Recibos Anulados',
    pasoAPaso: ['Buscar el recibo a anular.', 'Verificar que sea el correcto.', 'Confirmar la anulación.'],
  },

  'egreso-caja': {
    titulo: 'Egreso de Caja',
    icono: 'bi-cash-stack',
    color: 'danger',
    resumen: 'Registra salidas de dinero de caja como pagos a proveedores o gastos operativos.',
    finalidad:
      'Registrar salidas de dinero de caja: pagos a proveedores, gastos operativos, servicios, etc. ' +
      'Cada egreso queda asociado a un concepto contable para el control financiero.',
    pasos: [
      { titulo: 'Seleccionar concepto', desc: 'Elige el concepto de egreso del desplegable (proveedor, servicio, etc.).', icono: 'bi-tags',
        imagen: '/tutoriales/comprobantes/egreso-caja-01.webp',
        ratio: 2.08,
        senales: [
          'El numero del egreso, que el sistema propone solo.',
          'La fecha del pago.',
          'A quien se le paga. F2 abre la busqueda por nombre.',
          'Los tres puntos abren el mantenimiento de conceptos, por si hay que dar de alta uno nuevo.',
        ],
      },
      { titulo: 'Ingresar monto', desc: 'Escribe el monto en soles. Agrega observaciones si es necesario.', icono: 'bi-cash' },
      { titulo: 'Guardar', desc: 'Clic en Guardar. El egreso queda registrado en el movimiento de caja del día.', icono: 'bi-floppy' },
    ],
    tips: [
      'Los conceptos de egreso se configuran en Mantenimiento → Plan de Cuentas.',
      'Guarda el comprobante físico del gasto para respaldo.',
    ],
    errores: ['No registres egresos sin comprobante físico de respaldo.'],
    queHacerDespues: [
      'Consultar Reportes → Egreso de Caja para cuadrar los movimientos del día.',
      'Verificar Reportes → Movimiento de Caja para el balance diario.',
    ],
    reporte: 'Reportes → Egreso de Caja | Reportes → Movimiento de Caja',
    pasoAPaso: ['Seleccionar concepto de egreso.', 'Ingresar monto.', 'Agregar observaciones.', 'Guardar.'],
  },

  'descuentos': {
    titulo: 'Descuentos',
    icono: 'bi-percent',
    color: 'info',
    resumen: 'Descuenta del mantenimiento los días que la tienda no estuvo ocupada cuando el contrato empieza a mitad de mes.',
    finalidad:
      'El mantenimiento del mes se genera completo. Si un contrato empieza, por ejemplo, el día 4, el inquilino no ' +
      'ocupó la tienda 3 días: se le descuenta días libres × mantenimiento del mes ÷ días del mes. Al aplicarlo se ' +
      'rebaja su cuota de mantenimiento, así que Cobranza cobra el importe rebajado y el estado de cuenta muestra el ' +
      'descuento como una línea aparte.',
    pasos: [
      { titulo: 'Elegir el mes', desc: 'Elige el mes y año en que empiezan los contratos. La lista se calcula sola.', icono: 'bi-calendar',
        imagen: '/tutoriales/comprobantes/descuentos-01.webp',
        ratio: 1.929,
        senales: [
          'El mes en el que se aplica el descuento.',
          'El ano.',
          'Excel baja el listado tal como se ve.',
          'La tienda a la que se le rebaja.',
          'El inquilino.',
          'Y desde cuando corre el contrato, que es lo que justifica el descuento de inicio.',
        ],
      },
      { titulo: 'Revisar cada contrato', desc: 'Mira el mantenimiento del mes, el descuento sugerido y la cuota a la que se aplicará. Puedes cambiar el importe.', icono: 'bi-search' },
      { titulo: 'Marcar', desc: 'Quedan marcados los que están «Por aplicar», salvo las renovaciones (la tienda no estuvo libre).', icono: 'bi-check2-square' },
      { titulo: 'Aplicar', desc: 'Pulsa Aplicar, revisa el resumen y confirma. Los contratos pasan a «Aplicado».', icono: 'bi-check2-circle' },
    ],
    tips: [
      'Genera primero el mantenimiento del mes en Gastos de Mantenimiento: sin él el contrato sale «Sin mantenimiento».',
      'Si el mantenimiento del mes ya se cobró, el descuento va a la siguiente cuota de mantenimiento pendiente.',
      'Un descuento aplicado se puede quitar con «Quitar» mientras su cuota no se cobre.',
      'Solo se descuenta el mantenimiento: la luz y el agua son consumo del inquilino.',
    ],
    errores: [
      '«Mes ya cobrado»: no hay otra cuota de mantenimiento pendiente; genera el mes siguiente y vuelve a intentarlo.',
      '«…ya se cobró con el descuento»: para quitarlo, anula primero ese recibo en Anulación de Recibos.',
      'Para eliminar un recibo con descuento en Eliminar Recibos, quita antes el descuento.',
    ],
    queHacerDespues: ['Cobrar en Cobranza: la cuota ya sale rebajada.', 'Revisar el estado de cuenta en Cuenta Corriente.'],
    reporte: 'Comprobantes → Cuenta Corriente (línea «DESCUENTO INICIO DE CONTRATO»).',
    pasoAPaso: ['Elegir mes y año.', 'Revisar descuentos y cuotas.', 'Aplicar.', 'Quitar si hubo un error.'],
  },

  'deudas-varias': {
    titulo: 'Deudas Varias',
    icono: 'bi-receipt',
    color: 'secondary',
    resumen: 'Carga un mismo concepto y monto a un rango de tiendas; se cobra con el mantenimiento.',
    finalidad:
      'Registrar un cargo que no tiene pantalla propia (seguridad, publicidad, un servicio extra) a todas las tiendas ' +
      'de un rango con contrato vigente. La deuda entra en Cobranzas junto con el mantenimiento de cada tienda.',
    pasos: [
      { titulo: 'Elegir el concepto', desc: 'Solo salen los conceptos de cobro del grupo MANTENIMIENTO que no tienen pantalla propia.', icono: 'bi-tag',
        imagen: '/tutoriales/comprobantes/deudas-varias-01.webp',
        ratio: 1.933,
        senales: [
          'El concepto que vas a cobrar: seguridad, publicidad o el que corresponda.',
          'El importe por tienda.',
          'El mes al que se carga.',
          '«Ver tiendas» trae el listado para marcar a quienes se les genera.',
        ],
      },
      { titulo: 'Rango, mes y monto', desc: 'Primera y última tienda del rango, mes y año del cargo, fechas y monto en soles.', icono: 'bi-pencil' },
      { titulo: 'Ver tiendas', desc: 'Muestra las tiendas que recibirán el cargo y las que ya lo tienen ese mes (se omiten).', icono: 'bi-list-check' },
      { titulo: 'Generar', desc: 'Confirma y genera: cada tienda recibe su recibo y la deuda queda para cobrar.', icono: 'bi-file-earmark-plus' },
    ],
    tips: [
      'Alquiler, energía, agua, mantenimiento y arbitrios no se generan aquí: tienen su pantalla o, los arbitrios, los paga la administración.',
      'El concepto que trae el catálogo de FoxPro para esto es E005 SEGURIDAD; también sale en Gastos de Mantenimiento.',
      'Para un cargo nuevo, crea el concepto en Egreso de Caja → Conceptos con tipo COBRO y grupo MANTENIMIENTO.',
      'Las tiendas libres o sin contrato vigente no reciben el cargo.',
    ],
    errores: [
      'Si no hay conceptos disponibles, no hay ningún concepto de cobro sin pantalla propia: créalo primero.',
      'Si cambias un dato después de "Ver tiendas", vuelve a ver la lista antes de generar.',
    ],
    queHacerDespues: ['Ir a Cobranzas para cobrar la deuda con el mantenimiento de cada tienda.'],
    reporte: 'Reportes → Deudas de Mantenimiento | Cuenta Corriente',
    pasoAPaso: ['Elegir concepto.', 'Ingresar rango, mes, fechas y monto.', 'Pulsar "Ver tiendas" y revisar la lista.', 'Pulsar "Generar" y confirmar.'],
  },

  // ─── MANTENIMIENTO ───────────────────────────────────────────────────────────

  'ver-padron': {
    titulo: 'Ver Padrón de Tiendas',
    icono: 'bi-building',
    color: 'primary',
    resumen: 'Vista completa del padrón: quién ocupa qué tienda, contrato, fechas y estado.',
    finalidad:
      'Consultar y administrar el padrón completo de tiendas de la galería. ' +
      'Muestra el estado actual de cada tienda: inquilino, fechas de contrato, situación y datos de contacto.',
    pasos: [
      { titulo: 'Consultar padrón', desc: 'La tabla muestra todas las tiendas con su estado actual. Filtra por piso o situación.', icono: 'bi-table',
        imagen: '/tutoriales/mantenimiento/ver-padron-01.webp',
        ratio: 2.08,
        senales: [
          'Busca por nombre, tienda, RUC o DNI.',
          'Cambia la vista: por tienda, por inquilino o por piso.',
          'Cuantas filas ves por pagina.',
          '«Agregar» da de alta un contrato nuevo.',
          '«Renovar» prolonga el contrato de la tienda seleccionada conservando sus lecturas.',
          'La tienda.',
          'Su piso.',
          'Y el inquilino que la ocupa.',
        ],
      },
      { titulo: 'Buscar tienda', desc: 'Usa la barra de búsqueda para encontrar por código, nombre, DNI o RUC.', icono: 'bi-search' },
      { titulo: 'Agregar al padrón', desc: 'Clic en "Agregar" para registrar una nueva asignación de tienda.', icono: 'bi-plus-circle' },
      { titulo: 'Renovar', desc: 'Selecciona el contrato y pulsa "Renovar": revisa el inicio, el plazo y el pago del contrato nuevo y confirma. Se informa el registro generado y las cuotas creadas; el contrato anterior queda VENCIDO.', icono: 'bi-arrow-repeat' },
      { titulo: 'Historial del cliente', desc: 'Selecciona un contrato y pulsa "Historial": sus contratos, renovaciones, saldos y memorándums recibidos.', icono: 'bi-clock-history' },
      { titulo: 'Imprimir', desc: 'Imprime exactamente lo que estás viendo (búsqueda, piso, orden y filtros), con tu usuario y la galería en la cabecera. Desde la vista previa también se descarga el PDF.', icono: 'bi-printer' },
    ],
    tips: [
      'El badge verde ACTUAL = contrato vigente. Amarillo VENCIDO = contrato expirado. Gris LIBRE = sin inquilino.',
      'Desde aquí puedes ir directo a la cobranza de una tienda con un solo clic.',
      'El padrón es la fuente de verdad — si algo no cuadra, empieza verificando aquí.',
      'El documento del inquilino admite DNI (8 dígitos) y carné de extranjería (hasta 12), y también los documentos más cortos que vienen del sistema anterior.',
      'La columna «Memo» de Situación Actual muestra el último memorándum que recibió el contrato: si dice «sin cambios», lo vencido sigue siendo el mismo que se le reclamó y lo que corresponde es reimprimir esa carta, no emitir otra.',
    ],
    errores: [
      'Una tienda VENCIDA no es lo mismo que LIBRE — actualiza el estado cuando el inquilino desocupe.',
    ],
    queHacerDespues: [
      'Si hay tiendas VENCIDAS, actualizar el contrato o marcarlo como finalizado.',
      'Ir a Cobranzas para las tiendas que deben pagar este mes.',
    ],
    reporte: 'Reportes → Ocupación | Reportes → Fechas de Vencimiento',
    pasoAPaso: [
      'Navegar a Mantenimiento → Padrón de Tiendas → Ver Padrón.',
      'Usar filtros de piso y situación para encontrar tiendas.',
      'Clic en una tienda para ver sus detalles o ir a cobranza.',
    ],
  },

  'tiendas': {
    titulo: 'Catálogo de Tiendas',
    icono: 'bi-shop-window',
    color: 'primary',
    resumen: 'Administra el catálogo maestro de todas las tiendas físicas de la galería.',
    finalidad:
      'Gestionar el catálogo de tiendas (locales comerciales). ' +
      'Aquí se configuran los datos físicos de cada tienda: código, piso, metraje y partida electrónica.',
    pasos: [
      { titulo: 'Nueva tienda', desc: 'Clic en "Nueva Tienda". Ingresa el código, piso y metraje.', icono: 'bi-plus-circle',
        imagen: '/tutoriales/mantenimiento/tiendas-01.webp',
        ratio: 2.08,
        senales: [
          'Filtra por piso para ver un nivel entero.',
          'Por situacion: ocupada (ACTUAL), vencida o libre.',
          'O por activa o inactiva.',
          'Excel baja el padron de locales tal como se ve.',
          '«Nuevo Local» da de alta una tienda.',
          'El nombre del local.',
          'Su piso.',
          'Y su metraje, que es lo que se usa para repartir arbitrios y mantenimiento.',
        ],
      },
      { titulo: 'Datos físicos', desc: 'Registra la partida electrónica, UPE y metraje. Son datos permanentes de la tienda.', icono: 'bi-geo' },
      { titulo: 'Guardar', desc: 'La tienda queda disponible en el catálogo para asignarle contratos.', icono: 'bi-floppy' },
    ],
    tips: [
      'El código de tienda es único y no debe repetirse — generalmente es el número del local.',
      'El metraje y la partida electrónica son datos físicos permanentes, no cambian con el inquilino.',
    ],
    errores: ['No elimines tiendas que tienen contratos históricos — márcalas como inactivas.'],
    queHacerDespues: ['Ir a Contratos para asignar un inquilino a la tienda nueva.'],
    reporte: 'Reportes → Ocupación',
    pasoAPaso: ['Clic en Nueva Tienda.', 'Ingresar código, piso y metraje.', 'Agregar partida electrónica.', 'Guardar.'],
  },

  'pisos': {
    titulo: 'Pisos del Edificio',
    icono: 'bi-layers',
    color: 'secondary',
    resumen: 'Administra los pisos y niveles del edificio de la galería.',
    finalidad: 'Configurar los pisos del edificio para organizar las tiendas por nivel.',
    pasos: [
      { titulo: 'Agregar piso', desc: 'Clic en "Nuevo Piso". Ingresa el número y nombre descriptivo (ej: "Piso 1 - Principal").', icono: 'bi-plus',
        imagen: '/tutoriales/mantenimiento/pisos-01.webp',
        ratio: 2.08,
        senales: [
          '«Crear Rango de Pisos» da de alta varios de una vez, por ejemplo del sotano 3 al piso 5.',
          '«Agregar Piso Individual» da de alta uno solo.',
          'El estado: un piso inactivo no se ofrece al crear tiendas.',
          'Y las acciones para ver, corregir o eliminar cada piso.',
        ],
      },
      { titulo: 'Ordenar', desc: 'El número de piso define el orden en los listados y filtros del sistema.', icono: 'bi-sort-numeric-up' },
      {
        titulo: 'Crear varios pisos de una vez',
        desc: 'Es lo habitual al montar la galeria: se dan de alta todos los niveles de golpe.',
        icono: 'bi-layers',
        imagen: '/tutoriales/mantenimiento/pisos-02.webp',
        ratio: 3.969,
        senales: [
          'El piso mas bajo. Los sotanos van en negativo: -2 es el sotano 2.',
          'El piso mas alto.',
          'Marca si hay planta baja, para que el sistema la incluya.',
          '«Crear Pisos» los da de alta todos juntos.',
        ],
      },
    ],
    tips: ['Configura los pisos antes de cargar las tiendas.', 'El nombre del piso aparecerá en todos los reportes y filtros.'],
    errores: [],
    queHacerDespues: ['Ir a Catálogo de Tiendas para asignar el piso a cada tienda.'],
    reporte: 'Ninguno directo — se usa en todos los reportes de tiendas.',
    pasoAPaso: ['Clic en Nuevo Piso.', 'Ingresar número y nombre.', 'Guardar.'],
  },

  'tipo-cambio': {
    titulo: 'Tipo de Cambio',
    icono: 'bi-currency-exchange',
    color: 'success',
    resumen: 'Aquí se escribe cada mañana el valor del dólar con el que se cobra. Se llega por Mantenimiento → Tipo de Cambio.',
    finalidad: 'Dejar cargado el valor del dólar del día. Es el único que la pantalla de Cobranza usa para convertir los cobros en dólares: mientras no esté cargado, nadie en la galería puede cobrar en esa moneda. El valor lo indica la administración.',
    pasos: [
      {
        titulo: 'Cargar el valor del día',
        desc: 'Se hace una vez al empezar el día y vale hasta la noche. El valor lo indica la administración.',
        icono: 'bi-cash-coin',
        imagen: '/tutoriales/mantenimiento/tipo-cambio-01.webp',
        ratio: 6.114,
        senales: [
          'Mientras diga «Sin cargar», nadie puede cobrar en dólares en toda la galería. Ese aviso es el que hay que hacer desaparecer.',
          'La fecha ya viene puesta en la de hoy, con el año adelante. Solo se cambia para cargar un día anterior que quedó sin llenar.',
          'Aquí va cuántos soles vale un dólar hoy. Lo indica la administración: no se saca de SUNAT ni de la casa de cambio. Se escribe con punto, no con coma: 3.7420. El «Ej.» gris es solo un ejemplo, no un valor guardado.',
          'La observación es opcional, pero conviene ponerla: sirve para dejar dicho de dónde salió el valor.',
          'Guardar. Desde ese momento ya se puede cobrar en dólares.',
        ],
      },
      {
        titulo: 'Comprobar que quedó cargado',
        desc: 'Después de guardar, la pantalla lo confirma en tres lugares. Vale la pena mirarlos antes de seguir.',
        icono: 'bi-check-circle',
        imagen: '/tutoriales/mantenimiento/tipo-cambio-02.webp',
        ratio: 3.733,
        senales: [
          'El recuadro deja de decir «Sin cargar» y muestra el valor, con quién lo cargó y a qué hora.',
          'El mensaje verde confirma la fecha y el valor que quedó guardado. Tiene que coincidir con lo que escribiste.',
          'Abajo aparece la fila nueva, marcada «vigente hoy»: esa es la que van a usar los cobros.',
        ],
      },
      {
        titulo: 'Corregirlo: escribir el valor bueno',
        desc: 'Si se cargó mal, no se borra ni se edita. Se escribe encima el valor correcto y se guarda otra vez.',
        icono: 'bi-pencil',
        imagen: '/tutoriales/mantenimiento/tipo-cambio-03.webp',
        ratio: 4.3,
        senales: [
          'Escribe el valor correcto en la misma casilla, encima de lo que haya. No hay que borrar el registro anterior ni buscar un botón de editar.',
          'Guardar otra vez.',
        ],
      },
      {
        titulo: 'Cómo queda después de corregir',
        desc: 'El valor viejo no se pierde: el sistema guarda los dos y deja claro cuál manda.',
        icono: 'bi-arrow-repeat',
        imagen: '/tutoriales/mantenimiento/tipo-cambio-04.webp',
        ratio: 3.968,
        senales: [
          'El recuadro pasa a mostrar el valor nuevo.',
          'La fila nueva queda «vigente hoy»: es la que usarán los cobros de ahora en adelante.',
          'La anterior queda «corregido». No se borra, y los recibos que ya se cobraron con ella conservan su conversión: no hay que tocarlos ni rehacerlos.',
        ],
      },
      {
        titulo: 'No confundirlo con el de SUNAT',
        desc: 'Más abajo, en la misma pantalla, hay otro tipo de cambio que sirve para los impuestos. Son dos cosas distintas y conviene reconocerlas.',
        icono: 'bi-signpost-split',
        imagen: '/tutoriales/mantenimiento/tipo-cambio-05.webp',
        ratio: 2.43,
        senales: [
          'Esta franja de arriba trae el valor de SUNAT, con su compra y su venta. Es solo informativo: los cobros no lo usan. «Refrescar» únicamente vuelve a consultarlo.',
          'Sincronizar trae de SUNAT el valor de un día o de un mes entero. Eso alimenta el cálculo de impuestos, no los cobros.',
          'Cuidado con este bloque: también dice «corregir», pero es el de SUNAT, y así lo dice su propio título. Si te equivocaste cargando el valor del día, no se corrige aquí: se corrige arriba.',
        ],
      },
    ],
    tips: [
      'El valor lo indica la administración. Si todavía no te lo han dado, no lo inventes ni copies el de SUNAT: pregunta antes de cargarlo.',
      'Se carga de lunes a sábado. Los domingos no hay.',
      'Puede pasar que un día no llegue el valor y quede sin cargar. Ese día no se puede cobrar en dólares hasta que alguien lo cargue; se puede cargar más tarde, o al día siguiente, eligiendo la fecha que quedó pendiente.',
      'Si el dólar se mueve durante el día, se vuelve a guardar igual. El sistema marca lo anterior como «corregido» aunque no haya sido un error: es su manera de decir «este ya no es el que rige».',
      'El «N°» de cada fila es el número que el sistema le pone a cada valor guardado. No hay que apuntarlo: sirve para que cada recibo sepa con cuál se convirtió.',
      'Lo puede cargar quien tenga esta pantalla en su menú. Si a ti no te aparece, no es un error: pídelo a quien administra los accesos.',
    ],
    errores: [
      'Cargar el valor de SUNAT por costumbre. Ese es para los impuestos; el de los cobros lo indica la administración.',
      'Buscar dónde corregir en el bloque de abajo que dice «corregir»: ese es el de SUNAT. El del día se corrige arriba, volviendo a guardar.',
      'Confundir el «Ej. 3.7420» gris de la casilla con un valor ya guardado. Mientras esté gris, la casilla está vacía.',
      'Escribir 37 en lugar de 3.7, o usar coma en vez de punto. El sistema lo rechaza con un aviso, pero conviene revisarlo antes de guardar.',
      'Creer que hay que rehacer los recibos viejos después de corregir el valor del día. No hace falta: cada recibo se queda con el suyo.',
    ],
    queHacerDespues: [
      'Ir a la pantalla de Cobranza y cobrar normalmente: ya toma el valor que acabas de cargar.',
    ],
    reporte: 'La tabla de SUNAT, más abajo, se exporta a Excel con los filtros aplicados.',
    pasoAPaso: ['Escribir cuántos soles vale el dólar hoy, según lo indique la administración.', 'Guardar.', 'Si se cargó mal, volver a escribir el valor correcto y guardar otra vez.'],
  },
  'lectura-luz': {
    titulo: 'Impresión de Lectura de Luz',
    icono: 'bi-speedometer2',
    color: 'warning',
    resumen: 'La hoja para leer los medidores y anotar lo leído como lectura manual de cada tienda.',
    finalidad: 'Imprimir la hoja con la última lectura de cada medidor y registrar las lecturas nuevas, que quedan como lectura manual hasta convertirlas en el Cálculo de Consumo de Energía Eléctrica.',
    pasos: [
      { titulo: 'Imprimir', desc: 'Imprime la hoja: trae la última lectura de cada tienda y deja la lectura actual en blanco para anotar.', icono: 'bi-printer',
        imagen: '/tutoriales/mantenimiento/lectura-luz-01.webp',
        ratio: 1.428,
        senales: [
          'La lectura anterior la trae el sistema del mes pasado: no se toca.',
          'Aqui se escribe la lectura actual de cada medidor, la que anotaste al recorrer las tiendas.',
          'El consumo en kW se calcula solo al escribir.',
          '«Guardar Lecturas» las deja anotadas como lectura manual de la tienda.',
          'Imprimir saca la hoja en blanco para salir a leer los medidores.',
        ],
      },
      { titulo: 'Anotar lecturas', desc: 'Escribe la lectura actual de cada medidor; el consumo en kW se ve al momento.', icono: 'bi-input-cursor-text' },
      { titulo: 'Guardar', desc: 'Guarda las lecturas como lectura manual. Aquí no se mueven la L. Anterior ni la L. Actual.', icono: 'bi-floppy' },
    ],
    tips: ['Registra las lecturas el mismo día para todas las tiendas.', 'Deja en blanco la tienda que no pudiste leer.'],
    errores: ['Una lectura menor a la anterior indica error de lectura o cambio de medidor: revísala antes de convertir.'],
    queHacerDespues: ['Ir a Comprobantes → Cálculo de Consumo de Energía Eléctrica y hacer los pasos 2 y 3.'],
    reporte: 'Comprobantes → Cálculo de Consumo de Energía Eléctrica → Lectura de Medidores',
    pasoAPaso: ['Imprimir la hoja.', 'Leer los medidores.', 'Anotar la lectura actual de cada tienda.', 'Guardar.'],
  },

  'constantes-sistema': {
    titulo: 'Constantes del Sistema',
    icono: 'bi-sliders',
    color: 'secondary',
    resumen: 'Configura las tarifas y valores globales que usa el sistema: agua, mantenimiento, energía.',
    finalidad: 'Definir los valores base del sistema: tarifas de agua, mantenimiento, precio del kWh y otros parámetros globales.',
    pasos: [
      { titulo: 'Identificar constante', desc: 'Busca la constante a modificar (ej: "Tarifa Agua", "kWh precio", "Mant. Mensual").', icono: 'bi-search',
        imagen: '/tutoriales/mantenimiento/constantes-01.webp',
        ratio: 1.541,
        senales: [
          'Las constantes vienen agrupadas: Empresa, Operacion, Tarifas y Tributos.',
          'En Operacion esta, por ejemplo, con cuantos dias de anticipacion avisa el sistema de un vencimiento.',
          'En Tarifas esta el factor de luz con el que se calcula el consumo electrico.',
          'Y en Tributos, el porcentaje de IGV que usa el sistema.',
        ],
      },
      { titulo: 'Actualizar valor', desc: 'Edita el valor y guarda. Afectará a todos los nuevos documentos generados desde ese momento.', icono: 'bi-pencil' },
      {
        titulo: 'Cambiar un valor',
        desc: 'Se corrige en la fila y afecta solo a lo que se genere de ahi en adelante.',
        icono: 'bi-pencil-square',
        imagen: '/tutoriales/mantenimiento/constantes-02.webp',
        ratio: 6.431,
        senales: [
          'La columna del valor: es lo que se cambia.',
          'El lapiz de la fila abre la constante para corregirla.',
        ],
      },
    ],
    tips: [
      'Actualiza las constantes ANTES de generar los comprobantes del mes.',
      'Los cambios no afectan comprobantes ya generados — solo los nuevos.',
    ],
    errores: ['No modifiques constantes con comprobantes del período ya generados — pueden generar inconsistencias.'],
    queHacerDespues: ['Verificar en Comprobantes que los montos generados reflejen el nuevo valor.'],
    reporte: 'Ninguno directo.',
    pasoAPaso: ['Identificar la constante a cambiar.', 'Editar el valor.', 'Guardar.'],
  },

  'constantes': {
    titulo: 'Constantes de Impuestos',
    icono: 'bi-sliders',
    color: 'secondary',
    resumen: 'Los porcentajes con los que se calcula el impuesto de arrendamiento.',
    finalidad: 'Dejar fijos el porcentaje de renta y el de IGV que se aplican al calcular el impuesto de cada contrato. Para persona natural, renta 5 % e IGV 0 %, como en FoxPro.',
    pasos: [
      { titulo: 'Buscar constante', desc: 'Localiza la constante a cambiar en el listado.', icono: 'bi-search',
        imagen: '/tutoriales/impuestos/impuestos-constantes-01.webp',
        ratio: 1.002,
        senales: [
          'El porcentaje de renta que se aplica al alquiler. Para persona natural es 5 %.',
          'El porcentaje de IGV. Para persona natural va en 0 %.',
          'El redondeo con el que se sube al sol entero, como en FoxPro.',
          'Guardar constantes deja los valores listos para el proximo calculo.',
        ],
      },
      { titulo: 'Editar y guardar', desc: 'Modifica el valor y guarda. Aplica solo a futuros documentos.', icono: 'bi-pencil' },
    ],
    tips: ['Actualiza ANTES de generar comprobantes del mes.', 'Los cambios no afectan recibos ya emitidos.'],
    errores: [],
    queHacerDespues: ['Generar comprobantes del mes con las tarifas actualizadas.'],
    reporte: 'Ninguno.',
    pasoAPaso: ['Buscar constante.', 'Editar valor.', 'Guardar.'],
  },

  'plan-cuentas': {
    titulo: 'Plan de Cuentas',
    icono: 'bi-diagram-3',
    color: 'secondary',
    resumen: 'Define los conceptos contables usados en egresos e ingresos del sistema.',
    finalidad: 'Administrar el catálogo de cuentas contables para clasificar correctamente ingresos y egresos.',
    pasos: [
      { titulo: 'Nueva cuenta', desc: 'Clic en "Nueva Cuenta". Ingresa código, nombre y tipo (ingreso/egreso).', icono: 'bi-plus',
        imagen: '/tutoriales/mantenimiento/plan-cuentas-01.webp',
        ratio: 1.941,
        senales: [
          'Busca el concepto que necesitas.',
          'La columna TC dice si el concepto es de ingreso o de egreso.',
          'El grupo al que pertenece: alquileres o mantenimiento.',
          '«Nuevo» da de alta un concepto que todavia no existe.',
        ],
      },
      { titulo: 'Activar', desc: 'Asegúrate de que la cuenta quede activa para que aparezca en los módulos de comprobantes.', icono: 'bi-toggle-on' },
      {
        titulo: 'Dar de alta un concepto',
        desc: 'Solo hace falta cuando aparece un cobro o un gasto que todavia no existe en el catalogo.',
        icono: 'bi-plus-circle',
        imagen: '/tutoriales/mantenimiento/plan-cuentas-02.webp',
        ratio: 0.788,
        senales: [
          'El codigo del concepto.',
          'Su nombre, que es el que van a ver en el recibo.',
          'Si es de ingreso o de egreso.',
          'Y a que grupo pertenece: alquileres o mantenimiento.',
          'Guardar lo deja disponible en las pantallas de cobro y de gasto.',
        ],
      },
    ],
    tips: ['Define las cuentas antes de empezar a registrar egresos.', 'Una cuenta inactiva no aparecerá en los desplegables.'],
    errores: [],
    queHacerDespues: ['Las cuentas nuevas estarán disponibles en Egreso de Caja inmediatamente.'],
    reporte: 'Ninguno directo.',
    pasoAPaso: ['Clic en Nueva Cuenta.', 'Ingresar código y nombre.', 'Seleccionar tipo.', 'Guardar.'],
  },

  'eliminar-recibos': {
    titulo: 'Eliminar Recibos',
    icono: 'bi-trash',
    color: 'danger',
    resumen: 'Borra los recibos de deuda generados por error, con su deuda en Cobranza.',
    finalidad:
      'Quitar los recibos que Gastos de Mantenimiento, Energía, Agua o Deudas Varias generaron por error ' +
      '(monto o mes equivocado, tienda que no correspondía). Al borrar un recibo por cobrar también desaparece ' +
      'su deuda en Cobranza y se resta del saldo de mantenimiento, así que se puede volver a generar bien.',
    pasos: [
      { titulo: 'Buscar el rango', desc: 'Escribe el primer y el último número de recibo y pulsa Buscar (o Enter).', icono: 'bi-search',
        imagen: '/tutoriales/mantenimiento/eliminar-recibos-01.webp',
        ratio: 2.08,
        senales: [
          'Desde que numero de recibo quieres revisar.',
          'Hasta que numero.',
          'Buscar trae los recibos del rango para poder eliminar los que se generaron por error.',
        ],
      },
      { titulo: 'Revisar la columna Cobranza', desc: '«Por cobrar» y «Solo cuenta corriente» se pueden borrar. «Cobrado», «Pago a cuenta» y «Con descuento» quedan bloqueados.', icono: 'bi-check-circle' },
      { titulo: 'Marcar', desc: 'Haz clic en las filas a borrar o usa la casilla del encabezado para marcar todas las que se pueden borrar.', icono: 'bi-check2-square' },
      { titulo: 'Eliminar', desc: 'Pulsa Eliminar seleccionados, revisa el resumen (recibos, importe y deudas de Cobranza) y confirma.', icono: 'bi-trash' },
    ],
    tips: [
      'Después de borrar, vuelve a generar el mes desde su pantalla: ya no aparecerá como generado.',
      'Si el recibo tiene un descuento por inicio de contrato, quítalo primero en Comprobantes → Descuentos.',
      'Si ya se cobró (todo o una parte), anula primero el recibo de cobranza en Anulación de Recibos.',
    ],
    errores: [
      '«No se eliminó nada…»: algún recibo marcado tiene cobros o descuento; el mensaje dice cuál. No se borra ninguno hasta resolverlo.',
      '«La deuda del recibo … cambió mientras se eliminaba»: alguien la cobró en ese momento. Vuelve a buscar.',
    ],
    queHacerDespues: ['Generar otra vez la deuda correcta del mes.', 'Revisar la tienda en Cobranza o en Cuenta Corriente.'],
    reporte: 'Comprobantes → Cuenta Corriente (el recibo borrado ya no aparece).',
    pasoAPaso: ['Buscar el rango de recibos.', 'Marcar los que se generaron por error.', 'Revisar el resumen y confirmar.'],
  },

  'series': {
    titulo: 'Series de Comprobantes',
    icono: 'bi-sort-numeric-up',
    color: 'secondary',
    resumen: 'La numeración de los recibos: qué prefijo lleva cada tipo y en qué número va. Se llega por Mantenimiento → Series.',
    finalidad: 'Saber con qué número va a salir el próximo recibo de cada tipo, y dar de alta una serie nueva si hiciera falta. El correlativo lo lleva el sistema: aquí no se escribe a mano.',
    pasos: [
      {
        titulo: 'Leer la tabla de series',
        desc: 'Cada fila es un tipo de comprobante. Con mirar esta tabla sabes en qué número va la numeración.',
        icono: 'bi-list-ol',
        imagen: '/tutoriales/mantenimiento/series-01.webp',
        ratio: 4.047,
        senales: [
          'El prefijo: las letras con las que empieza el recibo. Los reales son CO para cobranzas, CM para mantenimiento y EC para egresos de caja.',
          'El último número que ya se emitió con ese prefijo.',
          'Y el próximo recibo que va a salir, ya armado. Este es el dato que suele buscarse aquí.',
          'El estado: una serie inactiva no se ofrece al cobrar.',
        ],
      },
      {
        titulo: 'Crear o corregir una serie',
        desc: 'Solo hace falta cuando se incorpora un tipo de comprobante nuevo. En el día a día esta pantalla se mira, no se toca.',
        icono: 'bi-plus-circle',
        imagen: '/tutoriales/mantenimiento/series-02.webp',
        ratio: 2.019,
        senales: [
          '«Nueva serie» abre el formulario para dar de alta un tipo de comprobante: su código, su descripción y su prefijo.',
          'En cada fila, el lápiz corrige la descripción y el tacho elimina la serie. El número correlativo no se toca desde aquí: lo lleva el sistema solo.',
        ],
      },
    ],
    tips: [
      'Si el próximo recibo que muestra no coincide con el papel que tienes en la mano, avisa antes de cobrar: puede haber recibos anulados o emitidos fuera del sistema.',
      'El prefijo se define una sola vez. Cambiarlo cuando ya se emitieron recibos hace que la numeración quede partida en dos.',
    ],
    errores: [
      'Intentar corregir el correlativo a mano para «cuadrarlo». No se hace desde aquí; si hay un salto, hay que revisar qué recibo se anuló.',
      'Desactivar una serie que todavía se usa: deja de aparecer al momento de cobrar.',
    ],
    queHacerDespues: [
      'Volver a cobrar normalmente: el recibo saldrá con el número que muestra esta pantalla.',
    ],
    reporte: 'Ninguno.',
    pasoAPaso: ['Abrir Series.', 'Revisar el próximo recibo de cada prefijo.'],
  },

  // ─── CLIENTES ────────────────────────────────────────────────────────────────

  'inquilinos': {
    titulo: 'Inquilinos',
    icono: 'bi-people',
    color: 'info',
    resumen: 'Administra el directorio de inquilinos: personas naturales y jurídicas que alquilan tiendas.',
    finalidad:
      'Gestionar el directorio completo de inquilinos de la galería. ' +
      'Registra sus datos personales, documentos de identidad y contacto.',
    pasos: [
      { titulo: 'Nuevo inquilino', desc: 'Clic en "Nuevo Inquilino". Ingresa nombre, DNI o RUC.', icono: 'bi-person-plus',
        imagen: '/tutoriales/clientes/inquilinos-01.webp',
        ratio: 2.08,
        senales: [
          'Busca por nombre, RUC, DNI o representante.',
          'Filtra por situacion del contrato.',
          'O por activos e inactivos.',
          '«Nuevo Inquilino» da de alta a un arrendatario.',
          'Su RUC o DNI.',
          'Su representante legal, si es empresa.',
          'Y sus telefonos, que son los que se usan para el memorandum.',
        ],
      },
      { titulo: 'Datos de contacto', desc: 'Agrega teléfono, celular, dirección y representante legal si aplica.', icono: 'bi-telephone' },
      { titulo: 'Guardar', desc: 'El inquilino queda registrado y disponible para asignar a tiendas en Contratos.', icono: 'bi-floppy' },
    ],
    tips: [
      'El DNI (8 dígitos) y RUC (11 dígitos) son únicos por inquilino.',
      'Un mismo inquilino puede tener varias tiendas — no dupliques el registro.',
      'Los datos del inquilino se autocompletan al seleccionarlo en Contratos.',
    ],
    errores: [
      'No crees duplicados — busca primero si el inquilino ya existe antes de crear uno nuevo.',
    ],
    queHacerDespues: ['Ir a Contratos para asignar la tienda al inquilino registrado.'],
    reporte: 'Ninguno directo — los inquilinos aparecen en todos los reportes de ocupación.',
    pasoAPaso: ['Clic en Nuevo Inquilino.', 'Ingresar nombre y documento de identidad.', 'Agregar datos de contacto.', 'Guardar.'],
  },

  'clientes-mantenimiento': {
    titulo: 'Mantenimiento de Clientes',
    icono: 'bi-people-fill',
    color: 'info',
    resumen: 'Gestión avanzada del directorio de clientes e inquilinos de la galería.',
    finalidad: 'Administrar el directorio completo de clientes con funciones avanzadas de búsqueda y actualización masiva.',
    pasos: [
      { titulo: 'Buscar cliente', desc: 'Filtra por nombre, DNI, RUC o teléfono.', icono: 'bi-search',
        imagen: '/tutoriales/mantenimiento/clientes-mantenimiento-01.webp',
        ratio: 2.08,
        senales: [
          'Busca por nombre, tienda o RUC.',
          'Filtra por situacion del contrato.',
          'O por activos e inactivos.',
          'Excel baja el listado con los filtros puestos.',
          '«Nuevo Cliente» da de alta un inquilino.',
          'El nombre o razon social.',
          'Su RUC o DNI.',
          'Y el piso donde esta.',
        ],
      },
      { titulo: 'Actualizar datos', desc: 'Edita los campos necesarios y guarda.', icono: 'bi-pencil' },
    ],
    tips: ['Mantén los datos de contacto actualizados para las notificaciones de pago.'],
    errores: [],
    queHacerDespues: ['Verificar en Contratos que los datos actualizados se reflejen correctamente.'],
    reporte: 'Ninguno directo.',
    pasoAPaso: ['Buscar cliente.', 'Editar datos.', 'Guardar.'],
  },

  // ─── ACCESOS ─────────────────────────────────────────────────────────────────

  'accesos': {
    titulo: 'Gestión de Accesos',
    icono: 'bi-shield-lock',
    color: 'danger',
    resumen: 'Administra los usuarios del sistema y sus permisos de acceso a cada módulo.',
    finalidad:
      'Crear y gestionar usuarios del sistema, asignar roles y controlar qué módulos puede ver y usar cada persona.',
    pasos: [
      { titulo: 'Nuevo usuario', desc: 'Ingresa email, nombre y asigna un rol (Administrador, Cajero, Solo lectura, etc.).', icono: 'bi-person-plus',
        imagen: '/tutoriales/admin/accesos-01.webp',
        ratio: 1.392,
        senales: [
          'Busca al usuario por nombre o correo.',
          'Filtra por rol.',
          'O por estado: activo, inactivo o eliminado.',
          '«Nuevo usuario» da de alta a alguien y le genera su clave temporal.',
          'El rol de cada usuario, que es lo que decide que pantallas ve.',
          'Su estado.',
          'Y las acciones: corregir sus datos, cambiar su rol o darle una clave nueva.',
        ],
      },
      { titulo: 'Asignar galería', desc: 'Vincula el usuario a la(s) galería(s) a las que tendrá acceso.', icono: 'bi-buildings' },
      { titulo: 'Definir permisos', desc: 'Cada rol tiene permisos predefinidos. Puedes ajustarlos individualmente si es necesario.', icono: 'bi-key' },
      { titulo: 'Activar usuario', desc: 'El usuario recibe sus credenciales por email y puede iniciar sesión.', icono: 'bi-person-check' },
    ],
    tips: [
      'El rol Administrador tiene acceso total — úsalo solo para el personal de confianza.',
      'El rol Solo Lectura es ideal para auditores o propietarios que solo consultan.',
      'Desactiva (no elimines) usuarios que ya no trabajan en la galería.',
    ],
    errores: [
      'No compartas credenciales entre usuarios — cada persona debe tener su propio acceso.',
      'Revisa los permisos periódicamente cuando haya cambios de personal.',
    ],
    queHacerDespues: ['Informar al nuevo usuario sus credenciales de acceso.'],
    reporte: 'Ninguno — los accesos son datos de configuración del sistema.',
    pasoAPaso: [
      'Ir a Accesos → Gestión de Usuarios.',
      'Clic en Nuevo Usuario.',
      'Ingresar email y nombre.',
      'Asignar rol y galería.',
      'Guardar — el usuario puede iniciar sesión.',
    ],
  },

  // ─── REPORTES ────────────────────────────────────────────────────────────────

  'ventas': {
    titulo: 'Reporte de Ventas',
    icono: 'bi-graph-up-arrow',
    color: 'success',
    resumen: 'Muestra el total de ingresos cobrados por período, desglosado por concepto.',
    finalidad: 'Visualizar los ingresos totales de la galería: alquiler, mantenimiento, energía, agua y otros conceptos por período.',
    pasos: [
      { titulo: 'Seleccionar período', desc: 'Elige el mes, año o rango de fechas a consultar.', icono: 'bi-calendar-range',
        imagen: '/tutoriales/reportes/ventas-01.webp',
        ratio: 2.08,
        senales: [
          'Elige el ano que quieres ver.',
          'Consultar arma el cuadro de lo cobrado mes a mes.',
        ],
      },
      { titulo: 'Filtrar', desc: 'Filtra por piso, concepto o tienda específica si necesitas un detalle parcial.', icono: 'bi-funnel' },
      { titulo: 'Exportar', desc: 'Descarga el reporte en Excel o PDF para compartir.', icono: 'bi-download' },
    ],
    tips: ['Compara mes a mes para identificar tiendas con baja cobranza.', 'El total de ventas = suma de todos los recibos cobrados del período.'],
    errores: [],
    queHacerDespues: ['Cruzar con Reportes → Deudores para ver quiénes no pagaron.'],
    reporte: 'Este módulo ES el reporte de ventas.',
    pasoAPaso: ['Seleccionar período.', 'Aplicar filtros si es necesario.', 'Revisar totales.', 'Exportar.'],
  },

  'ocupacion': {
    titulo: 'Reporte de Ocupación',
    icono: 'bi-pie-chart',
    color: 'primary',
    resumen: 'Muestra el porcentaje de tiendas ocupadas vs. libres en un momento dado.',
    finalidad: 'Ver el estado de ocupación de la galería: cuántas tiendas están activas, libres o con contrato vencido.',
    pasos: [
      { titulo: 'Seleccionar fecha', desc: 'Elige la fecha de corte para ver el estado de ocupación en ese momento.', icono: 'bi-calendar',
        imagen: '/tutoriales/reportes/ocupacion-01.webp',
        ratio: 2.08,
        senales: [
          '«Cargar Padron» arma el cuadro: cuantas tiendas hay ocupadas y cuantas libres, piso por piso.',
        ],
      },
      { titulo: 'Analizar', desc: 'El reporte muestra cada tienda con su situación, inquilino y fechas de contrato.', icono: 'bi-bar-chart' },
    ],
    tips: ['Úsalo al inicio de cada mes para tener el panorama completo.', 'Las tiendas VENCIDAS son candidatas a renovar o liberar.'],
    errores: [],
    queHacerDespues: ['Contactar a inquilinos con contratos próximos a vencer para renovar.'],
    reporte: 'Este módulo ES el reporte de ocupación.',
    pasoAPaso: ['Seleccionar fecha.', 'Revisar el resumen de ocupación.', 'Exportar si es necesario.'],
  },

  'deudores': {
    titulo: 'Reporte de Deudores',
    icono: 'bi-exclamation-triangle',
    color: 'danger',
    resumen: 'Tiendas con deuda vencida, en soles y en dólares.',
    finalidad:
      'Identificar a los inquilinos morosos. Como el sistema anterior, cuenta solo lo vencido: el alquiler cuando termina ' +
      'el período de la cuota y el mantenimiento a su vencimiento. Se resta lo que ya se cobró, incluidos los pagos a cuenta.',
    pasos: [
      { titulo: 'Elegir el grupo', desc: 'Alquiler, Mantenimiento o Todos.', icono: 'bi-funnel',
        imagen: '/tutoriales/reportes/deudores-01.webp',
        ratio: 2.08,
        senales: [
          'Escribe tienda, nombre o piso para buscar a alguien en concreto. Vacio, salen todos.',
          '«Todos» alterna entre ver la lista completa y ver solo a los que deben.',
        ],
      },
      { titulo: 'Deuda por vencer', desc: 'Marca "Incluir lo que aún no vence" para sumar también las cuotas del mes en curso y las siguientes.', icono: 'bi-calendar-plus' },
      { titulo: 'Revisar lista', desc: 'Cada fila muestra la tienda, el inquilino y lo que debe en cada moneda.', icono: 'bi-list' },
    ],
    tips: [
      'Revisa este reporte al inicio de cada semana para gestionar la morosidad.',
      'Sin la casilla, una tienda al día con su cronograma no aparece aunque tenga cuotas futuras generadas.',
    ],
    errores: [],
    queHacerDespues: ['Contactar a los inquilinos con mayor deuda.', 'Ir a Cobranzas para registrar pagos.'],
    reporte: 'Este módulo ES el reporte de deudores.',
    pasoAPaso: ['Elegir el grupo.', 'Marcar o no "Incluir lo que aún no vence".', 'Revisar la lista y exportar a Excel si hace falta.'],
  },

  'movimiento-caja': {
    titulo: 'Movimiento de Caja',
    icono: 'bi-cash-stack',
    color: 'success',
    resumen: 'Ingresos y salidas de la caja con saldo anterior y saldo corrido, en soles y en dólares.',
    finalidad: 'Cuadrar la caja como en FoxPro: recibos de cobranza (ingresos), egresos de caja y gastos (salidas), recibo por recibo, con el saldo de cada moneda.',
    pasos: [
      { titulo: 'Elegir periodo y caja', desc: 'Desde/Hasta y la caja: Alquileres, Mantenimiento o ambas. Opcionalmente, un concepto de egreso.', icono: 'bi-calendar',
        imagen: '/tutoriales/reportes/movimiento-caja-01.webp',
        ratio: 2.08,
        senales: [
          'Desde y Hasta: el rango de fechas que quieres cuadrar. Para el cierre del dia, el mismo dia en los dos.',
          'La caja: Alquileres, Mantenimiento o las dos juntas.',
          'Buscar trae los movimientos del rango.',
          'Cada fila es un recibo: el numero con el que se emitio.',
          'A quien se le cobro o a quien se le pago.',
          'Y por que concepto. Los ingresos suman a la caja y los egresos restan.',
        ],
      },
      { titulo: 'Saldo anterior', desc: 'Se calcula con todo lo anterior a «Desde». Marca «Saldo anterior en 0» para ver solo el periodo.', icono: 'bi-arrow-bar-left' },
      { titulo: 'Revisar movimientos', desc: 'Cada fila suma o resta a la caja de su moneda y muestra el saldo corrido.', icono: 'bi-list' },
      { titulo: 'Verificar saldo final', desc: 'El saldo final de cada moneda debe coincidir con el efectivo en caja.', icono: 'bi-calculator' },
    ],
    tips: [
      'Un alquiler en dólares que el inquilino pagó en soles entra a la caja en soles (con su tipo de cambio), como los «soles dolarizados» de FoxPro.',
      '«Mostrar anulados» lista los recibos anulados en la secuencia, sin mover la caja.',
      'Cuadra la caja al final de cada día.',
    ],
    errores: [],
    queHacerDespues: ['Exporta a Excel el reporte del día como respaldo.'],
    reporte: 'Este módulo ES el reporte de movimiento de caja.',
    pasoAPaso: ['Elegir periodo y caja.', 'Revisar ingresos y salidas.', 'Comparar el saldo final de cada moneda con el efectivo.'],
  },

  'ganancias': {
    titulo: 'Reporte de Ganancias',
    icono: 'bi-currency-dollar',
    color: 'success',
    resumen: 'Calcula las ganancias netas: ingresos por cobranzas menos egresos del período.',
    finalidad: 'Comparar ingresos cobrados vs. egresos de caja para calcular la ganancia neta de la galería en un período.',
    pasos: [
      { titulo: 'Seleccionar período', desc: 'Elige el mes o rango de fechas.', icono: 'bi-calendar-range',
        imagen: '/tutoriales/reportes/ganancias-01.webp',
        ratio: 2.08,
        senales: [
          'Elige el ano.',
          'Calcular arma el cuadro: lo que entro, lo que salio y la diferencia, mes a mes.',
        ],
      },
      { titulo: 'Analizar', desc: 'El reporte muestra ingresos, egresos y ganancia neta.', icono: 'bi-graph-up' },
    ],
    tips: ['Compara ganancias mes a mes para detectar tendencias.'],
    errores: [],
    queHacerDespues: ['Cruzar con Reportes → Egreso de Caja para el detalle de gastos.'],
    reporte: 'Este módulo ES el reporte de ganancias.',
    pasoAPaso: ['Seleccionar período.', 'Revisar ingresos vs. egresos.', 'Analizar ganancia neta.'],
  },

  'fechas-vencimiento': {
    titulo: 'Fechas de Vencimiento',
    icono: 'bi-calendar-x',
    color: 'warning',
    resumen: 'Lo que vence en los próximos días: los contratos y las cuotas de alquiler, como las dos opciones de FoxPro.',
    finalidad: 'Anticipar las renovaciones de contrato y saber cuánto alquiler vence en los próximos días, con su importe por moneda.',
    pasos: [
      { titulo: 'Elegir la vista', desc: '«Contratos» son los contratos que terminan; «Alquileres», las cuotas mensuales que vencen.', icono: 'bi-toggles',
        imagen: '/tutoriales/reportes/fechas-vencimiento-01.webp',
        ratio: 2.08,
        senales: [
          'Buscar por tienda o nombre, si vas a por uno en concreto.',
          'El horizonte: cuantos dias hacia adelante quieres mirar. Con 28 dias ves el mes que viene.',
          'Marca «solo vigentes» para dejar fuera los contratos ya vencidos.',
          'El boton alterna entre ver los contratos que vencen y ver las cuotas de alquiler que vencen.',
          'El Reg. es el numero de registro del contrato: sirve para ubicarlo en el Padron.',
          'El piso y la tienda.',
          'Y de quien es.',
        ],
      },
      { titulo: 'Elegir el horizonte', desc: 'Próximos 7, 14, 21, 28, 35, 42, 49, 60 o 90 días, como el combo de FoxPro.', icono: 'bi-calendar-range' },
      { titulo: 'Revisar la lista', desc: 'Contratos: tienda, Reg, piso, inquilino, inicio, vencimiento y meses. Alquileres: tienda, período, inquilino, vencimiento, soles, dólares y Reg, con el total al pie.', icono: 'bi-list' },
    ],
    tips: [
      'En «Alquileres», «Incluir pagadas» agrega las cuotas del período que ya se cobraron.',
      'Revísalo cada semana: los contratos que vencen se renuevan desde Ver Padrón o Contratos.',
    ],
    errores: [],
    queHacerDespues: ['Contactar a los inquilinos con contrato por vencer para coordinar la renovación.', 'Cobrar las cuotas que vencen.'],
    reporte: 'Este módulo ES el reporte; el botón Excel baja lo que se está viendo.',
    pasoAPaso: ['Elegir Contratos o Alquileres.', 'Elegir los días.', 'Revisar y exportar a Excel.'],
  },

  // ─── IMPUESTOS ───────────────────────────────────────────────────────────────

  'generar': {
    titulo: 'Generar Impuesto',
    icono: 'bi-file-earmark-ruled',
    color: 'warning',
    resumen: 'Calcula el impuesto de arrendamiento del mes desde los contratos vigentes, como FoxPro.',
    finalidad:
      'Declarar la renta de primera categoría del mes: salen todos los contratos en situación ACTUAL con su pago ' +
      'mensual, se pasan a soles con el tipo de cambio del período y se graba lo marcado.',
    pasos: [
      { titulo: 'Elegir el período', desc: 'Salen los contratos vigentes, todos marcados, con el tipo de cambio del período (o la compra SUNAT del último día del mes).', icono: 'bi-calendar-month',
        imagen: '/tutoriales/impuestos/generar-01.webp',
        ratio: 4.089,
        senales: [
          'Elige el periodo que vas a declarar.',
          'El tipo de cambio del periodo, que viene del periodo elegido.',
          'La fecha de emision.',
          'Generar arma la propuesta con los contratos vigentes de ese mes.',
          'Grabar guarda solo las tiendas que dejaste marcadas.',
        ],
      },
      { titulo: 'Tipo de cambio', desc: 'Si hace falta, cámbialo y pulsa «Generar» para recalcular.', icono: 'bi-currency-exchange' },
      { titulo: 'Marcar', desc: 'Desmarca lo que no se declara este mes.', icono: 'bi-check2-square' },
      { titulo: 'Grabar', desc: 'Guarda los marcados como la declaración del período (reemplaza lo grabado antes).', icono: 'bi-save' },
    ],
    tips: [
      'Soles = monto × tipo de cambio (o el monto si está en soles) e impuesto = soles × % de renta, los dos subidos al sol entero, como FoxPro.',
      'Persona natural (renta de primera categoría): IGV 0 % en Constantes.',
      '«Ver grabado» muestra lo que quedó guardado y si ya se pagó.',
    ],
    errores: [
      'Si ya se registró algún pago a SUNAT, el período no se vuelve a grabar entero: corrige las filas en Datos de SUNAT.',
      'Con contratos en dólares hace falta el tipo de cambio.',
    ],
    queHacerDespues: ['Pagar en SUNAT y registrar el Nº de orden y la fecha en Datos de SUNAT.'],
    reporte: 'Impuestos → Consulta por Período | Reporte de Impuestos',
    pasoAPaso: ['Elegir el período.', 'Revisar el tipo de cambio y pulsar «Generar».', 'Desmarcar lo que no va.', 'Grabar.'],
  },

  'periodos': { titulo: 'Períodos de Impuestos', icono: 'bi-calendar2-check', color: 'warning', resumen: 'Un período por mes con su vencimiento y su tipo de cambio.', finalidad: 'Crear el mes a declarar, anotar la fecha límite de pago a SUNAT y el tipo de cambio con que se declara (vacío = compra SUNAT del último día del mes).', pasos: [{ titulo: 'Nuevo período', desc: 'Año, mes, vencimiento y, si quieres, el tipo de cambio.', icono: 'bi-plus-circle',
        imagen: '/tutoriales/impuestos/periodos-01.webp',
        ratio: 2.562,
        senales: [
          '«Nuevo periodo» da de alta el mes que vas a declarar.',
          'Cerrar un periodo lo deja fijo: ya no se vuelve a generar entero.',
          'La fecha de vencimiento del pago a SUNAT de ese periodo.',
          'El tipo de cambio que se usa para ese periodo.',
          'Y cuantas tiendas se declararon.',
        ],
      }, { titulo: 'Editar', desc: 'El lápiz cambia el vencimiento o el tipo de cambio.', icono: 'bi-pencil' }, { titulo: 'Cerrar', desc: 'Cerrado ya no se graba ni se corrige; se puede reabrir.', icono: 'bi-lock' }], tips: ['La columna Declaradas dice cuántas tiendas se grabaron y cuántas ya tienen el pago registrado.', 'Un período creado por error se borra mientras no tenga filas.'], errores: [], queHacerDespues: ['Generar el impuesto del período.'], reporte: 'Impuestos → Reporte de Impuestos', pasoAPaso: ['Crear el período con su vencimiento.', 'Generar y grabar.', 'Registrar los pagos.', 'Cerrar.'] },

  'sunat': { titulo: 'Datos de SUNAT', icono: 'bi-bank', color: 'danger', resumen: 'Registra el pago del impuesto de cada tienda y corrige la declaración, como FoxPro.', finalidad: 'Anotar, tienda por tienda, el Nº de orden, la fecha de pago, el interés moratorio y el importe pagado; corregir filas o agregar líneas.', pasos: [{ titulo: 'Elegir el período', desc: 'Sale lo grabado en Generar Impuesto.', icono: 'bi-calendar',
        imagen: '/tutoriales/impuestos/sunat-01.webp',
        ratio: 2.848,
        senales: [
          'Elige el periodo cuyo pago vas a registrar.',
          'Ver trae las tiendas declaradas de ese periodo.',
          'Grabar guarda los datos del pago de cada fila.',
          'El piso de la tienda.',
          'El inquilino que figura en la declaracion.',
          'Y su RUC o DNI, que es lo que va en el formulario de SUNAT.',
        ],
      }, { titulo: 'Escribir', desc: 'Al cambiar el monto o el tipo de cambio se recalculan soles, tributo e importe (al sol entero); al corregir el tributo o el interés, el importe es la suma.', icono: 'bi-pencil-square' }, { titulo: 'Grabar', desc: 'Guarda las filas cambiadas (en amarillo).', icono: 'bi-save' }], tips: ['«Agregar línea» sirve para una tienda que no salió en Generar.', 'Una tienda cuenta como pagada cuando tiene fecha de pago o Nº de orden.'], errores: ['Un período cerrado no se corrige: reábrelo en Periodos.'], queHacerDespues: ['Revisar el Reporte de Impuestos del año.'], reporte: 'Impuestos → Reporte de Impuestos (por tienda, con los pagos).', pasoAPaso: ['Elegir el período.', 'Escribir Nº de orden, fecha e interés.', 'Grabar.'] },

  'por-periodo': { titulo: 'Consulta por Período', icono: 'bi-calendar3', color: 'warning', resumen: 'Lo declarado en un período, tienda por tienda, con su pago a SUNAT.', finalidad: 'Ver moneda, monto, tipo de cambio, alquiler en soles, tributo, interés, importe, fecha de pago y Nº de orden de cada tienda.', pasos: [{ titulo: 'Elegir el período', desc: 'Y pulsar «Ver».', icono: 'bi-calendar',
        imagen: '/tutoriales/impuestos/impuestos-por-periodo-01.webp',
        ratio: 4.748,
        senales: [
          'Elige el periodo que quieres consultar.',
          'Ver trae lo declarado y lo pagado de ese mes.',
        ],
      }, { titulo: 'Buscar', desc: 'Filtra por tienda, nombre o RUC.', icono: 'bi-search' }], tips: ['El Excel baja lo que se está viendo.'], errores: [], queHacerDespues: [], reporte: 'Este módulo ES la consulta de impuestos por período.', pasoAPaso: ['Elegir el período.', 'Ver.', 'Exportar.'] },

  'reporte': { titulo: 'Reporte de Impuestos', icono: 'bi-file-earmark-bar-graph', color: 'warning', resumen: 'Pago de impuestos de arrendamiento del año, por tienda y por mes.', finalidad: 'Como el reporte de FoxPro: por tienda, cada período con fecha de pago, Nº de orden, monto, tributo, interés y total, con subtotales y total general; y el resumen mes a mes.', pasos: [{ titulo: 'Elegir el año', desc: 'Y pulsar «Ver».', icono: 'bi-calendar',
        imagen: '/tutoriales/impuestos/impuestos-reporte-01.webp',
        ratio: 4.748,
        senales: [
          'Elige el ano.',
          'Ver arma el reporte: el detalle por tienda y el resumen mes a mes.',
        ],
      }, { titulo: 'Por tienda / Por mes', desc: 'Cambia la vista.', icono: 'bi-layout-split' }, { titulo: 'Excel', desc: 'Baja la vista actual.', icono: 'bi-download' }], tips: ['«Sin pago» cuenta las tiendas sin fecha de pago ni Nº de orden.'], errores: [], queHacerDespues: [], reporte: 'Este módulo ES el reporte.', pasoAPaso: ['Elegir el año.', 'Ver.', 'Exportar.'] },

  // ─── OTROS REPORTES ──────────────────────────────────────────────────────────

  'detalle-ingresos': { titulo: 'Detalle de Ingresos', icono: 'bi-list-columns', color: 'success', resumen: 'Desglose detallado de todos los ingresos cobrados por concepto y tienda.', finalidad: 'Ver el detalle de cada cobro realizado: tienda, concepto, monto y fecha.', pasos: [{ titulo: 'Seleccionar período', desc: 'Elige el mes o rango.', icono: 'bi-calendar-range',
        imagen: '/tutoriales/reportes/detalle-ingresos-01.webp',
        ratio: 2.08,
        senales: [
          'Desde: la primera fecha del periodo que quieres revisar.',
          'Hasta: la ultima.',
          'Aceptar arma el detalle recibo por recibo del periodo elegido.',
        ],
      }, { titulo: 'Filtrar', desc: 'Filtra por tienda, concepto o piso.', icono: 'bi-funnel' }], tips: ['Útil para auditorías y verificación de pagos específicos.'], errores: [], queHacerDespues: [], reporte: 'Este módulo ES el reporte.', pasoAPaso: ['Seleccionar período.', 'Aplicar filtros.', 'Exportar.'] },

  'recibos-anulados': { titulo: 'Recibos Anulados', icono: 'bi-x-square', color: 'danger', resumen: 'Recibos de cobranza y egresos de caja anulados en el periodo.', finalidad: 'Auditar las anulaciones: qué se anuló, cuándo, a quién correspondía y por cuánto.', pasos: [{ titulo: 'Seleccionar período', desc: 'Filtra por la fecha de ANULACIÓN (un recibo de agosto anulado en septiembre sale en septiembre).', icono: 'bi-calendar',
        imagen: '/tutoriales/reportes/recibos-anulados-01.webp',
        ratio: 2.08,
        senales: [
          'Desde: primera fecha.',
          'Hasta: ultima fecha.',
          'Buscar anulados trae los recibos que se anularon en ese rango.',
          'El numero del recibo anulado.',
          'La fecha que llevaba el recibo.',
          'Y de que tipo era: cobranza, mantenimiento o egreso.',
        ],
      }, { titulo: 'Revisar', desc: 'Cada fila muestra el recibo, su fecha, tienda, contrato, nombre, caja e importe en su moneda.', icono: 'bi-eye' }], tips: ['Los totales se muestran por moneda.'], errores: [], queHacerDespues: [], reporte: 'Este módulo ES el reporte.', pasoAPaso: ['Seleccionar período.', 'Revisar anulaciones.'] },

  'acumulado-ingresos': { titulo: 'Acumulado de Ingresos', icono: 'bi-graph-up', color: 'success', resumen: 'Vista acumulada de ingresos por mes para comparar tendencias anuales.', finalidad: 'Comparar ingresos mes a mes y año a año para analizar tendencias.', pasos: [{ titulo: 'Seleccionar año', desc: 'Elige el año a analizar.', icono: 'bi-calendar',
        imagen: '/tutoriales/reportes/acumulado-ingresos-01.webp',
        ratio: 2.08,
        senales: [
          'Elige el ano.',
          'Consultar arma el acumulado de lo cobrado, mes a mes y por concepto.',
        ],
      }], tips: ['Útil para presentaciones a directivos o propietarios.'], errores: [], queHacerDespues: [], reporte: 'Este módulo ES el reporte.', pasoAPaso: ['Seleccionar año.', 'Analizar tendencias mensuales.'] },

  'acumulado-egresos': { titulo: 'Acumulado de Egresos', icono: 'bi-graph-down', color: 'danger', resumen: 'Egresos del año por mes y caja, y el detalle por concepto de egreso.', finalidad: 'Comparar el gasto mes a mes y saber cuánto salió por cada concepto (retiros, seguridad, mantenimiento, bancos…), como el acumulado de FoxPro.', pasos: [{ titulo: 'Seleccionar año', desc: 'Elige el año y presiona Consultar.', icono: 'bi-calendar',
        imagen: '/tutoriales/reportes/acumulado-egresos-01.webp',
        ratio: 2.08,
        senales: [
          'Elige el ano.',
          'Consultar arma el acumulado de lo pagado, mes a mes y por concepto.',
        ],
      }, { titulo: 'Mes a mes', desc: 'Cuadro por mes y caja (alquiler / mantenimiento), en soles y en dólares.', icono: 'bi-table' }, { titulo: 'Por concepto', desc: 'Debajo, cada concepto de egreso con cuántas salidas tuvo y su total; se exporta a Excel aparte.', icono: 'bi-tags' }], tips: ['El detalle por concepto es el que sirve para rendir cuentas de los retiros de los propietarios.'], errores: [], queHacerDespues: ['Comparar con el Movimiento de Caja del mismo período.'], reporte: 'Este módulo ES el reporte; hay un Excel para el cuadro mensual y otro para el detalle por concepto.', pasoAPaso: ['Seleccionar año.', 'Consultar.', 'Revisar el mes a mes y el detalle por concepto.'] },

  'detalle-gastos': { titulo: 'Detalle de Gastos', icono: 'bi-receipt-cutoff', color: 'warning', resumen: 'Desglose de todos los egresos de caja por concepto y fecha.', finalidad: 'Ver el detalle de cada gasto registrado: concepto, monto, proveedor y fecha.', pasos: [{ titulo: 'Seleccionar período', desc: 'Elige el mes o rango.', icono: 'bi-calendar-range',
        imagen: '/tutoriales/reportes/detalle-gastos-01.webp',
        ratio: 2.08,
        senales: [
          'Desde: primera fecha del periodo.',
          'Hasta: ultima fecha.',
          'Si buscas un tipo de gasto concreto, escribelo aqui: LUZ, AGUA, lo que sea.',
          'Buscar gastos arma el listado.',
          'La fecha del gasto.',
          'El concepto al que se cargo.',
          'Y a quien se le pago.',
        ],
      }], tips: ['Útil para comparar gastos entre meses y detectar gastos inusuales.'], errores: [], queHacerDespues: [], reporte: 'Este módulo ES el reporte.', pasoAPaso: ['Seleccionar período.', 'Revisar gastos.', 'Exportar.'] },

  'deudas-mantenimiento': { titulo: 'Deudas de Mantenimiento', icono: 'bi-tools', color: 'warning', resumen: 'Saldo vencido de mantenimiento por tienda.', finalidad: 'Ver qué tiendas deben mantenimiento ya vencido (cuotas y cargos pasados su vencimiento, menos lo cobrado), como el reporte de Deudores.', pasos: [{ titulo: 'Revisar', desc: 'La lista muestra el saldo de cada tienda; "Solo con deuda" oculta las que están al día.', icono: 'bi-list',
        imagen: '/tutoriales/reportes/deudas-mantenimiento-01.webp',
        ratio: 1.808,
        senales: [
          'Buscar por tienda o nombre.',
          'Marca «solo deudores» para dejar fuera a los que estan al dia.',
          'Y «por vencer» para ver a quien se le vence pronto.',
          'Excel baja la lista tal como se ve, con los filtros puestos.',
          'El nombre del inquilino.',
          'Su piso.',
          'Y lo que debe en soles.',
        ],
      }, { titulo: 'Deuda por vencer', desc: 'Marca "Incluir lo que aún no vence" para sumar también lo generado que todavía no vence.', icono: 'bi-calendar-plus' }], tips: ['Úsalo después de generar Gastos de Mantenimiento o Energía y pasado el vencimiento, para ver quién no pagó.'], errores: [], queHacerDespues: ['Ir a Cobranzas para cobrar el mantenimiento pendiente.'], reporte: 'Este módulo ES el reporte.', pasoAPaso: ['Revisar la lista.', 'Marcar "Incluir lo que aún no vence" si se quiere ver todo lo generado.', 'Exportar a Excel si hace falta.'] },

  'por-concepto': { titulo: 'Ingresos por Concepto', icono: 'bi-pie-chart', color: 'primary', resumen: 'Agrupa los ingresos cobrados por tipo de concepto: alquiler, mantenimiento, energía, etc.', finalidad: 'Ver cuánto representa cada concepto en el total de ingresos del período.', pasos: [{ titulo: 'Seleccionar período', desc: 'Elige el mes o rango.', icono: 'bi-calendar-range',
        imagen: '/tutoriales/reportes/por-concepto-01.webp',
        ratio: 2.08,
        senales: [
          'Desde: primera fecha del periodo.',
          'Hasta: ultima fecha.',
          'Consultar reparte lo cobrado entre los conceptos: alquiler, mantenimiento, luz, agua y el resto.',
        ],
      }], tips: ['Muestra qué concepto genera más ingresos para la galería.'], errores: [], queHacerDespues: [], reporte: 'Este módulo ES el reporte.', pasoAPaso: ['Seleccionar período.', 'Analizar distribución por concepto.'] },

  'reporte-egreso-caja': { titulo: 'Reporte de Egreso de Caja', icono: 'bi-cash-stack', color: 'danger', resumen: 'Detalle de todos los egresos de caja del período seleccionado.', finalidad: 'Auditar y revisar los egresos de caja registrados en el período.', pasos: [{ titulo: 'Seleccionar período', desc: 'Elige el día, semana o mes.', icono: 'bi-calendar',
        imagen: '/tutoriales/comprobantes/reporte-egreso-caja-01.webp',
        ratio: 2.08,
        senales: [
          'Desde: primera fecha del periodo.',
          'Hasta: ultima fecha.',
          'Si buscas un concepto concreto, escribelo aqui.',
          'Buscar arma el listado de egresos del periodo.',
          'La fecha de cada egreso.',
          'Su concepto.',
          'Y a que grupo se cargo: alquileres o mantenimiento.',
        ],
      }, { titulo: 'Revisar', desc: 'Verás cada egreso con su concepto, monto y usuario que lo registró.', icono: 'bi-list' }], tips: [], errores: [], queHacerDespues: [], reporte: 'Este módulo ES el reporte.', pasoAPaso: ['Seleccionar período.', 'Revisar egresos.', 'Exportar.'] },

  'consulta-cobranzas': {
    titulo: 'Control de Cobranzas',
    icono: 'bi-search',
    color: 'primary',
    resumen: 'Revisa lo que cobró cada cajero y da por revisados sus recibos (Control de Cobranza de Usuarios).',
    finalidad:
      'Buscar los recibos cobrados por tienda, cliente, concepto, fechas o cajero, ver el total cobrado por moneda y ' +
      'marcar los recibos ya controlados. La marca guarda la fecha y la hora del control, como el formulario de FoxPro.',
    pasos: [
      { titulo: 'Filtrar', desc: 'Elige el cajero (Usuario), las fechas y, si quieres, «Sin revisar» en Control.', icono: 'bi-funnel',
        imagen: '/tutoriales/comprobantes/consulta-cobranzas-01.webp',
        ratio: 2.08,
        senales: [
          'Busca por codigo de tienda si ya sabes cual es.',
          'O filtra por piso para ver todo un nivel.',
          'Tambien vale el nombre del inquilino o su DNI.',
          'Buscar trae los cobros que coinciden, con su recibo y su fecha.',
        ],
      },
      { titulo: 'Buscar', desc: 'Arriba de la tabla verás cuántos recibos hay, el total cobrado en soles y en dólares y cuántos faltan revisar.', icono: 'bi-search' },
      { titulo: 'Marcar', desc: 'Marca las filas (o la casilla del encabezado para toda la página) y pulsa «Dar por revisados».', icono: 'bi-check2-all' },
      { titulo: 'Corregir', desc: 'Si marcaste uno por error, selecciónalo y pulsa «Quitar revisión».', icono: 'bi-arrow-counterclockwise' },
    ],
    tips: [
      '«Incluir anulados» muestra también los recibos anulados, tachados; no suman al total.',
      'Un recibo ya revisado conserva la fecha y la hora de su primera revisión.',
      'El Excel incluye la columna Control.',
    ],
    errores: [],
    queHacerDespues: ['Para anular un recibo mal cobrado, usa Anulación de Recibos.'],
    reporte: 'Esta pantalla es el control; para totales por día usa Reportes → Movimiento de Caja.',
    pasoAPaso: ['Filtrar por cajero y fechas.', 'Buscar.', 'Marcar los recibos revisados.', 'Dar por revisados.'],
  },

  'gastos': { titulo: 'Registro de Gastos', icono: 'bi-receipt', color: 'warning', resumen: 'Registra gastos operativos de la galería.', finalidad: 'Ingresar gastos operativos asociados al funcionamiento de la galería.', pasos: [{ titulo: 'Nuevo gasto', desc: 'Ingresa concepto, monto y fecha.', icono: 'bi-plus',
        imagen: '/tutoriales/comprobantes/gastos-01.webp',
        ratio: 1.78,
        senales: [
          'El tipo de comprobante que te dieron: factura, boleta o recibo.',
          'Su numero, tal como figura en el papel.',
          'La fecha del comprobante.',
          'Grabar registra el gasto. A partir de ahi aparece en la caja y en el reporte de gastos.',
        ],
      }], tips: [], errores: [], queHacerDespues: ['Ver en Reportes → Detalle de Gastos.'], reporte: 'Reportes → Detalle de Gastos', pasoAPaso: ['Nuevo gasto.', 'Ingresar datos.', 'Guardar.'] },

  'recibos-mantenimiento': { titulo: 'Recibos de Mantenimiento', icono: 'bi-file-earmark-check', color: 'secondary', resumen: 'Cuadro del mes por tienda, aviso de pago impreso y memorándum de deuda de mantenimiento.', finalidad: 'Ver, para un mes, lo que se le cargó a cada tienda por concepto (mantenimiento, energía, agua…), lo que quedó sin pagar de los meses anteriores y lo cobrado; imprimir el aviso que se reparte a cada tienda y el memorándum para los que deben. Es el cuadro de FoxPro.', pasos: [{ titulo: 'Elegir el mes', desc: 'Mes y año, y "Mostrar". Arriba se ven la lectura del medidor, el último día de pago y el corte de luz (el día siguiente).', icono: 'bi-calendar',
        imagen: '/tutoriales/comprobantes/recibos-mantenimiento-01.webp',
        ratio: 2.08,
        senales: [
          'El mes del cuadro que quieres ver.',
          'El ano.',
          'Mostrar arma el cuadro de mantenimiento del mes, tienda por tienda.',
        ],
      }, { titulo: 'Revisar el cuadro', desc: 'Una columna por concepto del mes, total del mes, saldo anterior (cargos de meses anteriores), total, cobrado (con descuentos), S.A. real (lo que quedó sin pagar antes) y por cobrar.', icono: 'bi-table' }, { titulo: 'Imprimir avisos', desc: 'Un aviso por tienda (o solo la tienda indicada) con sus conceptos, total del mes, saldo anterior, importe total a pagar, la nota, el último día de pago y el corte de luz.', icono: 'bi-receipt' }, { titulo: 'MEMO', desc: 'Memorándum "DEUDA DE MANTENIMIENTO – PENDIENTE DE PAGO" para las tiendas que deben, con estado de cuenta opcional.', icono: 'bi-envelope-exclamation' }], tips: ['"Solo con cargo en el mes" deja lo que mostraba FoxPro; desmárcalo para ver también a quien debe meses anteriores sin cargo este mes.', 'Si el inquilino pagó o tuvo descuento en parte del mes, el aviso lo resta en "Menos: pagado y descontado del mes".', 'Las lecturas del aviso son las del padrón en este momento.'], errores: ['Si no aparece un concepto, todavía no se generó para ese mes (Gastos de Mantenimiento o Energía).'], queHacerDespues: ['Repartir los avisos.', 'Pasado el último día de pago, emitir el memorándum a los que deben.'], reporte: 'Este módulo ES el reporte: «Imprimir cuadro» abre el visor con la hoja tal como sale impresa, y desde ahí se imprime o se descarga el PDF.', pasoAPaso: ['Elegir mes y año.', 'Mostrar.', 'Imprimir avisos (todas o una tienda).', 'MEMO para los que deben.'] },

  'deuda-arbitrios': { titulo: 'Cálculo de Arbitrios', icono: 'bi-building-check', color: 'secondary', resumen: 'Calcula lo que la administración paga de arbitrios por cada tienda y lo guarda con su historial.', finalidad: 'El arbitrio es lo que la administración le paga a la municipalidad por cada tienda: no se le cobra al inquilino. Se calcula para todas las tiendas del catálogo, tengan o no contrato, con su metraje por el factor vigente (soles por m²). Cada guardado registra el arbitrio de todas las tiendas del mes, reemplaza al guardado anterior y queda en el historial.', pasos: [{ titulo: 'Definir el factor', desc: 'Pulsa "Cambiar" junto al factor vigente y escribe los soles por m². Si tienes el monto total del recibo municipal, el modal calcula el factor dividiéndolo entre los metros de la galería. Cada cambio queda en el histórico con su fecha y usuario.', icono: 'bi-sliders',
        imagen: '/tutoriales/comprobantes/deuda-arbitrios-01.webp',
        ratio: 1.841,
        senales: [
          'El mes que vas a calcular.',
          'El ano.',
          'Busca una tienda concreta si hace falta.',
          '«Cambiar» permite ajustar el factor con el que se reparte el arbitrio.',
          'La tienda.',
          'Su inquilino.',
          'Y los metros cuadrados, que son los que reparten el importe.',
        ],
      }, { titulo: 'Revisar el mes', desc: 'Elige el período. Si todavía no se guardó, todas las tiendas empiezan marcadas con el importe calculado, salvo las registradas como libres; si ya se guardó, aparecen como quedaron. Desmarca las que no correspondan y corrige el importe donde haga falta (Enter pasa a la siguiente).', icono: 'bi-check2-square' }, { titulo: 'Guardar', desc: '"Guardar arbitrios" muestra el resumen y pide escribir el período (por ejemplo SETIEMBRE 2026). Si el mes ya estaba guardado, lo reemplaza; el guardado anterior queda en el historial.', icono: 'bi-shield-lock' }], tips: ['El factor se guarda hasta que alguien lo cambie; no hay que escribirlo cada mes.', '"Redondear" sube cada importe al sol entero siguiente (69.30 → 70), como el sistema anterior: se decide al guardar y el historial anota si el guardado fue redondeado.', 'El arbitrio no crea deudas ni aparece en Cobranzas: lo paga la administración.', 'El metraje viene del catálogo de tiendas y solo se cambia en Mantenimiento → Tiendas: pulsa los m² de una tienda para abrirla y después "Actualizar".', 'Marcar o desmarcar en bloque actúa solo sobre las tiendas visibles: filtra primero (por piso, por ejemplo).', '"Con cambios" muestra lo que tocaste y "Deshacer cambios" lo deja como estaba; "Volver al calculado" aplica el factor vigente.', '"Copiar del mes anterior" trae los importes y las tiendas desmarcadas del último guardado del mes anterior.', 'Las tiendas registradas como libres en el catálogo empiezan desmarcadas, como en el sistema anterior.'], errores: ['Sin factor configurado no se puede guardar.', 'Si el texto de confirmación no es el período, no se guarda.', 'Si no cambió nada respecto del último guardado, no se guarda otra vez.', 'Una tienda sin metraje sale con importe cero: corrige su metraje en Tiendas.'], queHacerDespues: ['Revisar "Historial" para ver lo guardado de cada tienda en cada guardado.'], reporte: 'Historial de guardados, dentro de la pantalla', pasoAPaso: ['Definir o revisar el factor por m².', 'Elegir el período.', 'Desmarcar las tiendas que no correspondan y corregir importes si hace falta.', 'Pulsar "Guardar arbitrios" y escribir el período para confirmar.'] },

  'cobranza2': { titulo: 'Cobranzas (Padrón)', icono: 'bi-cash-coin', color: 'success', resumen: 'Cobranza directa desde el padrón de tiendas.', finalidad: 'Registrar pagos directamente desde la vista del padrón de tiendas.', pasos: [{ titulo: 'Seleccionar tienda', desc: 'Desde el padrón, clic en el botón de cobranza de la tienda.', icono: 'bi-shop',
        imagen: '/tutoriales/comprobantes/cobranza-01.webp',
        ratio: 2.08,
        senales: [
          'Si vas a reimprimir un recibo ya emitido, escribe su numero aqui.',
          'Para cobrar, filtra por codigo de tienda, nombre del inquilino, numero de registro o nivel.',
          'Reimprimir saca otra copia del recibo que pusiste arriba.',
          'El Reg. es el numero del contrato.',
          'El inquilino al que vas a cobrar.',
          'Y su nivel. Haz clic en la fila para entrar a cobrarle.',
        ],
      }, { titulo: 'Registrar pago', desc: 'Sigue el mismo proceso que en Comprobantes → Cobranzas.', icono: 'bi-cash-coin' },
      {
        titulo: 'La pantalla de cobro',
        desc: 'Al elegir la tienda se abre el cobro, partido en tres bloques.',
        icono: 'bi-layout-three-columns',
        imagen: '/tutoriales/comprobantes/cobranza-02.webp',
        ratio: 1.072,
        senales: [
          'Los datos de la tienda y su inquilino, para confirmar que es a quien vas a cobrar.',
          'El paso 2 es el cobro del alquiler, con lo que debe y en que moneda.',
          'Y el paso 3, el cobro del mantenimiento. Se pueden cobrar los dos o solo uno.',
        ],
      },
      {
        titulo: 'Cobrar el alquiler',
        desc: 'El bloque del alquiler, por dentro.',
        icono: 'bi-cash-coin',
        imagen: '/tutoriales/comprobantes/cobranza-03.webp',
        ratio: 0.539,
        senales: [
          'Marca las cuotas que te va a pagar. Se pueden marcar varias o solo una.',
          '«Usar monto» reparte lo que te entrega entre las cuotas marcadas, de la mas vieja a la mas nueva.',
          '«Grabar alquiler» emite el recibo. Si es en dolares y no hay tipo de cambio del dia cargado, el boton queda deshabilitado.',
        ],
      },
    ], tips: ['Es un acceso rápido desde el padrón — el proceso es igual a Cobranzas.', 'No se puede cobrar más que el saldo pendiente. Si la tienda no debe nada, marca «Aceptar pago sin saldo» para registrar un adelanto.', 'La fecha del recibo es la de hoy; solo un administrador puede registrar un cobro de otro día (nunca uno futuro).', 'Reimprimir: escribe el número del recibo arriba (CO-00014 o solo 14) y pulsa "Reimprimir". Sale igual que el original, marcado como reimpresión (y como anulado si lo está), con el usuario y la hora en que se cobró.', 'Un contrato antiguo sin cuotas se cobra por su saldo: meses × pago mensual menos lo pagado, como FoxPro.', 'Tras renovar, la lista muestra una fila por contrato: el vigente y el anterior, que puede seguir debiendo.'], errores: ['«El monto es mayor que el saldo pendiente»: cobra como máximo el saldo y revisa las cuotas marcadas.'], queHacerDespues: ['Verificar en Cuenta Corriente.'], reporte: 'Reportes → Movimiento de Caja', pasoAPaso: ['Ir al Padrón.', 'Clic en botón Cobranza de la tienda.', 'Registrar pago.'] },
  'inicio': {
    titulo: 'Inicio',
    icono: 'bi-speedometer2',
    color: 'primary',
    resumen: 'El tablero con el que arranca el dia: lo cobrado, lo que se debe y lo que falta hacer.',
    finalidad: 'Ver de un vistazo como va la galeria sin entrar a ningun reporte. Cada rol ve solo las secciones que le tocan.',
    pasos: [
      {
        titulo: 'Leer el tablero',
        desc: 'Es la primera pantalla al entrar. Las cifras salen de los mismos reportes, asi que cuadran con ellos.',
        icono: 'bi-speedometer2',
        imagen: '/tutoriales/admin/inicio-01.webp',
        ratio: 1.573,
        senales: [
          'Las cifras del dia y del mes: lo cobrado, cuantos recibos y la deuda vencida. Los dolares van aparte de los soles.',
          'Los pendientes del mes: cuotas por generar, energia, mantenimiento, el tipo de cambio del dia y el impuesto del mes anterior. Cada uno lleva al sitio donde se resuelve.',
          'Los accesos directos a lo que mas se usa, segun tu rol.',
          'Y el resumen de caja con los ultimos movimientos, los mayores deudores y los proximos vencimientos.',
        ],
      },
    ],
    tips: [
      'Si una seccion no te aparece, es que tu rol no tiene ese modulo: no es un error.',
      'Las cifras se calculan al abrir la pantalla. Para refrescarlas, vuelve a entrar.',
    ],
    errores: [
      'Tomar la deuda vencida del tablero como cifra final sin mirar el reporte de Deudores, que la desglosa tienda por tienda.',
    ],
    queHacerDespues: [
      'Empezar por los pendientes del mes: son los que dejan la galeria al dia.',
    ],
    reporte: 'Las cifras salen de Movimiento de Caja, Deudores y Fechas de Vencimiento.',
  },
  'padron-tiendas': {
    titulo: 'Padron de Tiendas (Situacion Actual)',
    icono: 'bi-building-fill',
    color: 'primary',
    resumen: 'El estado de cada contrato: lo que debe, hasta cuando esta al dia y si se le mando memorandum.',
    finalidad: 'Ver de un golpe la situacion de todos los contratos para saber a quien reclamar, y emitir los memorandums de cobranza.',
    pasos: [
      {
        titulo: 'Revisar la situacion de cada contrato',
        desc: 'Es la pantalla desde la que se decide a quien reclamar.',
        icono: 'bi-building-fill',
        imagen: '/tutoriales/mantenimiento/padron-tiendas-01.webp',
        ratio: 2.08,
        senales: [
          'Busca por tienda, inquilino, numero de registro o DNI.',
          'O filtra por una tienda concreta.',
          'Y por estado: todos los contratos o solo los que tienen saldo sin cancelar.',
          'MEMO emite el memorandum de cobranza a los que quedaron marcados.',
          '«Ver Todos» quita los filtros y muestra el padron completo.',
          'El Reg. es el numero del contrato.',
          'El inquilino.',
          'Y el area de la tienda.',
        ],
      },
    ],
    tips: [
      'La columna «Memo» dice cual fue el ultimo memorandum que recibio ese contrato y cuando.',
      'Si lo vencido no cambio desde el ultimo memorandum, la fila entra desmarcada para no repetirlo.',
    ],
    errores: [
      'Emitir memorandum a quien ya lo recibio por el mismo importe: el sistema avisa, conviene hacerle caso.',
    ],
    queHacerDespues: [
      'Con los memorandums emitidos, cobrar desde Cobranza a quien se acerque a pagar.',
    ],
    reporte: 'Reportes -> Deudores | Reportes -> Fechas de Vencimiento',
  },
  'plantilla-contrato': {
    titulo: 'Plantilla de Contrato',
    icono: 'bi-file-earmark-text',
    color: 'secondary',
    resumen: 'El texto del contrato que se imprime, con los marcadores que el sistema rellena solo.',
    finalidad: 'Dejar escrito el clausulado del contrato de arrendamiento una sola vez. Al generar el contrato de una tienda, el sistema reemplaza los marcadores por los datos reales.',
    pasos: [
      {
        titulo: 'Editar el clausulado',
        desc: 'Se escribe una vez y vale para todos los contratos que se generen despues.',
        icono: 'bi-pencil-square',
        imagen: '/tutoriales/mantenimiento/plantilla-contrato-01.webp',
        ratio: 0.573,
        senales: [
          'Aqui va el texto del contrato. Los marcadores entre llaves los reemplaza el sistema con los datos de cada tienda e inquilino.',
          'Guardar cambios deja la plantilla lista. Los contratos ya generados no cambian: se quedan con el texto que tenian.',
        ],
      },
    ],
    tips: [
      'No borres los marcadores: si falta uno, el contrato sale con el hueco en blanco.',
      'Conviene generar un contrato de prueba despues de tocar la plantilla, para ver como queda impreso.',
    ],
    errores: [
      'Cambiar la plantilla pensando que corrige los contratos ya emitidos. No lo hace: solo vale para los siguientes.',
    ],
    queHacerDespues: [
      'Ir a Contratos y generar uno para revisar como sale el documento.',
    ],
    reporte: 'El contrato se descarga en Word o PDF desde la pantalla de Contratos.',
  },
  'configuracion-galeria': {
    titulo: 'Configuracion de Galeria',
    icono: 'bi-gear-wide-connected',
    color: 'secondary',
    resumen: 'Los limites de los archivos que se suben a las fichas de las tiendas.',
    finalidad: 'Decidir que tipos de archivo se aceptan y cuantos se pueden subir por tienda, para que el servidor no se llene.',
    pasos: [
      {
        titulo: 'Ajustar los limites de archivos',
        desc: 'Se toca una vez al montar la galeria y rara vez despues.',
        icono: 'bi-gear-wide-connected',
        imagen: '/tutoriales/mantenimiento/configuracion-galeria-01.webp',
        ratio: 1.73,
        senales: [
          'Los formatos de imagen que se aceptan al subir documentos de una tienda.',
          'Cuantas imagenes como maximo por tienda.',
          'Y cuantos PDF.',
          '«Guardar todo» aplica los limites. Los archivos ya subidos no se tocan.',
        ],
      },
    ],
    tips: [
      'Subir el limite no recupera espacio: solo permite subir mas. Conviene mirar antes el Estado del Sistema.',
    ],
    errores: [
      'Bajar el limite por debajo de lo que ya hay subido: los archivos existentes siguen, pero no se podran agregar mas.',
    ],
    queHacerDespues: [
      'Ir al Padron y subir los documentos de las tiendas que falten.',
    ],
    reporte: 'El espacio ocupado se ve en Estado del Sistema.',
  },
  'salud-sistema': {
    titulo: 'Estado del Sistema',
    icono: 'bi-activity',
    color: 'info',
    resumen: 'Como esta el servidor y la base de datos: espacio, respaldos y tamano del registro.',
    finalidad: 'Saber si el sistema tiene sitio y si los respaldos se estan tomando, antes de que sea un problema. Solo lo ven los administradores.',
    pasos: [
      {
        titulo: 'Revisar el estado',
        desc: 'Conviene mirarlo una vez al mes, o cuando el sistema vaya lento.',
        icono: 'bi-activity',
        imagen: '/tutoriales/mantenimiento/salud-sistema-01.webp',
        ratio: 0.657,
        senales: [
          'El modo de recuperacion de la base: dice como se estan guardando los cambios.',
          'El espacio que ocupan los datos.',
          'Y el que ocupa el registro de transacciones. Si el registro es mucho mayor que los datos, hay que avisar a quien administra el servidor.',
        ],
      },
    ],
    tips: [
      'Un registro mucho mas grande que los datos suele significar que faltan respaldos programados.',
      'Esta pantalla no arregla nada: informa. Lo que muestre se resuelve en el servidor.',
    ],
    errores: [
      'Dejar pasar el aviso de espacio: cuando el disco se llena, la base deja de aceptar cobros.',
    ],
    queHacerDespues: [
      'Si algo esta en rojo, avisar a quien administra el servidor con lo que muestra esta pantalla.',
    ],
    reporte: 'Esta pantalla ES el reporte del estado del sistema.',
  },
};

// ─── FLUJOS DE TRABAJO ───────────────────────────────────────────────────────
// Procesos de negocio de principio a fin para usuarios nuevos

export const FLUJOS = [
  {
    id: 'alta-inquilino',
    titulo: 'Alta de Nuevo Inquilino',
    descripcion: 'Proceso completo para incorporar a un nuevo arrendatario a la galería.',
    color: 'primary',
    icono: 'bi-person-plus',
    pasos: [
      { modulo: 'Inquilinos', accion: 'Registrar datos del nuevo inquilino (DNI/RUC, contacto)', icono: 'bi-people', ruta: '/clientes/inquilinos' },
      { modulo: 'Catálogo de Tiendas', accion: 'Verificar que la tienda esté registrada y libre', icono: 'bi-shop-window', ruta: '/mantenimiento/tiendas' },
      { modulo: 'Contratos', accion: 'Crear el contrato vinculando inquilino → tienda → fechas → monto', icono: 'bi-file-earmark-text', ruta: '/contratos' },
      { modulo: 'Deuda de Alquiler', accion: 'Generar el primer recibo de alquiler', icono: 'bi-house-door', ruta: null },
      { modulo: 'Cobranzas', accion: 'Cobrar el primer mes si aplica', icono: 'bi-cash-coin', ruta: null },
    ],
  },
  {
    id: 'cobranza-mensual',
    titulo: 'Cobranza Mensual',
    descripcion: 'Proceso estándar de facturación y cobro a realizar cada mes.',
    color: 'success',
    icono: 'bi-calendar-check',
    pasos: [
      { modulo: 'Lectura de Luz', accion: 'Registrar lecturas de medidores de energía', icono: 'bi-speedometer2', ruta: '/mantenimiento/lectura-luz' },
      { modulo: 'Gastos de Mantenimiento', accion: 'Generar cargos de mantenimiento en lote', icono: 'bi-tools', ruta: null },
      { modulo: 'Deuda de Alquiler', accion: 'Generar recibos de alquiler por tienda', icono: 'bi-house-door', ruta: null },
      { modulo: 'Deuda Energía', accion: 'Generar cargos de energía eléctrica', icono: 'bi-lightning-charge', ruta: null },
      { modulo: 'Deuda Agua', accion: 'Generar cargos de agua', icono: 'bi-droplet', ruta: null },
      { modulo: 'Recibos de Mantenimiento', accion: 'Revisar el cuadro del mes e imprimir el aviso de cada tienda', icono: 'bi-file-earmark-check', ruta: '/comprobantes/recibos-mantenimiento' },
      { modulo: 'Cobranzas', accion: 'Cobrar a cada inquilino y emitir recibos', icono: 'bi-cash-coin', ruta: null },
      { modulo: 'Movimiento de Caja', accion: 'Cuadrar la caja al cierre del día', icono: 'bi-cash-stack', ruta: null },
    ],
  },
  {
    id: 'cierre-mes',
    titulo: 'Cierre Mensual',
    descripcion: 'Verificaciones y reportes al cerrar el mes de operaciones.',
    color: 'warning',
    icono: 'bi-check2-all',
    pasos: [
      { modulo: 'Deudores', accion: 'Revisar quiénes no pagaron este mes', icono: 'bi-exclamation-triangle', ruta: null },
      { modulo: 'Movimiento de Caja', accion: 'Cuadrar el total de ingresos del mes', icono: 'bi-cash-stack', ruta: null },
      { modulo: 'Ventas', accion: 'Verificar el total de ventas del mes', icono: 'bi-graph-up-arrow', ruta: null },
      { modulo: 'Ganancias', accion: 'Calcular ganancia neta (ingresos − egresos)', icono: 'bi-currency-dollar', ruta: null },
      { modulo: 'Generar Impuestos', accion: 'Calcular y generar impuestos del período', icono: 'bi-file-earmark-ruled', ruta: null },
    ],
  },
  {
    id: 'reclamo-deuda',
    titulo: 'Reclamo de Deuda (Memorándum)',
    descripcion: 'Cómo reclamar lo vencido: revisar quién debe, emitir el memorándum y hacer seguimiento.',
    color: 'danger',
    icono: 'bi-envelope-exclamation',
    pasos: [
      { modulo: 'Situación Actual', accion: 'Ver los contratos con deuda vencida (R3) y sus saldos', icono: 'bi-graph-up', ruta: '/mantenimiento/padron-tiendas' },
      { modulo: 'Memorándum de alquiler', accion: 'Vista previa por rango de R3, elegir las cartas y «Emitir e imprimir»', icono: 'bi-envelope-exclamation', ruta: '/mantenimiento/padron-tiendas' },
      { modulo: 'Recibos de Mantenimiento', accion: 'Para la deuda de mantenimiento, emitir su memorándum desde el botón MEMO', icono: 'bi-file-earmark-check', ruta: '/comprobantes/recibos-mantenimiento' },
      { modulo: 'Cta. Cte.', accion: 'Adjuntar el estado de cuenta del contrato si el inquilino lo pide', icono: 'bi-journal-text', ruta: '/comprobantes/cta-cte' },
      { modulo: 'Cobranzas', accion: 'Cobrar lo reclamado y reimprimir el recibo si hace falta', icono: 'bi-cash-coin', ruta: null },
    ],
  },
  {
    id: 'configuracion-inicial',
    titulo: 'Configuración Inicial del Sistema',
    descripcion: 'Pasos para poner en marcha el sistema desde cero en una galería nueva.',
    color: 'secondary',
    icono: 'bi-gear',
    pasos: [
      { modulo: 'Accesos', accion: 'Crear usuarios y asignar roles', icono: 'bi-shield-lock', ruta: '/accesos' },
      { modulo: 'Pisos', accion: 'Registrar los pisos del edificio', icono: 'bi-layers', ruta: '/mantenimiento/pisos' },
      { modulo: 'Constantes', accion: 'Configurar tarifas: agua, mantenimiento, energía', icono: 'bi-sliders', ruta: '/mantenimiento/constantes' },
      { modulo: 'Plan de Cuentas', accion: 'Definir conceptos de egreso contable', icono: 'bi-diagram-3', ruta: '/mantenimiento/plan-cuentas' },
      { modulo: 'Series', accion: 'Configurar numeración de comprobantes', icono: 'bi-sort-numeric-up', ruta: '/mantenimiento/series' },
      { modulo: 'Catálogo de Tiendas', accion: 'Registrar todas las tiendas físicas', icono: 'bi-shop-window', ruta: '/mantenimiento/tiendas' },
      { modulo: 'Inquilinos', accion: 'Cargar el padrón inicial de inquilinos', icono: 'bi-people', ruta: '/clientes/inquilinos' },
      { modulo: 'Contratos', accion: 'Crear los contratos vigentes', icono: 'bi-file-earmark-text', ruta: '/contratos' },
    ],
  },
];
