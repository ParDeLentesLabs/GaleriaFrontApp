import { campo, documento, esc, fechaCorta, linea, num } from '../hoja';

/**
 * Historial de una persona o de una tienda, para imprimir o bajar en PDF desde la ficha del Historial:
 * sus contratos, los recibos cobrados y los anulados (cada uno debajo del contrato al que pertenece) y la
 * deuda que queda, con un rango de fechas. No es calco de un .frx (FoxPro no lo tenía): usa la misma hoja
 * A4 y las mismas medidas en pulgadas que los demás reportes.
 */

const ALTO_UTIL = (297 - 10) / 25.4; // pulgadas que caben desde el origen imprimible
const LIMITE = ALTO_UTIL - 0.45; // lo último que se escribe antes del pie con el número de hoja
const INICIO = 0.86; // donde empieza el contenido debajo de la cabecera
const FILA = 0.175;
const T = 7.5; // tamaño de letra de las filas

const ESTADO_CONTRATO = {
  ACTUAL: 'Actual', FUTURO: 'A futuro', VENCIDO: 'Vencido', INACTIVO: 'Inactivo', ANULADO: 'Anulado', 'DADO DE BAJA': 'Dado de baja',
};
const ESTADO_CUOTA = { PAGADA: 'Pagada', PARCIAL: 'A cuenta', VENCIDA: 'Vencida', PENDIENTE: 'Pendiente' };
const MESES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Set', 'Oct', 'Nov', 'Dic'];

const esDolares = (moneda) => /^(D|US|USD|DOLAR)/i.test(String(moneda ?? '').trim());
const simbolo = (moneda) => (esDolares(moneda) ? 'US$' : 'S/');
const conMoneda = (valor, moneda) => `${simbolo(moneda)} ${num(valor)}`;
const dia = (iso) => String(iso ?? '').slice(0, 10);
const hora = (iso) => (/T\d{2}:\d{2}/.test(String(iso ?? '')) ? String(iso).slice(11, 16) : '');
const titulo = (texto) => {
  const t = String(texto ?? '').trim().toLowerCase();
  return t ? t.charAt(0).toUpperCase() + t.slice(1) : '';
};
const llave = (tienda, reg) => (reg === null || reg === undefined ? null : `${String(tienda ?? '').trim().toUpperCase()}|${reg}`);
const piso = (p) => {
  const t = String(p ?? '').trim();
  return !t || /^(piso\s*)?n\/?d$/i.test(t) ? '' : t;
};
const enRango = (iso, desde, hasta) => {
  const d = dia(iso);
  if (!d) return !desde && !hasta;
  return (!desde || d >= desde) && (!hasta || d <= hasta);
};
const montos = (soles, dolares) => {
  const partes = [];
  if (Math.abs(soles) >= 0.005 || Math.abs(dolares) < 0.005) partes.push(`S/ ${num(soles)}`);
  if (Math.abs(dolares) >= 0.005) partes.push(`US$ ${num(dolares)}`);
  return partes.join(' · ');
};
const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;
/** El concepto si dice algo más que la caja («Energía eléctrica»); si no, la observación del recibo. */
const detalleDe = (r) => {
  const concepto = String(r.concepto ?? '').trim();
  if (concepto && concepto.toUpperCase() !== String(r.grupo ?? '').trim().toUpperCase()) return concepto;
  return String(r.observacion ?? '').trim();
};

/** Una celda de una fila: texto de una línea que se corta con «…» si no cabe. */
const celda = (texto, y, h, an, o = {}) => campo(esc(texto), {
  v: y, h, an, al: FILA, f: 'arial', t: o.t ?? T, n: o.n, c: o.c, x: o.x ?? 'i',
  extra: `overflow:hidden;text-overflow:ellipsis;${o.color ? `color:${o.color};` : ''}`,
});
const fondo = (y, alto, color) => campo('', { v: y, h: 0, an: 7.9, al: alto, extra: `background:${color}` });

// ── Columnas de cada tabla (h, ancho, alineación) ─────────────────────────────────────────────

