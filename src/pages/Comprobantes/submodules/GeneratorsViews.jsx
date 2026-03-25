import React from 'react';
import { grillaLecturasMock, grillaArbitriosMock, grillaGastosMantenimientoMock } from '../../../data/comprobantesSubmodulosMock';
import { GridWithActionPanel } from './shared';

export function DeudaEnergiaView() {
  return (
    <GridWithActionPanel
      title="Calculo de Consumo de Energia Electrica"
      description="Seleccion y calculo de lectura para generar deuda"
      rows={grillaLecturasMock}
      columns={[
        { key: 'tienda', label: 'Tienda' },
        { key: 'piso', label: 'Piso' },
        { key: 'socio', label: 'Socio' },
        { key: 'lecturaAnterior', label: 'L. Anterior', align: 'end' },
        { key: 'lecturaActual', label: 'L. Actual', align: 'end' },
        { key: 'diferencia', label: 'Diferencia', align: 'end' },
        { key: 'consumo', label: 'Consumo', align: 'end' },
        { key: 'marca', label: 'Marca' },
        { key: 'situacion', label: 'Situacion' },
      ]}
      rightButtons={[
        { label: 'Generar Deuda', className: 'btn btn-primary' },
        { label: 'Lectura de Medidores', className: 'btn btn-outline-secondary' },
        { label: 'Desmarcar Todo', className: 'btn btn-outline-secondary' },
        { label: 'Marcar Todo', className: 'btn btn-outline-secondary' },
        { label: 'Imprimir Lectura', className: 'btn btn-outline-secondary' },
        { label: 'Salir', className: 'btn btn-outline-dark' },
      ]}
    />
  );
}

export function DeudaArbitriosView() {
  return (
    <GridWithActionPanel
      title="Calculo de Arbitrios"
      description="Calculo de arbitrios por tienda y generacion de deuda"
      rows={grillaArbitriosMock}
      columns={[
        { key: 'tienda', label: 'Tienda' },
        { key: 'piso', label: 'Piso' },
        { key: 'nombre', label: 'Nombre' },
        { key: 'metraje', label: 'Metraje', align: 'end' },
        { key: 'arbitrio', label: 'Arbitrio', align: 'end' },
        { key: 'marca', label: 'Marca' },
        { key: 'situacion', label: 'Situacion' },
      ]}
      rightButtons={[
        { label: 'Generar Deuda', className: 'btn btn-primary' },
        { label: 'Desmarcar Todo', className: 'btn btn-outline-secondary' },
        { label: 'Marcar Todo', className: 'btn btn-outline-secondary' },
        { label: 'Cargar Datos Mes Anterior', className: 'btn btn-outline-secondary' },
        { label: 'Salir', className: 'btn btn-outline-dark' },
      ]}
    />
  );
}

export function GastosMantenimientoView() {
  return (
    <GridWithActionPanel
      title="Gastos de Mantenimiento"
      description="Distribucion de gastos por monto o por metraje"
      rows={grillaGastosMantenimientoMock}
      columns={[
        { key: 'tienda', label: 'Tienda' },
        { key: 'piso', label: 'Piso' },
        { key: 'nombre', label: 'Nombre' },
        { key: 'metraje', label: 'Metraje', align: 'end' },
        { key: 'monto', label: 'Monto', align: 'end' },
        { key: 'marca', label: 'Marca' },
        { key: 'situacion', label: 'Situacion' },
      ]}
      rightButtons={[
        { label: 'Generar Deuda', className: 'btn btn-primary' },
        { label: 'Desmarcar Todo', className: 'btn btn-outline-secondary' },
        { label: 'Marcar Todo', className: 'btn btn-outline-secondary' },
        { label: 'Cargar Datos Mes Anterior', className: 'btn btn-outline-secondary' },
        { label: 'Salir', className: 'btn btn-outline-dark' },
      ]}
    />
  );
}
