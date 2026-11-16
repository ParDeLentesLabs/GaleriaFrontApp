export const deudaAlquilerCabeceraMock = {
  tienda: '0001',
  inquilino: 'ROGER DOMINGO CASTANEDA AYAY',
  codigoInquilino: '4639',
  documento: '44386699',
  piso: '3ER SOTANO',
  metraje: 37.54,
  pagoMensual: 250.0,
  moneda: 'DOLARES',
  numeroMeses: 3,
  desde: '2025-07-15',
  hasta: '2025-10-15'
};

export const deudaAlquilerLineasMock = [
  { tienda: '0001', fechaVencimiento: '2025-07-15', desde: '2025-07-15', hasta: '2025-08-15', importe: 250, mes: 1, anio: 2025 },
  { tienda: '0001', fechaVencimiento: '2025-08-15', desde: '2025-08-15', hasta: '2025-09-15', importe: 250, mes: 2, anio: 2025 },
  { tienda: '0001', fechaVencimiento: '2025-09-15', desde: '2025-09-15', hasta: '2025-10-15', importe: 250, mes: 3, anio: 2025 }
];

export const conceptosDeudaVariasMock = [
  { codigo: 'E002', cuenta: 'AGUA', grupo: 'MANTENIMIENTO', descripcion: 'SEDAPAL' },
  { codigo: 'E001', cuenta: 'ALQUILERES', grupo: 'ALQUILER', descripcion: '' },
  { codigo: 'E-003', cuenta: 'ARBITRIOS', grupo: 'MANTENIMIENTO', descripcion: 'Arbitrios municipales' },
  { codigo: 'E004', cuenta: 'ENERGIA ELECTRICA', grupo: 'MANTENIMIENTO', descripcion: '' },
  { codigo: 'VA002', cuenta: 'MANTENIMIENTO', grupo: 'MANTENIMIENTO', descripcion: '' }
];

export const grillaLecturasMock = [
  { tienda: '0001', piso: '3ER SOTANO', socio: 'ROGER DOMINGO CASTANEDA AYAY', lecturaAnterior: 516, lecturaActual: 633, diferencia: 117, consumo: 117, marca: 'X', situacion: 'ACTUAL' },
  { tienda: '0002', piso: '3ER SOTANO', socio: 'JUAN SILVIO TOLENTINO LOPEZ', lecturaAnterior: 592, lecturaActual: 595, diferencia: 3, consumo: 3, marca: 'X', situacion: 'ACTUAL' },
  { tienda: '0003', piso: '2DO SOTANO', socio: 'GILTEX MODA I&E SAC', lecturaAnterior: 366, lecturaActual: 366, diferencia: 0, consumo: 0, marca: 'X', situacion: 'ACTUAL' },
  { tienda: '0004', piso: '2DO SOTANO', socio: 'MUNDO TEX MODA IMPORT SAC', lecturaAnterior: 2396, lecturaActual: 2410, diferencia: 14, consumo: 14, marca: 'X', situacion: 'ACTUAL' }
];

export const grillaArbitriosMock = [
  { tienda: '0001', piso: '3ER SOTANO', nombre: 'ROGER DOMINGO CASTANEDA AYAY', metraje: 37.54, arbitrio: 41.0, marca: 'X', situacion: 'ACTUAL' },
  { tienda: '0002', piso: '3ER SOTANO', nombre: 'JUAN SILVIO TOLENTINO LOPEZ', metraje: 60.92, arbitrio: 64.0, marca: 'X', situacion: 'ACTUAL' },
  { tienda: '0003', piso: '2DO SOTANO', nombre: 'GILTEX MODA I&E SAC', metraje: 74.17, arbitrio: 81.0, marca: 'X', situacion: 'ACTUAL' },
  { tienda: '0004', piso: '2DO SOTANO', nombre: 'MUNDO TEX MODA IMPORT SAC', metraje: 103.31, arbitrio: 112.0, marca: 'X', situacion: 'ACTUAL' }
];

export const grillaGastosMantenimientoMock = [
  { tienda: '0001', piso: '3ER SOTANO', nombre: 'ROGER DOMINGO CASTANEDA AYAY', metraje: 37.54, monto: 0.0, marca: 'X', situacion: 'ACTUAL' },
  { tienda: '0002', piso: '3ER SOTANO', nombre: 'JUAN SILVIO TOLENTINO LOPEZ', metraje: 60.92, monto: 0.0, marca: 'X', situacion: 'ACTUAL' },
  { tienda: '0003', piso: '2DO SOTANO', nombre: 'GILTEX MODA I&E SAC', metraje: 74.17, monto: 0.0, marca: 'X', situacion: 'ACTUAL' },
  { tienda: '0004', piso: '2DO SOTANO', nombre: 'MUNDO TEX MODA IMPORT SAC', metraje: 103.31, monto: 0.0, marca: 'X', situacion: 'ACTUAL' }
];

export const usuariosEgresoMock = [
  { id: 45492378, nombre: 'ALESSIO CULTRERA MAYOR', tienda: '0001', documento: '45492378' },
  { id: 44386699, nombre: 'ROGER DOMINGO CASTANEDA AYAY', tienda: '0001', documento: '44386699' },
  { id: 43876512, nombre: 'JUAN SILVIO TOLENTINO LOPEZ', tienda: '0002', documento: '43876512' },
  { id: 42781230, nombre: 'MUNDO TEX MODA IMPORT SAC', tienda: '0004', documento: '42781230' },
  { id: 41993455, nombre: 'AMERIMODAS EIRL', tienda: '0006', documento: '41993455' }
];