const COL_CONTRATOS_PERSONA = [
  ['Tienda', 0.00, 0.80], ['Reg', 0.80, 0.55], ['Piso', 1.35, 0.85], ['Inicio', 2.20, 0.72], ['Fin', 2.92, 0.72],
  ['Meses', 3.64, 0.45, 'c'], ['Mensual', 4.09, 1.00, 'd'], ['Estado', 5.17, 0.78], ['Cobrado S/', 5.95, 0.95, 'd'], ['Cobrado US$', 6.90, 0.95, 'd'],
];
const COL_CONTRATOS_TIENDA = [
  ['Reg', 0.00, 0.55], ['Inquilino', 0.55, 2.05], ['Inicio', 2.60, 0.72], ['Fin', 3.32, 0.72], ['Meses', 4.04, 0.40, 'c'],
  ['Mensual', 4.44, 0.95, 'd'], ['Estado', 5.45, 0.62], ['Cobrado S/', 6.07, 0.90, 'd'], ['Cobrado US$', 6.97, 0.88, 'd'],
];
const COL_COBROS = [
  ['Fecha', 0.00, 0.72], ['Recibo', 0.72, 0.92], ['Caja', 1.64, 1.00], ['Detalle', 2.64, 2.05], ['Importe', 4.69, 1.05, 'd'],
  ['Pagó en S/', 5.80, 0.90, 'd'], ['Cobró', 6.85, 1.05],
];
const COL_ANULADOS = [
  ['Anulado el', 0.00, 0.98], ['Recibo', 0.98, 0.92], ['Del', 1.90, 0.72], ['Caja', 2.62, 0.95], ['Detalle', 3.57, 1.50],
  ['Importe', 5.07, 1.05, 'd'], ['Anuló', 6.20, 1.65],
];
const COL_CUOTAS = [
  ['Período', 0.00, 0.80], ['Caja', 0.80, 0.95], ['Detalle', 1.75, 1.55], ['Vence', 3.30, 0.75], ['Importe', 4.05, 0.95, 'd'],
  ['Pagado', 5.00, 0.95, 'd'], ['Saldo', 5.95, 0.95, 'd'], ['Estado', 7.00, 0.85],
];

function cabeceraColumnas(columnas) {
  return (y) => [
    fondo(y, 0.2, '#e9ecef'),
    ...columnas.map(([texto, h, an, x]) => celda(texto, y + 0.012, h + 0.04, an - 0.06, { n: 1, x, t: 7 })),
  ].join('');
}

function filaDe(columnas, valores, o = {}) {
  return (y) => [
    o.fondo ? fondo(y, FILA, o.fondo) : '',
    ...columnas.map(([, h, an, x], i) => (valores[i] === '' || valores[i] == null ? ''
      : celda(valores[i], y, h + 0.04, an - 0.06, { x, color: o.color, c: o.cursiva }))),
  ].join('');
}

// ── Bloques ───────────────────────────────────────────────────────────────────────────────────

const bloque = (alto, pintar, extra = {}) => ({ alto, pintar, ...extra });

const tituloSeccion = (texto, detalle) => bloque(0.36, (y) => [
  campo(esc(texto), { v: y + 0.08, h: 0, an: 4.6, al: 0.2, f: 'arial', t: 10, n: 1 }),
  detalle ? campo(esc(detalle), { v: y + 0.1, h: 4.6, an: 3.3, al: 0.18, f: 'arial', t: 7.5, x: 'd', extra: 'color:#555' }) : '',
  linea({ v: y + 0.31, h: 0, an: 7.9, al: 0.012 }),
].join(''), { pegadoAlSiguiente: true });

const encabezadoContrato = (texto) => bloque(0.24, (y) => [
  fondo(y + 0.03, 0.19, '#f3f6fb'),
  campo(esc(texto), { v: y + 0.045, h: 0.04, an: 7.8, al: 0.17, f: 'arial', t: 7.8, n: 1, extra: 'overflow:hidden;text-overflow:ellipsis' }),
].join(''), { pegadoAlSiguiente: true });

const subtotal = (texto) => bloque(0.27, (y) => [
  linea({ v: y + 0.02, h: 4.6, an: 3.3, al: 0.008 }),
  campo(esc(texto), { v: y + 0.04, h: 2.2, an: 5.65, al: 0.18, f: 'arial', t: 7.5, n: 1, x: 'd' }),
].join(''));

const nota = (texto, alto = 0.2) => bloque(alto, (y) => campo(esc(texto),
  { v: y + 0.02, h: 0.04, an: 7.8, al: alto, f: 'arial', t: 7, c: 1, parrafo: 1, extra: 'color:#555' }));

const espacio = (alto = 0.12) => bloque(alto, () => '');

