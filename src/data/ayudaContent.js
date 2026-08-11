// Contenido de ayuda contextual por submódulo
// Estructura: { titulo, finalidad, queHacerDespues (array), reporte, pasoAPaso (array) }
// Estructura: { titulo, finalidad, queHacerDespues (array), reporte, pasoAPaso (array) }

export const AYUDA = {

  // ─── COMPROBANTES ────────────────────────────────────────────────────────────

  'deuda-alquiler': {
    titulo: 'Deuda de Alquiler',
    finalidad:
      'Registrar deudas de alquiler pendientes para una tienda específica. ' +
      'Permite generar documentos de deuda para uno o varios meses, con fechas calculadas automáticamente.',
    queHacerDespues: [
      'Ir a Cobranzas para registrar el pago de la deuda generada.',
      'Consultar Cuenta Corriente para verificar el saldo actualizado del inquilino.',
    ],
    reporte: 'Reportes → Deudores | Reportes → Detalle de Ingresos',
    pasoAPaso: [
      'Buscar la tienda haciendo clic en el botón de búsqueda (lupa).',
      'Seleccionar el rango de meses a generar.',
      'Verificar las fechas Desde/Hasta (se calculan automáticamente).',
      'Hacer clic en "Generar" para crear el documento de deuda.',
      'Guardar el comprobante generado.',
    ],
  },

  'gastos-mantenimiento': {
    titulo: 'Gastos de Mantenimiento',
    finalidad:
      'Generar cargos de mantenimiento mensual a múltiples tiendas del padrón de forma masiva (en lote). ' +
      'Permite seleccionar las tiendas aplicables, definir el concepto y las fechas del período.',
    queHacerDespues: [
      'Ir a Cobranzas para registrar el cobro del mantenimiento generado.',
      'Consultar Reportes → Deudas Mantenimiento para verificar el lote.',
    ],
    reporte: 'Reportes → Deudas Mantenimiento | Reportes → Detalle de Ingresos',
    pasoAPaso: [
      'Seleccionar las tiendas del padrón mediante los checkboxes.',
      'Ingresar el concepto del cargo de mantenimiento.',
      'Definir el mes y año del período.',
      'Establecer las fechas de emisión y vencimiento.',
      'Hacer clic en "Generar Lote" para crear los cargos masivos.',
    ],
  },

  'egreso-caja': {
    titulo: 'Egreso de Caja',
    finalidad:
      'Registrar salidas de dinero de caja: pagos a proveedores, gastos operativos, servicios, etc. ' +
      'Cada egreso queda asociado a un concepto contable para el control financiero.',
    queHacerDespues: [
      'Consultar Reportes → Egreso de Caja para cuadrar los movimientos del día.',
      'Verificar Reportes → Movimiento de Caja para el balance diario.',
    ],
    reporte: 'Reportes → Egreso de Caja | Reportes → Movimiento de Caja',
    pasoAPaso: [
      'Buscar el recibo o DNI relacionado al egreso (si aplica).',
      'Seleccionar el concepto de egreso en el desplegable.',
      'Ingresar el monto en efectivo.',
      'Agregar observaciones si son necesarias.',
      'Hacer clic en "Guardar" para registrar el egreso.',
    ],
  },

  'descuentos': {
    titulo: 'Descuentos',
    finalidad:
      'Aplicar descuentos pro-rata a las deudas de alquiler de un período determinado. ' +
      'El sistema calcula automáticamente el monto proporcional según los días del período.',
    queHacerDespues: [
      'El descuento queda registrado y se aplica en la siguiente cobranza de alquiler.',
      'Verificar en Cuenta Corriente que el descuento aparece reflejado.',
    ],
    reporte: 'Reportes → Detalle de Ingresos (incluye descuentos aplicados)',
    pasoAPaso: [
      'Seleccionar el mes y año del período a descontar.',
      'Hacer clic en "Mostrar" para calcular el monto pro-rata automáticamente.',
      'Revisar los montos calculados por tienda.',
      'Hacer clic en "Grabar" para aplicar los descuentos.',
    ],
  },

  'deudas-varias': {
    titulo: 'Deudas Varias',
    finalidad:
      'Generar deudas de conceptos especiales (distintos de alquiler o mantenimiento) ' +
      'para un rango de tiendas. Útil para cargos de limpieza, publicidad, cuotas extraordinarias, etc.',
    queHacerDespues: [
      'Ir a Cobranzas para cobrar las deudas generadas.',
      'Consultar Detalle de Ingresos filtrado por el concepto creado.',
    ],
    reporte: 'Reportes → Detalle de Ingresos (por concepto)',
    pasoAPaso: [
      'Ingresar el concepto del cargo.',
      'Definir el rango de tiendas (Desde / Hasta código de puesto).',
      'Seleccionar el mes y año del período.',
      'Ingresar el monto y la moneda (S/ o $).',
      'Definir las fechas de emisión y vencimiento.',
      'Hacer clic en "Generar" para crear las deudas.',
    ],
  },

  'deuda-energia-electrica': {
    titulo: 'Deuda de Energía Eléctrica',
    finalidad:
      'Generar cargos de energía eléctrica a las tiendas basándose en las lecturas de medidores ' +
      'registradas por piso. Calcula el consumo y genera las deudas correspondientes.',
    queHacerDespues: [
      'Ir a Cobranzas para cobrar la deuda de energía generada.',
      'Revisar Lectura de Luz en Mantenimiento para verificar las lecturas base.',
    ],
    reporte: 'Reportes → Detalle de Ingresos (concepto energía)',
    pasoAPaso: [
      'Seleccionar el período (mes y año).',
      'Ingresar o verificar las lecturas de medidores por piso.',
      'Hacer clic en "Generar Deuda Energía".',
      'Revisar el resumen del lote generado.',
      'Confirmar la generación.',
    ],
  },

  'deuda-agua': {
    titulo: 'Deuda de Agua',
    finalidad:
      'Generar cargos de consumo de agua a las tiendas basándose en las lecturas de medidores ' +
      'de agua. Calcula el consumo (m³) y genera las deudas correspondientes.',
    queHacerDespues: [
      'Ir a Cobranzas para cobrar la deuda de agua generada.',
      'Revisar el padrón para verificar las lecturas anteriores y actuales.',
    ],
    reporte: 'Reportes → Detalle de Ingresos (concepto agua)',
    pasoAPaso: [
      'Ingresar las lecturas manuales en la columna "Lect. Manual" para cada tienda.',
      'Hacer clic en "Guardar Lecturas" para registrar las lecturas (L.Actual → L.Anterior).',
      'Hacer clic en "Generar Deuda" y definir el período y el factor (S/ por m³).',
      'Revisar y confirmar la generación.',
    ],
  },

  'deuda-arbitrios': {
    titulo: 'Deuda de Arbitrios',
    finalidad:
      'Generar los cargos de arbitrios municipales a las tiendas del padrón activo. ' +
      'Los arbitrios se calculan según el área y categoría de cada puesto.',
    queHacerDespues: [
      'Ir a Cobranzas para cobrar los arbitrios generados.',
    ],
    reporte: 'Reportes → Detalle de Ingresos (concepto arbitrios)',
    pasoAPaso: [
      'Seleccionar el período (mes y año).',
      'Verificar las tiendas aplicables en la lista.',
      'Hacer clic en "Generar" para crear los cargos.',
      'Confirmar la operación.',
    ],
  },

  'cobranzas': {
    titulo: 'Cobranzas',
    finalidad:
      'Registrar el pago de todas las deudas pendientes de una tienda: alquiler, mantenimiento, ' +
      'energía, arbitrios y otras. Emite el recibo de pago al finalizar.',
    queHacerDespues: [
      'Imprimir el recibo generado y entregarlo al inquilino.',
      'Consultar Cuenta Corriente para verificar que el saldo quedó en cero.',
      'Revisar Control de Cobranza para el cuadre del día.',
    ],
    reporte: 'Reportes → Control de Cobranza | Reportes → Detalle de Ingresos',
    pasoAPaso: [
      'Buscar la tienda por nombre o código de puesto.',
      'El sistema carga automáticamente las deudas pendientes.',
      'Revisar y ajustar los montos si hay pagos parciales o descuentos.',
      'Ingresar el monto recibido (efectivo y/o banco).',
      'Hacer clic en "Cobrar" para generar el recibo oficial.',
    ],
  },

  'cta-cte': {
    titulo: 'Cuenta Corriente',
    finalidad:
      'Consultar el historial completo de pagos, deudas y saldos de una tienda específica. ' +
      'Permite ver el estado financiero real del inquilino en cualquier momento.',
    queHacerDespues: [
      'Si hay saldo pendiente, ir a Cobranzas para regularizar.',
      'Imprimir el estado de cuenta para entregar al inquilino si lo solicita.',
    ],
    reporte: 'Este módulo es en sí mismo el reporte de cuenta corriente por tienda.',
    pasoAPaso: [
      'Seleccionar o buscar la tienda/inquilino.',
      'Definir el rango de fechas a consultar.',
      'Revisar el detalle de movimientos (cargos y abonos).',
      'Verificar el saldo final.',
      'Imprimir si es necesario.',
    ],
  },

  'anulacion-recibos': {
    titulo: 'Anulación de Recibos',
    finalidad:
      'Anular un recibo emitido por error o que requiera corrección. ' +
      'El recibo queda marcado como anulado en el sistema y se libera el saldo correspondiente.',
    queHacerDespues: [
      'Re-emitir el recibo correcto en Cobranzas si corresponde.',
      'Verificar Reportes → Recibos Anulados para el registro de auditoría.',
    ],
    reporte: 'Reportes → Recibos Anulados',
    pasoAPaso: [
      'Seleccionar el piso o buscar la tienda directamente.',
      'Localizar el recibo a anular en la lista.',
      'Seleccionar el recibo y hacer clic en "Anular".',
      'Confirmar la anulación en el diálogo de confirmación.',
    ],
  },

  'gastos': {
    titulo: 'Gastos',
    finalidad:
      'Registrar los gastos generales de la galería: servicios, suministros, honorarios, etc. ' +
      'Cada gasto se asocia a un concepto contable, grupo y código para control financiero.',
    queHacerDespues: [
      'Consultar Reportes → Detalle de Gastos para revisar los registros del período.',
      'Verificar Reportes → Acumulado de Egresos para el resumen mensual.',
    ],
    reporte: 'Reportes → Detalle de Gastos | Reportes → Acumulado de Egresos',
    pasoAPaso: [
      'Seleccionar el tipo de documento (Factura, Boleta, etc.).',
      'Ingresar el número de recibo/comprobante.',
      'Seleccionar la fecha del gasto.',
      'Ingresar el DNI o RUC del proveedor.',
      'Seleccionar concepto, código y grupo contable.',
      'Ingresar el monto.',
      'Definir el mes y año al que corresponde.',
      'Hacer clic en "Guardar".',
    ],
  },

  'recibos-mantenimiento': {
    titulo: 'Recibos de Mantenimiento',
    finalidad:
      'Consultar y reimprimir los recibos de mantenimiento generados en períodos anteriores. ' +
      'Permite buscar por período y tienda para recuperar comprobantes emitidos.',
    queHacerDespues: [
      'Archivar los recibos impresos en el expediente del inquilino.',
    ],
    reporte: 'El módulo genera directamente la vista de recibos emitidos.',
    pasoAPaso: [
      'Filtrar por período (mes y año) y/o tienda.',
      'Seleccionar los recibos de la lista.',
      'Hacer clic en "Imprimir" para generar la impresión.',
    ],
  },

  'consulta-cobranzas': {
    titulo: 'Control de Cobranza',
    finalidad:
      'Ver el resumen de todas las cobranzas realizadas por período y por usuario cajero. ' +
      'Permite cuadrar la caja al final del día o del período.',
    queHacerDespues: [
      'Usar el cuadre para conciliar con el efectivo en caja.',
      'Imprimir el reporte para el archivo contable.',
    ],
    reporte: 'Este módulo es el reporte de control de cobranza por período.',
    pasoAPaso: [
      'Seleccionar el rango de fechas a consultar.',
      'Filtrar por usuario cajero si es necesario.',
      'Revisar el consolidado de cobranzas por concepto.',
      'Imprimir el reporte de cierre.',
    ],
  },

  // ─── IMPUESTOS ───────────────────────────────────────────────────────────────

  'generar': {
    titulo: 'Generar Impuestos',
    finalidad:
      'Calcular y generar los impuestos del período seleccionado para todas las tiendas activas. ' +
      'El sistema recalcula automáticamente si ya existían impuestos para ese período.',
    queHacerDespues: [
      'Ver los impuestos generados en "Por Período" para verificar los cálculos.',
      'Ir a Cobranzas para cobrar los impuestos si corresponde.',
    ],
    reporte: 'Impuestos → Reporte | Impuestos → Por Período',
    pasoAPaso: [
      'Seleccionar el período en el dropdown.',
      'Revisar el resumen de tiendas incluidas.',
      'Hacer clic en "Confirmar / Generar" para ejecutar el cálculo.',
      'Esperar la confirmación del sistema.',
    ],
  },

  'periodos': {
    titulo: 'Períodos de Impuestos',
    finalidad:
      'Administrar los períodos fiscales de impuestos: crear nuevos períodos, activarlos o cerrarlos. ' +
      'Un período debe existir antes de poder generar impuestos en él.',
    queHacerDespues: [
      'Con el período creado, usar "Generar" para calcular los impuestos del período.',
    ],
    reporte: 'Lista de períodos creados y su estado.',
    pasoAPaso: [
      'Revisar la lista de períodos existentes.',
      'Hacer clic en "Nuevo Período" si es necesario crear uno.',
      'Ingresar el mes y año del período.',
      'Activar el período para habilitarlo en el módulo Generar.',
      'Cerrar el período cuando ya no deba recibir más movimientos.',
    ],
  },

  'constantes': {
    titulo: 'Constantes de Impuestos',
    finalidad:
      'Configurar los valores base utilizados en el cálculo de impuestos: tasas porcentuales, ' +
      'umbrales mínimos, factores de ajuste y otros parámetros fiscales.',
    queHacerDespues: [
      'Volver a "Generar" para recalcular los impuestos con los nuevos valores.',
    ],
    reporte: 'No genera reporte directamente — los valores se aplican en Generar.',
    pasoAPaso: [
      'Revisar los valores actuales de cada constante.',
      'Hacer clic en el campo a modificar.',
      'Ingresar el nuevo valor.',
      'Guardar los cambios.',
    ],
  },

  'sunat': {
    titulo: 'Consulta SUNAT',
    finalidad:
      'Consultar el tipo de cambio oficial publicado por SUNAT en tiempo real. ' +
      'El valor se usa automáticamente en los cálculos de impuestos que involucran moneda extranjera.',
    queHacerDespues: [
      'El tipo de cambio actualizado se aplica automáticamente en los cálculos de impuestos.',
    ],
    reporte: 'Historial de consultas de tipo de cambio SUNAT.',
    pasoAPaso: [
      'El sistema consulta SUNAT automáticamente al ingresar al módulo.',
      'Verificar el tipo de cambio vigente mostrado en pantalla.',
      'Usar el botón "Refrescar" si el valor no está actualizado.',
      'El valor queda registrado para los cálculos del día.',
    ],
  },

  'por-periodo': {
    titulo: 'Impuestos por Período',
    finalidad:
      'Ver el detalle de los impuestos calculados para cada período, desglosado tienda por tienda. ' +
      'Permite verificar la liquidación antes de presentar la declaración.',
    queHacerDespues: [
      'Exportar o imprimir el detalle para la declaración tributaria.',
    ],
    reporte: 'Este módulo es el reporte de impuestos por período y tienda.',
    pasoAPaso: [
      'Seleccionar el período a consultar.',
      'Revisar el listado de tiendas con sus montos calculados.',
      'Filtrar por tienda si es necesario.',
      'Exportar o imprimir el reporte.',
    ],
  },

  'reporte': {
    titulo: 'Reporte de Impuestos',
    finalidad:
      'Generar reportes consolidados de impuestos para un rango de fechas, ' +
      'listos para la presentación ante SUNAT u otras entidades fiscales.',
    queHacerDespues: [
      'Presentar el reporte impreso o exportado ante SUNAT.',
    ],
    reporte: 'Este módulo genera el reporte consolidado de impuestos.',
    pasoAPaso: [
      'Seleccionar el rango de fechas del reporte.',
      'Definir los filtros adicionales si corresponde.',
      'Hacer clic en "Generar Reporte".',
      'Exportar a PDF o imprimir directamente.',
    ],
  },

  // ─── REPORTES ────────────────────────────────────────────────────────────────

  'ventas': {
    titulo: 'Reporte de Ventas',
    finalidad:
      'Ver el resumen de ingresos por cobros realizados en un período determinado. ' +
      'Muestra el total recaudado por concepto (alquiler, mantenimiento, energía, etc.).',
    queHacerDespues: [
      'Comparar con el reporte de egresos para calcular la utilidad del período.',
    ],
    reporte: 'Este módulo es el reporte de ventas / ingresos totales.',
    pasoAPaso: [
      'Seleccionar el mes y año del período.',
      'Filtrar por concepto si es necesario.',
      'Ver el resumen de ingresos.',
      'Exportar o imprimir.',
    ],
  },

  'ocupacion': {
    titulo: 'Reporte de Ocupación',
    finalidad:
      'Conocer el índice de ocupación de la galería: tiendas ACTUAL, LIBRE y VENCIDO. ' +
      'Permite identificar espacios disponibles y la tasa de ocupación real.',
    queHacerDespues: [
      'Usar los datos para gestionar la asignación de nuevos inquilinos.',
    ],
    reporte: 'Este módulo es el reporte de ocupación de tiendas.',
    pasoAPaso: [
      'El sistema muestra automáticamente el estado actual del padrón.',
      'Filtrar por piso si es necesario.',
      'Revisar el resumen de ocupación.',
      'Imprimir o exportar.',
    ],
  },

  'ganancias': {
    titulo: 'Reporte de Ganancias',
    finalidad:
      'Ver la utilidad neta de la galería para un período: ingresos totales menos egresos. ' +
      'Permite evaluar la salud financiera del negocio.',
    queHacerDespues: [
      'Comparar con períodos anteriores para analizar tendencias.',
    ],
    reporte: 'Este módulo es el reporte financiero de ganancias netas.',
    pasoAPaso: [
      'Seleccionar el período (mes y año).',
      'El sistema calcula automáticamente ingresos, egresos y utilidad.',
      'Revisar el desglose por concepto.',
      'Exportar o imprimir.',
    ],
  },

  'detalle-ingresos': {
    titulo: 'Detalle de Ingresos',
    finalidad:
      'Ver el detalle transaccional de todos los ingresos registrados en un período, ' +
      'con información de tienda, concepto, monto y fecha.',
    queHacerDespues: [
      'Usar como soporte contable para el período cerrado.',
    ],
    reporte: 'Este módulo es el reporte detallado de ingresos.',
    pasoAPaso: [
      'Seleccionar el rango de fechas.',
      'Filtrar por concepto, tienda o cajero si es necesario.',
      'Revisar el listado de transacciones.',
      'Exportar o imprimir.',
    ],
  },

  'movimiento-caja': {
    titulo: 'Movimiento de Caja',
    finalidad:
      'Ver todos los movimientos de caja (ingresos y egresos) de un día o período, ' +
      'para el cuadre y control de caja diario.',
    queHacerDespues: [
      'Conciliar con el efectivo físico en caja para cerrar el día.',
    ],
    reporte: 'Este módulo es el reporte de movimiento de caja.',
    pasoAPaso: [
      'Seleccionar la fecha o rango a consultar.',
      'Revisar los ingresos y egresos registrados.',
      'Verificar el saldo final de caja.',
      'Imprimir el reporte de cierre.',
    ],
  },

  'recibos-anulados': {
    titulo: 'Recibos Anulados',
    finalidad:
      'Consultar el historial de recibos anulados para auditoría y control de errores. ' +
      'Muestra el motivo y la fecha de anulación de cada recibo.',
    queHacerDespues: [
      'Verificar que los recibos correspondientes hayan sido re-emitidos correctamente.',
    ],
    reporte: 'Este módulo es el reporte de auditoría de anulaciones.',
    pasoAPaso: [
      'Seleccionar el período a consultar.',
      'Revisar la lista de recibos anulados.',
      'Verificar los datos de cada anulación.',
      'Imprimir el reporte si es necesario.',
    ],
  },

  'fechas-vencimiento': {
    titulo: 'Fechas de Vencimiento',
    finalidad:
      'Ver las tiendas con contratos próximos a vencer o ya vencidos. ' +
      'Permite gestionar con anticipación las renovaciones de contrato.',
    queHacerDespues: [
      'Contactar a los inquilinos con contratos por vencer.',
      'Ir a Ver Padrón para renovar los contratos desde ahí.',
    ],
    reporte: 'Este módulo es el reporte de vencimiento de contratos.',
    pasoAPaso: [
      'Seleccionar el rango de fechas de vencimiento.',
      'Revisar la lista de tiendas clasificadas por estado.',
      'Identificar las prioridades de renovación.',
      'Imprimir el reporte.',
    ],
  },

  'detalle-gastos': {
    titulo: 'Detalle de Gastos',
    finalidad:
      'Ver el detalle de todos los gastos registrados en un período, ' +
      'desglosados por concepto, proveedor y cuenta contable.',
    queHacerDespues: [
      'Usar como soporte para la declaración de impuestos.',
    ],
    reporte: 'Este módulo es el reporte detallado de gastos / egresos.',
    pasoAPaso: [
      'Seleccionar el rango de fechas.',
      'Filtrar por concepto o proveedor si es necesario.',
      'Revisar el listado de gastos.',
      'Exportar o imprimir.',
    ],
  },

  'deudas-mantenimiento': {
    titulo: 'Deudas de Mantenimiento',
    finalidad:
      'Consultar las deudas de mantenimiento pendientes por tienda y período. ' +
      'Permite identificar morosos y el monto total por cobrar.',
    queHacerDespues: [
      'Ir a Cobranzas para cobrar las deudas identificadas.',
    ],
    reporte: 'Este módulo es el reporte de deudas de mantenimiento por tienda.',
    pasoAPaso: [
      'Seleccionar el período (mes y año).',
      'Revisar la lista de tiendas con deuda pendiente.',
      'Identificar los montos por cobrar.',
      'Imprimir o exportar.',
    ],
  },

  'acumulado-ingresos': {
    titulo: 'Acumulado de Ingresos',
    finalidad:
      'Ver el acumulado de ingresos mes a mes para un año fiscal completo. ' +
      'Permite comparar la recaudación entre meses y analizar tendencias.',
    queHacerDespues: [
      'Comparar con el acumulado de egresos para el análisis financiero anual.',
    ],
    reporte: 'Este módulo es el reporte acumulado de ingresos por mes.',
    pasoAPaso: [
      'Seleccionar el año a consultar.',
      'Revisar el acumulado mes a mes.',
      'Comparar con el año anterior si está disponible.',
      'Exportar o imprimir.',
    ],
  },

  'acumulado-egresos': {
    titulo: 'Acumulado de Egresos',
    finalidad:
      'Ver el acumulado de egresos mes a mes para un año fiscal. ' +
      'Permite controlar el gasto mensual y comparar períodos.',
    queHacerDespues: [
      'Comparar con el acumulado de ingresos para el análisis de rentabilidad.',
    ],
    reporte: 'Este módulo es el reporte acumulado de egresos por mes.',
    pasoAPaso: [
      'Seleccionar el año a consultar.',
      'Revisar el acumulado mes a mes.',
      'Exportar o imprimir.',
    ],
  },

  'deudores': {
    titulo: 'Reporte de Deudores',
    finalidad:
      'Listar todas las tiendas con deudas pendientes de alquiler o mantenimiento. ' +
      'Muestra el monto adeudado y los meses en mora de cada inquilino.',
    queHacerDespues: [
      'Ir a Cobranzas para gestionar el cobro de los morosos identificados.',
    ],
    reporte: 'Este módulo es el reporte de deudores / morosos.',
    pasoAPaso: [
      'Seleccionar el período de corte.',
      'Revisar la lista de deudores con sus saldos.',
      'Filtrar por piso o monto si es necesario.',
      'Imprimir o exportar.',
    ],
  },

  'por-concepto': {
    titulo: 'Reporte por Concepto',
    finalidad:
      'Ver el resumen de ingresos agrupados por concepto de cobro (alquiler, mantenimiento, energía, etc.) ' +
      'para analizar la composición de la recaudación.',
    queHacerDespues: [
      'Usar para análisis contable y distribución de ingresos.',
    ],
    reporte: 'Este módulo es el reporte de ingresos agrupados por concepto.',
    pasoAPaso: [
      'Seleccionar el período (mes y año).',
      'Revisar el desglose por concepto.',
      'Exportar o imprimir.',
    ],
  },

  // ─── MANTENIMIENTO ───────────────────────────────────────────────────────────

  'ver-padron': {
    titulo: 'Ver Padrón de Tiendas',
    finalidad:
      'Consultar y gestionar el padrón activo de tiendas (situación ACTUAL y LIBRE). ' +
      'Desde aquí se puede agregar nuevas tiendas, renovar contratos, ver deudas y acceder a cobranza rápida.',
    queHacerDespues: [
      'Seleccionar una tienda y usar "Cobranza 2" para cobrar rápidamente.',
      'Usar "Gestionar" para cambiar la situación de tiendas (ACTUAL/LIBRE/VENCIDO).',
      'Usar "CTA. CTE." para revisar el historial de pagos del inquilino.',
    ],
    reporte: 'Botón "Imprimir" → imprime el padrón filtrado actual.',
    pasoAPaso: [
      'Filtrar por piso, situación (ACTUAL/LIBRE) o buscar por nombre/puesto.',
      'Hacer clic en una fila para seleccionarla (se resalta en azul).',
      'Con la fila seleccionada, usar los botones de la barra de herramientas.',
      'Para cobrar: hacer clic en "Cobranza 2" (cobro rápido) o "Cobranza" (módulo completo).',
      'Para modificar datos: hacer doble clic en la fila o usar el ícono de edición.',
    ],
  },

  'tipo-cambio': {
    titulo: 'Tipo de Cambio',
    finalidad:
      'Consultar y registrar el tipo de cambio oficial (S/ → $) del día actual. ' +
      'El valor registrado se aplica automáticamente en los cálculos de cobranza en dólares.',
    queHacerDespues: [
      'El tipo de cambio queda disponible para Cobranzas y cálculos del día.',
    ],
    reporte: 'Historial de tipos de cambio registrados.',
    pasoAPaso: [
      'El sistema consulta SUNAT automáticamente al ingresar.',
      'Verificar el tipo de cambio mostrado.',
      'Usar "Refrescar" si el valor no está actualizado.',
      'Guardar el tipo de cambio del día.',
    ],
  },

  'lectura-luz': {
    titulo: 'Lectura de Luz',
    finalidad:
      'Consultar las lecturas de medidores de electricidad precargadas por piso ' +
      'para el período actual. Sirve como base para generar la deuda de energía.',
    queHacerDespues: [
      'Ir a Comprobantes → Deuda Energía Eléctrica para generar los cargos a las tiendas.',
    ],
    reporte: 'Impresión de las lecturas del período.',
    pasoAPaso: [
      'El sistema muestra las lecturas precargadas por piso.',
      'Verificar que los valores sean correctos.',
      'Imprimir el reporte de lecturas si es necesario.',
      'Ir a Deuda Energía para generar los cargos.',
    ],
  },

  'pisos': {
    titulo: 'Gestión de Pisos',
    finalidad:
      'Administrar los pisos de la galería: crear, visualizar y editar los rangos de tiendas ' +
      'que componen cada piso. La configuración de pisos organiza el padrón y los reportes.',
    queHacerDespues: [
      'Con los pisos configurados, el padrón de tiendas se organiza correctamente por nivel.',
    ],
    reporte: 'No genera reporte directo — organiza la estructura del padrón.',
    pasoAPaso: [
      'Revisar la lista de pisos existentes.',
      'Hacer clic en "Agregar" para crear un nuevo piso.',
      'Ingresar el número y nombre del piso.',
      'Definir el rango de tiendas (código inicio / código fin).',
      'Guardar el piso.',
    ],
  },

  'plan-cuentas': {
    titulo: 'Plan de Cuentas',
    finalidad:
      'Mantener el catálogo de cuentas contables utilizado en el registro de gastos e ingresos. ' +
      'Las cuentas configuradas aquí están disponibles en el módulo de Gastos.',
    queHacerDespues: [
      'Las cuentas creadas estarán disponibles al registrar gastos en Comprobantes → Gastos.',
    ],
    reporte: 'No genera reporte directo — es un catálogo de configuración.',
    pasoAPaso: [
      'Revisar el plan de cuentas existente.',
      'Hacer clic en "Nuevo" para agregar una cuenta.',
      'Ingresar el código, nombre y tipo de cuenta.',
      'Guardar.',
    ],
  },

  'eliminar-recibos': {
    titulo: 'Eliminar Recibos',
    finalidad:
      'Eliminar recibos de un período específico para corregir errores masivos de registro. ' +
      'Esta es una acción administrativa que no puede deshacerse.',
    queHacerDespues: [
      'Volver a generar los comprobantes correctos después de la eliminación.',
    ],
    reporte: 'No genera reporte — es una acción de corrección.',
    pasoAPaso: [
      'ADVERTENCIA: Esta acción es irreversible. Usarla solo bajo instrucción del administrador.',
      'Ingresar el período exacto a limpiar (mes y año).',
      'Revisar el resumen de recibos que serán eliminados.',
      'Confirmar la eliminación en el diálogo de confirmación.',
    ],
  },

  // ─── CLIENTES ────────────────────────────────────────────────────────────────

  'inquilinos': {
    titulo: 'Inquilinos',
    finalidad:
      'Mantener el registro de personas que arriendan tiendas en la galería. ' +
      'Incluye datos personales, DNI, RUC, contacto y representante legal.',
    queHacerDespues: [
      'Asignar el inquilino a una tienda en Contratos.',
      'El inquilino también puede asignarse directamente al agregar una tienda en Ver Padrón.',
    ],
    reporte: 'Ver Padrón muestra los inquilinos asignados actualmente.',
    pasoAPaso: [
      'Buscar si el inquilino ya existe antes de crear uno nuevo.',
      'Hacer clic en "Nuevo" si no existe.',
      'Ingresar el DNI (el sistema puede buscar datos en RENIEC si está disponible).',
      'Completar nombres, dirección y datos de contacto.',
      'Guardar el registro.',
    ],
  },

  'contratos': {
    titulo: 'Contratos de Tienda',
    finalidad:
      'Gestionar los contratos de arriendo de tiendas: vincular inquilinos con locales, ' +
      'definir fechas de inicio/fin, monto mensual y condiciones del contrato.',
    queHacerDespues: [
      'Con el contrato activo, ir a Comprobantes → Deuda Alquiler para generar la deuda.',
      'Ir a Comprobantes → Cobranzas para registrar los pagos.',
    ],
    reporte: 'Ver Padrón muestra todos los contratos activos.',
    pasoAPaso: [
      'Filtrar por situación (ACTUAL / VENCIDO / LIBRE) para ubicar la tienda.',
      'Hacer clic en "Nuevo Contrato" para crear un contrato.',
      'Completar los datos del inquilino y las condiciones (fechas, monto).',
      'Guardar y verificar en Ver Padrón que la tienda aparece en situación ACTUAL.',
    ],
  },

  'asignaciones': {
    titulo: 'Contratos de Tienda',
    finalidad:
      'Gestionar los contratos de arriendo de tiendas: vincular inquilinos con locales, ' +
      'definir fechas de inicio/fin, monto mensual y condiciones del contrato.',
    queHacerDespues: [
      'Con la asignación activa, ir a Comprobantes → Deuda Alquiler para generar la deuda.',
      'Ir a Comprobantes → Cobranzas para registrar el primer pago.',
    ],
    reporte: 'Ver Padrón muestra todas las asignaciones activas del padrón.',
    pasoAPaso: [
      'Filtrar por situación (ACTUAL / LIBRE) para ver las tiendas disponibles.',
      'Seleccionar la tienda a asignar.',
      'Buscar y seleccionar el inquilino.',
      'Ingresar el monto mensual de alquiler.',
      'Ingresar el monto de mantenimiento si aplica.',
      'Seleccionar la moneda (S/ o $).',
      'Guardar el contrato.',
    ],
  },

  // ─── MANTENIMIENTO: páginas individuales adicionales ─────────────────────────

  'cobranza2': {
    titulo: 'Cobranza 2 (Flujo Simplificado)',
    finalidad:
      'Registrar pagos de alquiler y mantenimiento de forma rápida para una tienda pre-seleccionada ' +
      'desde el Padrón. Muestra el monto sugerido a cobrar (saldo pendiente o pago mensual) y separa ' +
      'alquiler de mantenimiento en secciones distintas.',
    queHacerDespues: [
      'Imprimir el recibo generado y entregarlo al inquilino.',
      'Volver a Ver Padrón para continuar con otra tienda.',
    ],
    reporte: 'El sistema emite el recibo de pago al grabar.',
    pasoAPaso: [
      'Seleccionar una tienda en Ver Padrón y hacer clic en "Cobranza 2".',
      'Verificar el monto sugerido en la sección Alquiler (aparece el saldo o el pago mensual).',
      'Usar "Usar saldo" o "Usar pago mensual" para autocompletar el campo de pago.',
      'Ajustar el monto si el pago es parcial.',
      'Hacer clic en "Grabar Alquiler" para registrar el pago de alquiler.',
      'Repetir el proceso en la sección Mantenimiento si corresponde.',
    ],
  },

  'constantes-sistema': {
    titulo: 'Constantes del Sistema',
    finalidad:
      'Administrar los parámetros globales de configuración del sistema: datos de empresa, ' +
      'valores tributarios, parámetros operativos y generales. Estos valores se usan en todos los módulos.',
    queHacerDespues: [
      'Los cambios se aplican inmediatamente en los módulos que usan cada constante.',
    ],
    reporte: 'No genera reporte — es un módulo de configuración.',
    pasoAPaso: [
      'Filtrar por grupo (Empresa, Tributos, Operación, General) si es necesario.',
      'Hacer clic en el ícono de edición junto a la constante a modificar.',
      'Ingresar el nuevo valor.',
      'Hacer clic en "Guardar" para aplicar el cambio.',
      'Para crear una nueva constante, usar el botón "Nueva constante".',
    ],
  },

  'series': {
    titulo: 'Series de Recibos',
    finalidad:
      'Configurar las series de numeración correlativa para cada tipo de comprobante (alquiler, ' +
      'mantenimiento, egreso, etc.). Cada serie tiene un prefijo y un número actual que avanza automáticamente.',
    queHacerDespues: [
      'Con las series configuradas, los comprobantes se numeran automáticamente al generarse.',
    ],
    reporte: 'No genera reporte — es un módulo de configuración.',
    pasoAPaso: [
      'Revisar las series existentes y su número actual.',
      'Para crear una nueva serie, hacer clic en "Nueva serie".',
      'Ingresar código, descripción, prefijo y número inicial.',
      'Activar la serie con el toggle correspondiente.',
      'Guardar.',
    ],
  },

  'tiendas': {
    titulo: 'Tiendas (Catálogo)',
    finalidad:
      'Mantener el catálogo físico de locales/puestos de la galería: datos del local, metraje, ' +
      'piso asignado y estado. Este catálogo es la base para el Padrón de Tiendas.',
    queHacerDespues: [
      'Con el local registrado, puede asignarse un inquilino en Contratos o en Ver Padrón.',
    ],
    reporte: 'Ver Padrón muestra los locales activos del catálogo.',
    pasoAPaso: [
      'Buscar si el local ya existe antes de crear uno nuevo.',
      'Hacer clic en "Nuevo Local" si no existe.',
      'Ingresar el código de puesto, descripción, piso y metraje.',
      'Guardar el registro.',
    ],
  },

  'clientes-mantenimiento': {
    titulo: 'Clientes / Inquilinos',
    finalidad:
      'Mantener el registro de personas naturales o jurídicas que arriendan o han arrendado locales ' +
      'en la galería. Incluye datos personales, DNI/RUC, contacto y representante legal.',
    queHacerDespues: [
      'Asignar el cliente a un local en Clientes → Asignaciones.',
    ],
    reporte: 'Ver Padrón muestra los clientes/inquilinos asignados activamente.',
    pasoAPaso: [
      'Buscar si el cliente ya existe por nombre, RUC o DNI.',
      'Si no existe, hacer clic en "Nuevo Cliente".',
      'Completar los datos personales y de contacto.',
      'Guardar el registro.',
    ],
  },

  'reporte-egreso-caja': {
    titulo: 'Reporte de Egreso de Caja',
    finalidad:
      'Consultar el historial detallado de egresos de caja para un período, filtrado por concepto ' +
      'y rango de fechas. Permite exportar el detalle en CSV para contabilidad.',
    queHacerDespues: [
      'Usar para cuadre contable y declaración de gastos del período.',
    ],
    reporte: 'Este módulo ES el reporte — muestra y exporta los egresos filtrados.',
    pasoAPaso: [
      'Seleccionar el rango de fechas Desde / Hasta.',
      'Filtrar por concepto si es necesario.',
      'Hacer clic en "Buscar" para cargar los resultados.',
      'Revisar el total en soles y dólares.',
      'Exportar a CSV con el botón "Exportar" si necesita el archivo.',
    ],
  },

  // ─── ACCESOS ─────────────────────────────────────────────────────────────────

  'accesos': {
    titulo: 'Control de Accesos',
    finalidad:
      'Administrar usuarios del sistema, sus roles y los permisos por módulo. ' +
      'Solo accesible para administradores. Incluye auditoría de actividad del sistema.',
    queHacerDespues: [
      'Una vez configurados los accesos, los usuarios pueden iniciar sesión con su nuevo rol.',
    ],
    reporte: 'Pestaña Auditoría: registro de todas las acciones realizadas en el sistema.',
    pasoAPaso: [
      'Pestaña "Usuarios": crear o editar usuarios, asignar roles y empresa.',
      'Pestaña "Roles": definir qué módulos puede ver y usar cada rol.',
      'Pestaña "Auditoría": revisar el log de actividad del sistema.',
      'Al crear un usuario: ingresar nombre, email, contraseña temporal y asignar rol.',
    ],
  },
};
