import gastosMantenimientoService from '../../../api/services/gastosMantenimientoService';

/**
 * Los dos servicios que se cobran por lectura de medidor. Agua y energía eran dos
 * pantallas separadas que compartían 323 de sus ~380 líneas: el mismo archivo con
 * otro nombre, otro color y otra unidad. Al estar duplicadas, un arreglo en el
 * cálculo de consumo había que acordarse de aplicarlo dos veces.
 *
 * Aquí queda lo único que de verdad cambia entre uno y otro.
 */
export const SERVICIOS = {
  luz: {
    id: 'luz',
    nombre: 'Energía Eléctrica',
    nombreCorto: 'energía',
    icono: 'bi-lightning-charge-fill',
    color: '#5c0a0a',
    acento: '#b3261e',
    unidad: 'kW',
    ruta: '/comprobantes/deuda-energia-electrica',
    cconcepto: 'LUZ',
    concepto: 'ENERGIA ELECTRICA',
    // Nombres de los campos que devuelve el padrón para este servicio.
    campos: {
      anterior: 'lecturaAnterior',
      actual: 'lecturaActual',
      consumo: 'consumo',
      importe: 'luz',
      marca: 'marcaLuz',
    },
    getPadron: () => gastosMantenimientoService.getPadronLuz(),
    guardarLecturas: (payload) => gastosMantenimientoService.actualizarLecturas(payload),
  },

  agua: {
    id: 'agua',
    nombre: 'Agua',
    nombreCorto: 'agua',
    icono: 'bi-droplet-fill',
    color: '#0a5c8c',
    acento: '#0a5c8c',
    unidad: 'm³',
    ruta: '/comprobantes/deuda-agua',
    cconcepto: 'AGUA',
    concepto: 'SERVICIO DE AGUA',
    campos: {
      anterior: 'lecturaAguaAnterior',
      actual: 'lecturaAguaActual',
      consumo: 'consumoAgua',
      importe: 'agua',
      marca: 'marcaAgua',
    },
    getPadron: () => gastosMantenimientoService.getPadronAgua(),
    guardarLecturas: (payload) => gastosMantenimientoService.actualizarLecturasAgua(payload),
    // El factor con que abre la pantalla y su historial (la energía tiene el suyo en Constantes).
    getFactor: () => gastosMantenimientoService.getFactorAgua(),
  },
};

export const LISTA_SERVICIOS = Object.values(SERVICIOS);
