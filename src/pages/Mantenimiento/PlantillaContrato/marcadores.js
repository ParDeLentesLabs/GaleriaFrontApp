// Marcadores que reemplaza el backend (ContratoHelper.Resolver), con un ejemplo de salida. El backend tiene la misma lista
// y rechaza al guardar cualquier otro: aquí se usa para avisar mientras se escribe. Los ejemplos son inventados.
export const MARCADORES = [
  { grupo: 'Arrendador (la galería)', items: [
    ['{{ARRENDADOR_NOMBRE}}', 'la razón social de la galería'],
    ['{{ARRENDADOR_RUC}}', '20123456789'],
    ['{{ARRENDADOR_DIRECCION}}', 'Av. Ejemplo 1140, La Victoria'],
  ]},
  { grupo: 'Arrendatario (el inquilino)', items: [
    ['{{ARRENDATARIO_NOMBRE}}', 'JUAN PÉREZ GÓMEZ'],
    ['{{ARRENDATARIO_DNI}}', '12345678 (o el RUC si no tiene DNI)'],
    ['{{DNI}}', '12345678'],
    ['{{RUC}}', '10123456789'],
    ['{{DIRECCION}}', 'Calle Los Pinos 563, Lima'],
  ]},
  { grupo: 'Tienda', items: [
    ['{{TIENDA_PUESTO}}', '02'],
    ['{{TIENDA_UPE}}', '19'],
    ['{{TIENDA_PISO}}', 'PRIMER PISO'],
    ['{{TIENDA_AREA}}', '4.50'],
  ]},
  { grupo: 'Plazo y fechas del contrato', items: [
    ['{{PLAZO_MESES_NUM}}', '03'],
    ['{{PLAZO_MESES_TEXTO}}', 'TRES'],
    ['{{FECHA_INICIO}}', '01 de Abril del 2026'],
    ['{{FECHA_INICIO_DIA}}', '01'],
    ['{{FECHA_INICIO_MES}}', 'Abril'],
    ['{{FECHA_INICIO_ANNO}}', '2026'],
    ['{{FECHA_INICIO_ANNO_TEXTO}}', 'Dos Mil Veintiséis'],
    ['{{FECHA_FIN}}', '30 de Junio del 2026'],
    ['{{FECHA_FIN_DIA}}', '30'],
    ['{{FECHA_FIN_MES}}', 'Junio'],
    ['{{FECHA_FIN_ANNO}}', '2026'],
  ]},
  { grupo: 'Monto mensual', items: [
    ['{{MONEDA_SIMBOLO}}', 'S/ o USD$'],
    ['{{MONEDA_NOMBRE}}', 'Soles o Dólares Americanos'],
    ['{{MONTO_NUM}}', '150.00'],
    ['{{MONTO_TEXTO}}', 'Ciento cincuenta y 00/100'],
  ]},
  { grupo: 'Fecha en que se imprime', nota: 'Cambia cada vez que se vuelve a imprimir el contrato.', items: [
    ['{{FECHA_ACTUAL_DIA}}', '04'],
    ['{{FECHA_ACTUAL_MES}}', 'Setiembre'],
    ['{{FECHA_ACTUAL_ANNO}}', '2026'],
    ['{{FECHA_ACTUAL_ANNO_TEXTO}}', 'Dos Mil Veintiséis'],
  ]},
  { grupo: 'Cortos (equivalen a los de arriba)', items: [
    ['{{NOMBRE}}', 'JUAN PÉREZ GÓMEZ'],
    ['{{PUESTO}}', '02'],
    ['{{PISO}}', 'PRIMER PISO'],
    ['{{AREA}}', '4.50'],
    ['{{MONTO}}', '150.00'],
    ['{{MONEDA}}', 'Soles o Dólares Americanos'],
    ['{{MESES}}', '03 (TRES)'],
  ]},
];

export const CONOCIDOS = new Set(MARCADORES.flatMap((g) => g.items.map(([m]) => m)));

/** Distancia de edición, para sugerir el marcador que se quiso escribir. */
function distancia(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j += 1) d[0][j] = j;
  for (let i = 1; i <= a.length; i += 1) {
    for (let j = 1; j <= b.length; j += 1) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
  }
  return d[a.length][b.length];
}

/** El marcador conocido más parecido a lo escrito (o null si ninguno se parece). */
export function sugerir(escrito) {
  const limpio = `{{${String(escrito).replace(/[{}\s]/g, '').toUpperCase()}}}`;
  if (CONOCIDOS.has(limpio)) return limpio;
  let mejor = null;
  let menor = Infinity;
  CONOCIDOS.forEach((m) => {
    const dd = distancia(limpio, m);
    if (dd < menor) { menor = dd; mejor = m; }
  });
  return menor <= Math.max(3, Math.floor(limpio.length / 4)) ? mejor : null;
}

/**
 * Lo que en el texto no es un marcador conocido: mal escrito ({{NOMBRES}}), en minúsculas, con espacios o con llaves
 * sueltas. Igual que ContratoHelper.ProblemasDeMarcadores en el backend.
 */
export function problemasDeMarcadores(texto) {
  if (!texto) return [];
  const problemas = [];
  const resto = texto.replace(/\{\{[^{}]*\}\}/g, (m) => {
    if (!CONOCIDOS.has(m)) problemas.push(m);
    return ' ';
  });
  (resto.match(/\S{0,25}[{}]+\S{0,25}/g) || []).forEach((m) => problemas.push(m));
  return [...new Set(problemas)];
}

const UNIDADES = ['', 'PRIMERO', 'SEGUNDO', 'TERCERO', 'CUARTO', 'QUINTO', 'SEXTO', 'SEPTIMO', 'OCTAVO', 'NOVENO'];
const DECENAS = ['', 'DECIMO', 'VIGESIMO', 'TRIGESIMO', 'CUADRAGESIMO', 'QUINCUAGESIMO', 'SEXAGESIMO'];

/** Nombre de la cláusula según su lugar, como en la plantilla de fábrica: PRIMERO … DECIMO SEXTO … */
export function ordinal(n) {
  if (n < 1 || n > 69) return String(n);
  const d = Math.floor(n / 10);
  const u = n % 10;
  return [DECENAS[d], UNIDADES[u]].filter(Boolean).join(' ');
}

/** ¿Los nombres siguen el orden PRIMERO, SEGUNDO…? Entonces se pueden renumerar solos al mover o quitar cláusulas. */
export function numeracionCorrelativa(clausulas) {
  return clausulas.length > 0 && clausulas.every((c, i) => (c.numero || '').trim().toUpperCase() === ordinal(i + 1));
}
