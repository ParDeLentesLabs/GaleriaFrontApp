import React from 'react';
import ModalImpresionGenerico from '../../../../components/shared/ModalImpresionGenerico';

function ModalImpresionPadron({ show, onClose, rowsFiltradas }) {
  return (
    <ModalImpresionGenerico 
      show={show} 
      onClose={onClose}
      modalTitle="Vista Previa - Padrón de Tiendas"
      docTitle="SITUACION ACTUAL"
    >
      <thead className="text-center align-middle" style={{ position: 'sticky', top: 0, zIndex: 1, backgroundColor: '#f8f9fa' }}>
        <tr>
          <th rowSpan="2" style={{ width: '4%' }}>Tda.</th>
          <th rowSpan="2" style={{ width: '4%' }}>Reg.</th>
          <th rowSpan="2" style={{ width: '15%' }}>Nombre</th>
          <th rowSpan="2" style={{ width: '4%' }}>Area</th>
          <th rowSpan="2" style={{ width: '5%' }}>Situa<br/>cion</th>
          <th rowSpan="2" style={{ width: '6%' }}>Fecha<br/>Inicial</th>
          <th rowSpan="2" style={{ width: '6%' }}>Fecha<br/>Final</th>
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
          <th style={{ width: '3%' }}>R1</th>
          <th style={{ width: '3%' }}>R2</th>
          <th style={{ width: '3%' }}>R3</th>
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
              <td className="text-end">{Number(row.metraje).toFixed(2)}</td>
              <td className="text-center">{row.situacion}</td>
              <td className="text-center">{row.feInicio}</td>
              <td className="text-center">{row.feFinal}</td>
              <td className="text-center">{row.meses}</td>
              <td className="text-end">{Number(row.pagoMes).toFixed(2)}</td>
              <td className="text-end">{Number(row.soles).toFixed(2)}</td>
              <td className="text-end">{Number(row.dolares).toFixed(2)}</td>
              <td className="text-end">{Number(row.aCuenta).toFixed(2)}</td>
              <td className="text-end">{Number(row.saldosSoles).toFixed(2)}</td>
              <td className="text-end">{Number(row.saldosDolares).toFixed(2)}</td>
              <td className="text-end">{Number(row.r1).toFixed(2)}</td>
              <td className="text-end">{Number(row.r2).toFixed(2)}</td>
              <td className="text-end">{Number(row.r3).toFixed(2)}</td>
              <td className="text-end">{Number(row.saldosR3Soles).toFixed(2)}</td>
              <td className="text-end">{Number(row.saldosR3Dolares).toFixed(2)}</td>
            </tr>
          ))
        )}
      </tbody>
    </ModalImpresionGenerico>
  );
}

export default ModalImpresionPadron;