/** Líneas de etiqueta y valor del resumen, una debajo de otra y a todo el ancho. */
const lineaResumen = (...pares) => bloque(0.19 * pares.filter(Boolean).length, (y) => pares.filter(Boolean).flatMap(([etiqueta, valor], i) => [
  campo(esc(etiqueta), { v: y + i * 0.19, h: 0, an: 1.75, al: 0.18, f: 'arial', t: 8, extra: 'color:#555' }),
  campo(esc(valor), { v: y + i * 0.19, h: 1.75, an: 6.15, al: 0.18, f: 'arial', t: 8, n: 1, extra: 'overflow:hidden;text-overflow:ellipsis' }),
]).join(''));

/** Cuántos renglones necesita un texto en Arial de «pt» puntos para un ancho en pulgadas (hasta 3). */
const renglones = (texto, ancho, pt = 7) => Math.min(3, Math.max(1, Math.ceil(String(texto ?? '').length / (ancho / (pt * 0.0072)))));

/** Texto que puede ocupar varios renglones (motivos de anulación). */
const parrafo = (texto, y, h, an, n, o = {}) => campo(esc(texto), {
  v: y, h, an, al: FILA * n, f: 'arial', t: o.t ?? 7, c: o.c, parrafo: 1, interlinea: 1.25,
  extra: `max-height:${(FILA * n * 25.4).toFixed(2)}mm;overflow:hidden;${o.color ? `color:${o.color};` : ''}`,
});

// ── Armado ────────────────────────────────────────────────────────────────────────────────────

function textoContrato(c, tipo) {
  if (!c) return '';
  const partes = [
    `Contrato Reg ${c.reg ?? '—'}`,
    `Tienda ${c.tienda}`,
    piso(c.piso),
    tipo === 'tienda' ? c.inquilino : '',
    c.inicio ? `del ${fechaCorta(c.inicio)}${c.fin ? ` al ${fechaCorta(c.fin)}` : ''}` : '',
    ESTADO_CONTRATO[c.estado] ?? c.estado,
  ];
  return partes.filter(Boolean).join(' · ');
}

/**
 * Reparte los elementos (recibos, cuotas) por contrato, en el orden de los contratos; los que no dicen a qué contrato
 * pertenecen (o dicen uno que no está) van al final, por tienda.
 */
function porContrato(lista, contratos) {
  const conocidos = new Map(contratos.map((c) => [llave(c.tienda, c.reg), c]));
  const grupos = new Map();
  lista.forEach((x) => {
    const k = llave(x.tienda, x.reg);
    const c = k ? conocidos.get(k) : null;
    const id = c ? k : `sin|${String(x.tienda ?? '').trim().toUpperCase()}`;
    if (!grupos.has(id)) grupos.set(id, { contrato: c, tienda: x.tienda, items: [] });
    grupos.get(id).items.push(x);
  });
  const orden = contratos.map((c) => llave(c.tienda, c.reg));
  return [...grupos.entries()]
    .sort(([a], [b]) => {
      const ia = orden.indexOf(a); const ib = orden.indexOf(b);
      return (ia < 0 ? 1e6 : ia) - (ib < 0 ? 1e6 : ib) || a.localeCompare(b);
    })
    .map(([, g]) => g);
}

const tituloGrupo = (g, tipo) => (g.contrato
  ? textoContrato(g.contrato, tipo)
  : `Sin contrato identificado · Tienda ${g.tienda || '—'} (el recibo no dice a qué contrato pertenece)`);

/**
 * @param {object} datos - HistorialPersona o HistorialTienda tal como los da la API
 * @param {object} o - tipo ('persona'|'tienda'), desde y hasta ('AAAA-MM-DD' o vacío), secciones
 *                     { contratos, cobros, anulados, deuda }, galeria, usuario
 */