export const conceptosEgresoMock = [
  { codigo: 'V-G001', descripcion: 'MANTENIMIENTO', grupo: 'ALQUILER' },
  { codigo: 'E005', descripcion: 'SEGURIDAD', grupo: 'MANTENIMIENTO' },
  { codigo: 'E002', descripcion: 'AGUA', grupo: 'MANTENIMIENTO' }
];

export const cobranzasResumenMock = [
  { grupo: 'Alquileres', total: 0, aCta: 0, saldo: 0, pagos: 0, moneda: 'DOLARES', tipoCambio: 0, soles: 0 },
  { grupo: 'Mantenimiento', total: 0, aCta: 0, saldo: 0, pagos: 0, moneda: 'SOLES', tipoCambio: 0, soles: 0 }
];

export const cuadroVencimientoMock = [
  { tienda: '0001', nombre: 'ROGER DOMINGO CASTANEDA AYAY', lAnterior: 516, lActual: 633, consumo: 117, moneda: 'S/', totalMes: 250, saldoAnterior: 0, totalDeuda: 250, cobrado: 0, saldoReal: 250, porCobrar: 250 },
  { tienda: '0002', nombre: 'JUAN SILVIO TOLENTINO LOPEZ', lAnterior: 592, lActual: 595, consumo: 3, moneda: 'S/', totalMes: 340, saldoAnterior: 40, totalDeuda: 380, cobrado: 100, saldoReal: 280, porCobrar: 280 },
  { tienda: '0003', nombre: 'GILTEX MODA I&E SAC', lAnterior: 366, lActual: 366, consumo: 0, moneda: 'S/', totalMes: 160, saldoAnterior: 0, totalDeuda: 160, cobrado: 160, saldoReal: 0, porCobrar: 0 },
  { tienda: '0004', nombre: 'MUNDO TEX MODA IMPORT SAC', lAnterior: 2396, lActual: 2410, consumo: 14, moneda: 'S/', totalMes: 520, saldoAnterior: 50, totalDeuda: 570, cobrado: 250, saldoReal: 320, porCobrar: 320 },
  { tienda: '0005', nombre: 'ALEX URUCHI', lAnterior: 4271, lActual: 4271, consumo: 0, moneda: 'S/', totalMes: 390, saldoAnterior: 120, totalDeuda: 510, cobrado: 0, saldoReal: 510, porCobrar: 510 }
];

export const controlCobranzaUsuariosListMock = [
  'Administrador',
  'Alex',
  'Andrea',
  'CLEISON',
  'Jovanna',
  'USER'
];

export const controlCobranzaUsuariosRowsMock = [
  { fecha: '2013-07-26', recibo: '20140101-01-1304', tienda: '1304', nombre: 'JHALMAR ANDRES GUERRA ORELLANA', concepto: 'ALQUILER', monto: 6840, moneda: 'SOLES', marcar: false, fechaControl: '2016-12-27', horaControl: '10:53:45' },
  { fecha: '2013-07-31', recibo: '20140101-00-1138', tienda: '1138', nombre: 'DA IMPORT S.A.C.', concepto: 'ALQUILER', monto: 5000, moneda: 'DOLARES', marcar: true, fechaControl: '2016-12-27', horaControl: '10:48:50' },
  { fecha: '2013-08-15', recibo: '20140101-01-1202', tienda: '1202', nombre: 'NEGOCIOS TEXTILES C & C S.A.C.', concepto: 'ALQUILER', monto: 600, moneda: 'SOLES', marcar: false, fechaControl: '2016-12-27', horaControl: '10:48:50' },
  { fecha: '2013-08-31', recibo: '20140101-00-1138', tienda: '1138', nombre: 'DA IMPORT S.A.C.', concepto: 'ALQUILER', monto: 700, moneda: 'DOLARES', marcar: true, fechaControl: '2016-12-27', horaControl: '10:53:45' },
  { fecha: '2013-09-10', recibo: '20140101-00-0606', tienda: '0606', nombre: 'DIONICIO MARIN TATIANA LIZET', concepto: 'ALQUILER', monto: 4000, moneda: 'SOLES', marcar: false, fechaControl: '2016-12-27', horaControl: '10:48:50' }
];

export const descuentosRowsMock = [
  { tienda: '1201', reg: 4474, inquilino: 'ELIZABETH CASTILLO GARCIA', fechaInicio: '2025-03-02', mantenimiento: 0, arbitrio: 0, totalMantenimiento: 0, descuentoMantenimiento: 0 },
  { tienda: 'ST 2,3 P2', reg: 4443, inquilino: 'MILAGROS GARCIA BELLIDO', fechaInicio: '2025-03-04', mantenimiento: 0, arbitrio: 0, totalMantenimiento: 0, descuentoMantenimiento: 0 },
  { tienda: 'MU-0423', reg: 4514, inquilino: 'JHON EDUARDO AQUINO GUEVARA', fechaInicio: '2025-03-04', mantenimiento: 0, arbitrio: 0, totalMantenimiento: 0, descuentoMantenimiento: 0 },
  { tienda: '607', reg: 4458, inquilino: 'EDEN ELIAS MATO RAMOS', fechaInicio: '2025-03-05', mantenimiento: 0, arbitrio: 0, totalMantenimiento: 0, descuentoMantenimiento: 0 },
  { tienda: '906', reg: 4444, inquilino: 'NESTOR NILO PALACIOS BARRERA', fechaInicio: '2025-03-16', mantenimiento: 0, arbitrio: 0, totalMantenimiento: 0, descuentoMantenimiento: 0 }
];
