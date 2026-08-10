import React from 'react';
import ModalImpresionGenerico from '../../../../components/shared/ModalImpresionGenerico';
import { formatNumber } from '../../../../utils/formatters';

const formatAmount = (value) => formatNumber(value, 2);

function ModalImpresionPadron({ show, onClose, rowsFiltradas, totals }) {
  const safeTotals = totals || {
    aCuenta: 0,
    soles: 0,
    dolares: 0,
    saldosSoles: 0,
    saldosDolares: 0,
    saldosR3Soles: 0,
    saldosR3Dolares: 0,
  };

  return (
    <ModalImpresionGenerico
      show={show}
      onClose={onClose}
      modalTitle="Vista Previa - Padrón de Tiendas"
      docTitle="SITUACION ACTUAL"
      landscape={true}
    >
      <thead className="bg-light text-center align-middle" style={{ position: 'sticky', top: 0, zIndex: 1 }}>
        <tr>
          <th rowSpan="2" style={{ width: '4%' }}>Tda.</th>
          <th rowSpan="2" style={{ width: '4%' }}>Reg.</th>
          <th rowSpan="2" style={{ width: '17%' }}>Nombre</th>
          <th rowSpan="2" style={{ width: '4%' }}>Area</th>
          <th rowSpan="2" style={{ width: '5%' }}>Situa<br/>cion</th>
          <th rowSpan="2" style={{ width: '5%' }}>Fecha<br/>Inicial</th>
          <th rowSpan="2" style={{ width: '5%' }}>Fecha<br/>Final</th>
          <th rowSpan="2" style={{ width: '3%' }}>Mes<br/>es</th>
          <th rowSpan="2" style={{ width: '4%' }}>Men<br/>sual</th>
          <th colSpan="2">Totales</th>
          <th rowSpan="2" style={{ width: '5%' }}>A Cta</th>
          <th colSpan="2">Saldos</th>
          <th colSpan="3">Ratios</th>
          <th colSpan="2">Saldos R3</th>
        </tr>
        <tr>
          <th style={{ width: '5%' }}>Soles</th>
          <th style={{ width: '5%' }}>Dolares</th>
          <th style={{ width: '5%' }}>Soles</th>
          <th style={{ width: '5%' }}>Dolares</th>
          <th style={{ width: '4%' }}>R1</th>
          <th style={{ width: '4%' }}>R2</th>
          <th style={{ width: '4%' }}>R3</th>
          <th style={{ width: '5%' }}>Soles</th>
          <th style={{ width: '5%' }}>Dolares</th>
        </tr>
      </thead>
      <tbody>
        {!rowsFiltradas || rowsFiltradas.length === 0 ? (
          <tr>
            <td colSpan="19" className="text-center text-secondary py-3">No hay registros disponibles.</td>
          </tr>
        ) : (
          rowsFiltradas.map((row, index) => (
            <tr key={index}>
              <td className="text-center">{row.tienda}</td>
              <td className="text-center">{row.reg}</td>
              <td>{row.inquilino}</td>
              <td className="text-end">{formatAmount(row.metraje)}</td>
              <td className="text-center">{row.situacion}</td>
              <td className="text-center">{row.feInicio}</td>
              <td className="text-center">{row.feFinal}</td>
              <td className="text-center">{row.meses}</td>
              <td className="text-end">{formatAmount(row.pagoMes)}</td>
              <td className="text-end">{formatAmount(row.soles)}</td>
              <td className="text-end">{formatAmount(row.dolares)}</td>
              <td className="text-end">{formatAmount(row.aCuenta)}</td>
              <td className="text-end">{formatAmount(row.saldosSoles)}</td>
              <td className="text-end">{formatAmount(row.saldosDolares)}</td>
              <td className="text-end">{formatAmount(row.r1)}</td>
              <td className="text-end">{formatAmount(row.r2)}</td>
              <td className="text-end">{formatAmount(row.r3)}</td>
              <td className="text-end">{formatAmount(row.saldosR3Soles)}</td>
              <td className="text-end">{formatAmount(row.saldosR3Dolares)}</td>
            </tr>
          ))
        )}
      </tbody>
      <tfoot>
        <tr>
          <td colSpan="9" className="text-end fw-bold">TOTAL :</td>
          <td className="text-end fw-bold">{formatAmount(safeTotals.aCuenta)}</td>
          <td className="text-end fw-bold">{formatAmount(safeTotals.soles)}</td>
          <td className="text-end fw-bold">{formatAmount(safeTotals.dolares)}</td>
          <td className="text-end fw-bold">{formatAmount(safeTotals.saldosSoles)}</td>
          <td className="text-end fw-bold">{formatAmount(safeTotals.saldosDolares)}</td>
          <td colSpan="3"></td>
          <td className="text-end fw-bold">{formatAmount(safeTotals.saldosR3Soles)}</td>
          <td className="text-end fw-bold">{formatAmount(safeTotals.saldosR3Dolares)}</td>
        </tr>
      </tfoot>
    </ModalImpresionGenerico>
  );
}

export default ModalImpresionPadron;