export function documentoHistorial(datos, o = {}) {
  const tipo = o.tipo === 'tienda' ? 'tienda' : 'persona';
  const desde = o.desde || '';
  const hasta = o.hasta || '';
  const secciones = { contratos: true, cobros: true, anulados: true, deuda: true, ...(o.secciones ?? {}) };
  const ahora = new Date();
  const hoyIso = `${ahora.getFullYear()}-${String(ahora.getMonth() + 1).padStart(2, '0')}-${String(ahora.getDate()).padStart(2, '0')}`;
  const ctx = {
    galeria: o.galeria || 'Galería Exportadores',
    usuario: o.usuario || '',
    hoy: fechaCorta(hoyIso),
    hora: ahora.toLocaleTimeString('es-PE', { hour12: false }),
  };

  const ordenFecha = (a, b) => dia(a.fecha).localeCompare(dia(b.fecha)) || (a.movimientoId ?? 0) - (b.movimientoId ?? 0);
  const todosContratos = [...(datos.contratos ?? [])].sort((a, b) => dia(a.inicio).localeCompare(dia(b.inicio)) || (a.reg ?? 0) - (b.reg ?? 0));
  // Un contrato entra si estuvo vigente en algún día del rango.
  const contratos = todosContratos.filter((c) => (!hasta || !c.inicio || dia(c.inicio) <= hasta) && (!desde || !c.fin || dia(c.fin) >= desde));
  const cobros = (datos.recibos ?? []).filter((r) => !r.anulado && enRango(r.fecha, desde, hasta)).sort(ordenFecha);
  const fechaAnulacion = (r) => r.anuladoEl || r.fechaAnulacion || r.fecha;
  const anulados = (datos.recibos ?? []).filter((r) => r.anulado && enRango(fechaAnulacion(r), desde, hasta))
    .sort((a, b) => String(fechaAnulacion(a)).localeCompare(String(fechaAnulacion(b))) || (a.movimientoId ?? 0) - (b.movimientoId ?? 0));
  // Por período (año y mes) y después por vencimiento, como se lee un estado de cuenta.
  const pendientes = (datos.cuotas ?? []).filter((c) => !c.cancelada && (c.saldo ?? 0) > 0.004)
    .sort((a, b) => ((a.anno ?? 0) * 100 + (a.mes ?? 0)) - ((b.anno ?? 0) * 100 + (b.mes ?? 0))
      || dia(a.vence).localeCompare(dia(b.vence)) || (a.cuotaId ?? 0) - (b.cuotaId ?? 0));

  const suma = (lista, campoSoles, campoDolares) => lista.reduce((acc, x) => ({
    soles: acc.soles + (Number(campoSoles(x)) || 0), dolares: acc.dolares + (Number(campoDolares(x)) || 0),
  }), { soles: 0, dolares: 0 });
  const ingreso = (lista) => suma(lista, (r) => r.ingresoSoles, (r) => r.ingresoDolares);
  const porMoneda = (lista, valor) => suma(lista, (x) => (esDolares(x.moneda) ? 0 : valor(x)), (x) => (esDolares(x.moneda) ? valor(x) : 0));
  const cobradoPorContrato = new Map();
  cobros.forEach((r) => {
    const k = llave(r.tienda, r.reg);
    const acc = cobradoPorContrato.get(k) ?? { soles: 0, dolares: 0 };
    acc.soles += Number(r.ingresoSoles) || 0;
    acc.dolares += Number(r.ingresoDolares) || 0;
    cobradoPorContrato.set(k, acc);
  });

  const periodo = desde || hasta
    ? `Del ${desde ? fechaCorta(desde) : 'inicio'} al ${hasta ? fechaCorta(hasta) : fechaCorta(hoyIso)}`
    : 'Toda la historia';

  const bloques = [];

  // Resumen
  const totCobrado = ingreso(cobros);
  const totAnulado = porMoneda(anulados, (r) => r.monto);
  const totPendiente = porMoneda(pendientes, (c) => c.saldo);
  const totVencido = porMoneda(pendientes.filter((c) => c.vencida), (c) => c.saldo);
  bloques.push(tituloSeccion('RESUMEN', periodo));
  const hayVencido = totVencido.soles > 0.004 || totVencido.dolares > 0.004;
  bloques.push(lineaResumen(
    ['Contratos en el período', `${contratos.length} (${contratos.filter((c) => c.estado === 'ACTUAL' || c.estado === 'FUTURO').length} vigentes hoy)`],
    ['Cobrado en el período', `${plural(cobros.length, 'recibo', 'recibos')} · ${montos(totCobrado.soles, totCobrado.dolares)}`],
    ['Anulado en el período', `${plural(anulados.length, 'recibo', 'recibos')} · ${montos(totAnulado.soles, totAnulado.dolares)}`],
    ['Deuda pendiente hoy', `${plural(pendientes.length, 'cuota', 'cuotas')} · ${montos(totPendiente.soles, totPendiente.dolares)}`
      + (hayVencido ? ` (vencido: ${montos(totVencido.soles, totVencido.dolares)})` : '')],
  ));
  bloques.push(espacio(0.16));

  // Contratos
  if (secciones.contratos) {
    const columnas = tipo === 'tienda' ? COL_CONTRATOS_TIENDA : COL_CONTRATOS_PERSONA;
    const cab = cabeceraColumnas(columnas);
    bloques.push(tituloSeccion('CONTRATOS', desde || hasta ? 'los que estuvieron vigentes en el período' : `${contratos.length} en total`));
    if (!contratos.length) bloques.push(nota('Ningún contrato en el período.'));
    else {
      bloques.push(bloque(0.22, cab, { cabecera: cab, pegadoAlSiguiente: true }));
      contratos.forEach((c) => {
        const cobrado = cobradoPorContrato.get(llave(c.tienda, c.reg)) ?? { soles: 0, dolares: 0 };
        const valores = tipo === 'tienda'
          ? [c.reg ?? '—', c.inquilino, fechaCorta(c.inicio), fechaCorta(c.fin), c.meses ?? '', conMoneda(c.pagoMensual, c.moneda),
            ESTADO_CONTRATO[c.estado] ?? c.estado, num(cobrado.soles), num(cobrado.dolares)]
          : [c.tienda, c.reg ?? '—', piso(c.piso), fechaCorta(c.inicio), fechaCorta(c.fin), c.meses ?? '', conMoneda(c.pagoMensual, c.moneda),
            ESTADO_CONTRATO[c.estado] ?? c.estado, num(cobrado.soles), num(cobrado.dolares)];
        const baja = c.estado === 'ANULADO' || c.estado === 'DADO DE BAJA';
        bloques.push(bloque(FILA, filaDe(columnas, valores, { color: baja ? '#888' : undefined }), { cabecera: cab }));
        if (c.estado === 'ANULADO' && (c.anuladoEl || c.motivoAnulacion)) {
          const texto = `Anulado${c.anuladoEl ? ` el ${fechaCorta(c.anuladoEl)}` : ''}${c.anuladoPor ? ` por ${c.anuladoPor}` : ''}${c.motivoAnulacion ? ` — ${c.motivoAnulacion}` : ''}`;
          const n = renglones(texto, 7.3);
          bloques.push(bloque(FILA * n, (y) => parrafo(texto, y, 0.55, 7.3, n, { c: 1, color: '#a12' }), { cabecera: cab }));
        }
      });
    }
    bloques.push(espacio(0.16));
  }

  // Recibos cobrados, por contrato
  if (secciones.cobros) {
    const cab = cabeceraColumnas(COL_COBROS);
    bloques.push(tituloSeccion('RECIBOS COBRADOS', `${plural(cobros.length, 'recibo', 'recibos')} · ${montos(totCobrado.soles, totCobrado.dolares)}`));
    if (!cobros.length) bloques.push(nota('Ningún recibo cobrado en el período.'));
    porContrato(cobros, todosContratos).forEach((g) => {
      const encabezado = tituloGrupo(g, tipo);
      bloques.push(encabezadoContrato(encabezado));
      bloques.push(bloque(0.22, cab, { cabecera: cab, grupo: encabezado, pegadoAlSiguiente: true }));
      g.items.forEach((r) => {
        const pagoEnSoles = esDolares(r.moneda) && Number(r.ingresoSoles) > 0;
        bloques.push(bloque(FILA, filaDe(COL_COBROS, [
          fechaCorta(r.fecha), r.numero || '—', titulo(r.grupo), detalleDe(r), conMoneda(r.monto, r.moneda),
          pagoEnSoles ? num(r.ingresoSoles) : '', r.cajero || '',
        ]), { cabecera: cab, grupo: encabezado }));
      });
      const t = ingreso(g.items);
      bloques.push(subtotal(`${g.contrato ? 'Subtotal del contrato' : 'Subtotal sin contrato'}: ${plural(g.items.length, 'recibo', 'recibos')} · ${montos(t.soles, t.dolares)}`));
    });
    bloques.push(espacio(0.16));
  }

  // Recibos anulados, por contrato
  if (secciones.anulados) {
    const cab = cabeceraColumnas(COL_ANULADOS);
    bloques.push(tituloSeccion('RECIBOS ANULADOS', `por fecha de anulación · ${plural(anulados.length, 'recibo', 'recibos')} · ${montos(totAnulado.soles, totAnulado.dolares)}`));
    if (!anulados.length) bloques.push(nota('Ningún recibo anulado en el período.'));
    porContrato(anulados, todosContratos).forEach((g) => {
      const encabezado = tituloGrupo(g, tipo);
      bloques.push(encabezadoContrato(encabezado));
      bloques.push(bloque(0.22, cab, { cabecera: cab, grupo: encabezado, pegadoAlSiguiente: true }));
      g.items.forEach((r) => {
        const cuando = fechaAnulacion(r);
        const motivo = r.motivoAnulacion ? `Motivo: ${r.motivoAnulacion}` : 'Sin motivo registrado (se anuló antes de que se guardara quién y por qué)';
        const n = renglones(motivo, 6.85);
        bloques.push(bloque(FILA * (1 + n), (y) => [
          filaDe(COL_ANULADOS, [
            `${fechaCorta(cuando)}${hora(r.anuladoEl) ? ` ${hora(r.anuladoEl)}` : ''}`, r.numero || '—', fechaCorta(r.fecha),
            titulo(r.grupo), detalleDe(r), conMoneda(r.monto, r.moneda), r.anuladoPor || 'sin registro',
          ])(y),
          parrafo(motivo, y + FILA, 0.98, 6.85, n, { c: 1, color: '#555' }),
        ].join(''), { cabecera: cab, grupo: encabezado }));
      });
      const t = porMoneda(g.items, (r) => r.monto);
      bloques.push(subtotal(`${g.contrato ? 'Anulado en el contrato' : 'Anulado sin contrato'}: ${plural(g.items.length, 'recibo', 'recibos')} · ${montos(t.soles, t.dolares)}`));
    });
    bloques.push(espacio(0.16));
  }

  // Deuda pendiente hoy, por contrato
  if (secciones.deuda) {
    const cab = cabeceraColumnas(COL_CUOTAS);
    bloques.push(tituloSeccion(`DEUDA PENDIENTE AL ${ctx.hoy}`, `${plural(pendientes.length, 'cuota', 'cuotas')} · ${montos(totPendiente.soles, totPendiente.dolares)}`));
    if (!pendientes.length) bloques.push(nota('No debe nada.'));
    porContrato(pendientes, todosContratos).forEach((g) => {
      const encabezado = g.contrato ? textoContrato(g.contrato, tipo) : `Sin contrato vigente · Tienda ${g.tienda || '—'} (cuotas de un contrato que ya no existe)`;
      bloques.push(encabezadoContrato(encabezado));
      bloques.push(bloque(0.22, cab, { cabecera: cab, grupo: encabezado, pegadoAlSiguiente: true }));
      g.items.forEach((c) => {
        const per = Number.isInteger(c.mes) && c.mes >= 1 && c.mes <= 12 && c.anno ? `${MESES[c.mes - 1]} ${c.anno}` : (c.anno ?? '—');
        bloques.push(bloque(FILA, filaDe(COL_CUOTAS, [
          per, titulo(c.grupo), detalleDe({ concepto: c.concepto, grupo: c.grupo }), fechaCorta(c.vence), conMoneda(c.importe, c.moneda),
          num(c.pagado), num(c.saldo), ESTADO_CUOTA[c.estado] ?? c.estado,
        ], { color: c.vencida ? '#a12' : undefined }), { cabecera: cab, grupo: encabezado }));
      });
      const t = porMoneda(g.items, (c) => c.saldo);
      bloques.push(subtotal(`${g.contrato ? 'Debe en el contrato' : 'Debe sin contrato'}: ${montos(t.soles, t.dolares)}`));
    });
  }

  // ── Paginación ──
  const paginas = [];
  let actual = [];
  let y = INICIO;
  const nueva = () => { paginas.push(actual); actual = []; y = INICIO; };
  bloques.forEach((b, i) => {
    // Un título o un encabezado no se queda solo al pie: se lleva el bloque que sigue a la hoja siguiente.
    const siguiente = bloques[i + 1];
    const necesita = b.alto + (b.pegadoAlSiguiente && siguiente ? siguiente.alto + (siguiente.pegadoAlSiguiente && bloques[i + 2] ? bloques[i + 2].alto : 0) : 0);
    if (y + necesita > LIMITE && actual.length) {
      nueva();
      // En la hoja nueva, una tabla a medias repite su contrato y sus columnas.
      if (b.cabecera && b.pintar !== b.cabecera) {
        if (b.grupo) { actual.push({ y, pintar: encabezadoContrato(`${b.grupo} (continúa)`).pintar }); y += 0.24; }
        actual.push({ y, pintar: b.cabecera }); y += 0.22;
      }
    }
    actual.push({ y, pintar: b.pintar });
    y += b.alto;
  });
  if (actual.length) paginas.push(actual);

  const nombre = tipo === 'tienda' ? `Tienda ${datos.codigo}` : datos.nombre;
  const documentos = tipo === 'tienda'
    ? [piso(datos.piso), datos.nombre, datos.ocupadaPor ? `Ocupante: ${datos.ocupadaPor}` : ''].filter(Boolean).join(' · ')
    : [datos.dni && `DNI ${datos.dni}`, datos.ce && `Carné ${datos.ce}`, datos.ruc && `RUC ${datos.ruc}`, datos.inquilinoId && `Ficha ${datos.inquilinoId}`]
      .filter(Boolean).join(' · ');

  const cabecera = (n, total) => [
    campo(esc(ctx.galeria), { v: 0.02, h: 0, an: 2.6, al: 0.18, f: 'arial', t: 8.5 }),
    campo(`Usuario: ${esc(ctx.usuario)}`, { v: 0.2, h: 0, an: 2.6, al: 0.18, f: 'arial', t: 7.5, extra: 'color:#555' }),
    campo(tipo === 'tienda' ? 'HISTORIAL DE LA TIENDA' : 'HISTORIAL DEL CLIENTE', { v: 0.02, h: 2.4, an: 3.1, al: 0.22, f: 'arial', t: 11, n: 1, x: 'c' }),
    campo(esc(nombre), { v: 0.25, h: 1.7, an: 4.5, al: 0.22, f: 'arial', t: Math.max(6, Math.min(10, 4.3 / (String(nombre).length * 0.0085))), n: 1, x: 'c', extra: 'overflow:hidden;text-overflow:ellipsis' }),
    campo(`Fecha: ${esc(ctx.hoy)}`, { v: 0.02, h: 5.9, an: 2.0, al: 0.18, f: 'arial', t: 8, x: 'd' }),
    campo(`Hora: ${esc(ctx.hora)}`, { v: 0.2, h: 5.9, an: 2.0, al: 0.18, f: 'arial', t: 8, x: 'd' }),
    campo(`Pág. ${n} de ${total}`, { v: 0.38, h: 5.9, an: 2.0, al: 0.18, f: 'arial', t: 8, x: 'd' }),
    campo(esc(documentos), { v: 0.47, h: 0, an: 3.5, al: 0.18, f: 'arial', t: 7.5, extra: 'overflow:hidden;text-overflow:ellipsis' }),
    campo(`Período: ${esc(periodo)}`, { v: 0.47, h: 3.5, an: 2.4, al: 0.18, f: 'arial', t: 7.5, n: 1, x: 'd' }),
    linea({ v: 0.7, h: 0, an: 7.9, al: 0.015 }),
  ].join('');

  const hojas = paginas.map((partes, i) => [
    cabecera(i + 1, paginas.length),
    ...partes.map((p) => p.pintar(p.y)),
    linea({ v: ALTO_UTIL - 0.36, h: 0, an: 7.9, al: 0.008 }),
    campo('Montos cobrados: lo que entró a la caja (un recibo en dólares pagado en soles suma sus soles). Anulados: importe del recibo.',
      { v: ALTO_UTIL - 0.32, h: 0, an: 6.6, al: 0.16, f: 'arial', t: 6.5, extra: 'color:#666' }),
    campo(`Pág. ${i + 1} de ${paginas.length}`, { v: ALTO_UTIL - 0.32, h: 6.6, an: 1.3, al: 0.16, f: 'arial', t: 7, x: 'd' }),
  ].join(''));

  const base = tipo === 'tienda' ? `tienda_${datos.codigo}` : String(datos.nombre || 'cliente');
  return documento({
    titulo: `${tipo === 'tienda' ? 'Historial de la tienda' : 'Historial del cliente'} — ${nombre}`,
    archivo: `historial_${base}_${desde || 'inicio'}_${hasta || ctx.hoy.split('/').reverse().join('-')}`.replace(/\W+/g, '_'),
    orientacion: 'vertical',
    hojas,
  });
}
