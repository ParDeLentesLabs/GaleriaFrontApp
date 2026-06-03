import { useNavigate } from 'react-router-dom';
import Breadcrumb from '../../components/Breadcrumb';

const RELEASES = [
  // ── Comprobantes Mayores ──────────────────────────────────────────────────
  {
    id: 'comprobantes-may',
    fecha: '31 May 2026',
    titulo: 'Comprobantes — Gastos + Egreso de Caja',
    subtitulo: 'Ajustes funcionales, validaciones de guardado, impresión y estilo visual',
    tags: ['Backend', 'Frontend', 'Base de datos', 'UX'],
    color: '#1e3a5f',
    icon: 'bi-receipt-cutoff',
    items: [
      { cat: 'Backend', icon: 'bi-braces', text: 'Egreso de Caja: nuevo flujo sobre dbo.Movimiento con Op = EC, grabar / buscar / anular por recibo y validación de acceso por empresa' },
      { cat: 'Backend', icon: 'bi-braces', text: 'Egreso de Caja: correlativo automático si no se envía recibo; reutiliza el recibo existente cuando se guarda el mismo registro' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'Egreso de Caja: formulario FoxPro-like con búsqueda F2, modal de padrón, impresión habilitada solo después de guardar y recibo formateado para impresión' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'Egreso de Caja: modal de búsqueda con keys únicas para evitar warnings de React al listar padrón repetido' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'Egreso de Caja: impresión estilo recibo con encabezado, monto en letras, fecha, observación y firmas, similar a la captura compartida' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'Gastos: estilo visual alineado con Egreso de Caja, manteniendo la lógica existente y los colores azul/blanco del módulo' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'Gastos: fix del guardado para enviar Mes en formato numérico de dos dígitos y evitar truncamiento en dbo.Movimiento' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'Gastos: manejo de 404 esperado al buscar recibo y silenciamiento del mensaje de consola en Axios para no ensuciar el flujo normal' },
      { cat: 'Base de datos', icon: 'bi-database-fill', text: 'Validación directa en SQL Server: los registros de gastos quedan en dbo.Movimiento con Op = E; el último guardado se verificó manualmente en la base' },
      { cat: 'UX', icon: 'bi-palette', text: 'Egreso de Caja + Gastos: refuerzo de jerarquía visual con encabezados, cards limpias, inputs con foco azul y botones más consistentes' },
    ],
  },

  // ── HU-4 ───────────────────────────────────────────────────────────────────
  {
    id: 'hu4',
    fecha: '29 May 2026',
    titulo: 'HU-4 — Vinculación Padrón ↔ Locales Comerciales',
    subtitulo: 'FK TiendaId + selector en modales + UX fidelidad FoxPro',
    tags: ['Backend', 'Frontend', 'Base de datos'],
    color: '#0d6efd',
    icon: 'bi-link-45deg',
    items: [
      { cat: 'Base de datos', icon: 'bi-database-fill', text: 'ALTER TABLE dbo.Padron ADD TiendaId INT NULL — FK → dbo.Tienda(TiendaId) ON DELETE SET NULL + índice IX_Padron_TiendaId' },
      { cat: 'Base de datos', icon: 'bi-database-fill', text: 'Script de migración: auto-vincula registros existentes por Codigo = Puesto AND EmpresaId' },
      { cat: 'Backend', icon: 'bi-braces', text: 'Padron.cs, PadronDto.cs, PadronSaveDto.cs, PadronSaveModel.cs → propiedad int? TiendaId añadida' },
      { cat: 'Backend', icon: 'bi-braces', text: 'PadronService.cs → TiendaId en MapToDto y MapToModel' },
      { cat: 'Backend', icon: 'bi-braces', text: 'PadronRepository.cs → TiendaId en SELECT, INSERT, UPDATE, Renovar, Map() y AddUpsertParameters()' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'ModalAgregarTienda — selector "VINCULAR A TIENDA" que carga locales del API y auto-rellena código, piso, metraje, UPE y N°Orden' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'ModalModificarTienda — mismo selector con pre-selección de la tienda ya vinculada' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'VerPadron — buildPadronPayload incluye tiendaId en el payload enviado a la API' },
      { cat: 'UX', icon: 'bi-palette', text: 'Columnas Alquileres/Mantenimiento: fondo rojo #a40404 (PENDIENTE) y blanco (CANCELADO) — fidelidad visual exacta a FoxPro RGB(164,4,4)' },
      { cat: 'UX', icon: 'bi-palette', text: 'Botón COBRANZA: lógica FoxPro — busca primer registro PENDIENTE activo con mismo puesto+DNI antes de navegar; alerta si no existe' },
    ],
  },

  // ── HU-3B ──────────────────────────────────────────────────────────────────
  {
    id: 'hu3b',
    fecha: '28–29 May 2026',
    titulo: 'HU-3B — Tiendas Propietarios + Módulo Locales Comerciales',
    subtitulo: 'Multi-propietario por local + renombramiento del módulo',
    tags: ['Backend', 'Frontend', 'Base de datos'],
    color: '#198754',
    icon: 'bi-people-fill',
    items: [
      { cat: 'Base de datos', icon: 'bi-database-fill', text: 'CREATE TABLE dbo.TiendaPropietarios (TiendaPropietarioId, TiendaId FK, Ruc, Dni, RepresentanteLegal, Telefono, Celular, Direccion, Orden, FechaCreacion)' },
      { cat: 'Base de datos', icon: 'bi-database-fill', text: 'Migración de 1 propietario existente desde T-TEST-01 a la nueva tabla normalizada' },
      { cat: 'Base de datos', icon: 'bi-database-fill', text: 'ModuloId 1013 renombrado de "Agregar Tiendas" → "Tiendas"' },
      { cat: 'Backend', icon: 'bi-braces', text: 'LocalComercialPropietario.cs — entidad de dominio de propietarios' },
      { cat: 'Backend', icon: 'bi-braces', text: 'LocalComercialPropietarioDto.cs, LocalComercialPropietarioSaveDto.cs — DTOs' },
      { cat: 'Backend', icon: 'bi-braces', text: 'LocalComercialRepository.cs — CRUD completo de propietarios (Listar, Agregar, Actualizar, Eliminar) con ADO.NET' },
      { cat: 'Backend', icon: 'bi-braces', text: 'LocalComercialService.cs + ILocalComercialService — métodos GetPropietarios, AddPropietario, UpdatePropietario, DeletePropietario' },
      { cat: 'Backend', icon: 'bi-braces', text: 'LocalesComercialesController — 4 endpoints: GET/POST /locales-comerciales/{id}/propietarios, PUT/DELETE /{id}/propietarios/{propId}' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'endpoints.js — 4 endpoints CRUD de propietarios en LOCALES_COMERCIALES_ENDPOINTS' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'localesService.js — getPropietarios, addPropietario, updatePropietario, deletePropietario' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'useTiendas.js — estado y handlers de propietarios integrados en el hook de tiendas' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'ModalCreateEditTienda — sección "Propietarios / Dueños" en modo edición: tabla inline con formulario de alta, edición y eliminación por fila' },
    ],
  },

  // ── Módulo Cobranzas ───────────────────────────────────────────────────────
  {
    id: 'cobranzas',
    fecha: 'May 2026',
    titulo: 'Módulo Cobranzas — Motor de cobros de alquiler y mantenimiento',
    subtitulo: 'Registro de pagos, historial, anulación, control y estado de cuenta',
    tags: ['Backend', 'Frontend'],
    color: '#6f42c1',
    icon: 'bi-cash-coin',
    items: [
      { cat: 'Backend', icon: 'bi-braces', text: 'CobranzaService.cs — RegistrarPagoAsync: valida grupo (ALQUILER/MANTENIMIENTO), monto > 0 y empresa; genera número de recibo' },
      { cat: 'Backend', icon: 'bi-braces', text: 'CobranzaService.cs — ListarMovimientosAsync, ObtenerPorReciboAsync para reimpresión de recibos' },
      { cat: 'Backend', icon: 'bi-braces', text: 'CobranzaService.cs — ObtenerDnisTiendaAsync: combina DNI del Padron + DNIs históricos de cobros previos' },
      { cat: 'Backend', icon: 'bi-braces', text: 'CobranzaService.cs — ObtenerEstadoCuentaAsync: combina cargos CtaCte + cobros (Movimiento) en una sola línea por período' },
      { cat: 'Backend', icon: 'bi-braces', text: 'CobranzasController — 5 endpoints: POST /cobranzas, GET movimientos, GET recibo/{recibo}, GET dnis-tienda, GET estado-cuenta' },
      { cat: 'Backend', icon: 'bi-braces', text: 'CobranzaRepository.cs — queries ADO.NET directas contra dbo.CtaCte y dbo.Movimiento' },
      { cat: 'Backend', icon: 'bi-braces', text: 'DeudaService.cs + DeudasController — POST /deudas/alquiler: genera N líneas de deuda con rango de fechas' },
      { cat: 'Backend', icon: 'bi-braces', text: 'SituacionActualController — 4 endpoints: GET por empresa, por tienda, por padron, por reg' },
      { cat: 'Backend', icon: 'bi-braces', text: 'DTOs: CobranzaResultDto, RegistrarCobranzaDto, MovimientoDto, EstadoCuentaLineaDto, DniTiendaDto, GenerarDeudasDto, HistorialCobranzaItemDto, AnulacionResultDto, SobreDto' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'CobranzaPage — puerta de entrada desde VerPadron → navega con state {tiendaData: pendiente}; redirige si no tiene contexto' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'CobranzasPage — vista central con CobranzasSearch, CobranzasPagos, CobranzasRatios + NUEVO / GRABAR-IMPRIMIR' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'useCobranzas.js — gestión completa de estado: búsqueda, pagos, ratios, saldos, consolidado, grabando' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: '8 modales: ModalCobranzasDetalle, Deudas, Sobre, Ratios, Saldos, Consolidado, SeleccionTienda, SeleccionDNI' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'AnulacionRecibos — búsqueda por recibo/tienda/piso/grupo; confirmación con detalle completo del movimiento antes de anular' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'ControlCobranza — formulario de búsqueda con filtros (tienda, piso, grupo, fechas) + tabla de historial de cobros' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'DeudaAlquiler — generación de líneas de deuda con N meses, Desde/Hasta calculados automáticamente' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'cobranzasService.js — getMovimientos, getHistorial, getMovimientoByRecibo, registrarPago, getEstadoCuenta, getDnisTienda, anularRecibo' },
    ],
  },

  // ── Módulo Padrón de Tiendas ───────────────────────────────────────────────
  {
    id: 'padron',
    fecha: 'May 2026',
    titulo: 'Módulo Padrón de Tiendas — CRUD + Renovación + Memorándum',
    subtitulo: 'Gestión completa del padrón con integración a cobranzas',
    tags: ['Backend', 'Frontend'],
    color: '#0dcaf0',
    icon: 'bi-shop',
    items: [
      { cat: 'Backend', icon: 'bi-braces', text: 'PadronController — 5 endpoints: GET listar, POST crear, PUT actualizar, DELETE eliminar, POST {id}/renovar' },
      { cat: 'Backend', icon: 'bi-braces', text: 'PadronRepository.cs — ListarPorEmpresaAsync, CrearAsync, ActualizarAsync, EliminarAsync, RenovarAsync (INSERT nuevo reg copiando datos)' },
      { cat: 'Backend', icon: 'bi-braces', text: 'PadronService.cs — validación de acceso + mapeo bidireccional Dto↔Model↔Entity' },
      { cat: 'Backend', icon: 'bi-braces', text: 'MemorandumController — GET /memorandum/next-number + POST /memorandum/preview (calcula siguiente correlativo, devuelve preview completo)' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'PadronTiendas — lista paginada con toolbar, filtros por tienda/piso/situación, tabla con columnas ordenables y paginación' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'VerPadron — detalle de un inquilino: VerPadronFilters, VerPadronTable, VerPadronActions, VerPadronPaginacion' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'ModalAgregarTienda + ModalModificarTienda — formularios completos con todos los campos del padrón' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'GeneracionDeudasModal — genera líneas de deuda de alquiler directamente desde VerPadron (N meses, Desde/Hasta)' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'ConfirmRenovationModal — confirmación previa antes de ejecutar renovación de contrato' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'ModalCtaCte — modal de cuenta corriente de la tienda con selector de concepto (Alquiler/Mantenimiento/Ambos)' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'ModalMemo — configuración de memorándum: fecha, correlativo, R3 desde/hasta, agrupar saldos, incluir estado de cuenta, nota libre' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'ModalImpresionPadron — impresión del padrón con filtros de estado' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'usePadron.js + usePadronTiendas.js — hooks con toda la lógica de negocio separada del componente' },
    ],
  },

  // ── Módulo Pisos ───────────────────────────────────────────────────────────
  {
    id: 'pisos',
    fecha: 'May 2026',
    titulo: 'Módulo Pisos de Edificio — CRUD completo',
    subtitulo: 'Gestión de pisos con creación por rangos y búsqueda',
    tags: ['Backend', 'Frontend'],
    color: '#20c997',
    icon: 'bi-building',
    items: [
      { cat: 'Backend', icon: 'bi-braces', text: 'PisosEdificioController — 7 endpoints: GET empresa, GET galería, GET {id}, POST, PUT, DELETE, POST batch (creación masiva por rango)' },
      { cat: 'Backend', icon: 'bi-braces', text: 'PisoRepository.cs — queries ADO.NET con parámetro empresaId para aislamiento de datos por galería' },
      { cat: 'Backend', icon: 'bi-braces', text: 'PisoService.cs — CrearBatchAsync: valida que pisoDesde ≤ pisoHasta, crea N pisos en un solo bloque' },
      { cat: 'Backend', icon: 'bi-braces', text: 'DTOs: PisoDto, PisoCreateRequestDto, PisoUpdateRequestDto, PisoBatchCreateRequestDto' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'Pisos.jsx — página con validación de galería seleccionada, alertas de error y mensajes de éxito' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'PisosActionPanel — botones Nuevo, Editar, Eliminar con estado deshabilitado según selección' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'PanelRangoPisos — creación masiva de pisos por rango (número desde → hasta)' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'PisosTable — tabla con selección de fila, columnas: nombre, descripción, orden, activo' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'ModalAddPiso, ModalDeletePiso, ModalViewPiso — modales de alta, confirmación de baja y vista detalle' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'usePisos.js — hook centralizado con estado loading, error, successMessage, pisos, selectedPiso' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'pisosEdificioService.js — getPisos, getPisoById, createPiso, updatePiso, deletePiso, createBatch' },
    ],
  },

  // ── Panel de Accesos (HU-2 Frontend) ──────────────────────────────────────
  {
    id: 'accesos-panel',
    fecha: 'Apr–May 2026',
    titulo: 'Panel de Accesos y Seguridad — Administración de roles, usuarios y auditoría',
    subtitulo: 'Frontend completo del módulo de seguridad (HU-2 backend)',
    tags: ['Backend', 'Frontend'],
    color: '#dc3545',
    icon: 'bi-key-fill',
    items: [
      { cat: 'Backend', icon: 'bi-braces', text: 'AccesosController — GET roles, GET módulos catálogo, GET/PUT módulos-por-rol (reemplazar asignaciones)' },
      { cat: 'Backend', icon: 'bi-braces', text: 'AccesosController — GET/POST usuarios, POST/DELETE usuario-rol, PUT estado-usuario' },
      { cat: 'Backend', icon: 'bi-braces', text: 'AuthController — GET /auth/empresas (lista las galerías del usuario autenticado)' },
      { cat: 'Backend', icon: 'bi-braces', text: 'AccesosService.cs — lógica de negocio con pattern ApiResponse<T> para respuestas estandarizadas' },
      { cat: 'Backend', icon: 'bi-braces', text: 'DTOs: RolAccesoDto, ModuloAccesoDto, UsuarioDto, CrearUsuarioAccesoRequestDto, ActualizarModulosRolRequestDto, ActualizarEstadoUsuarioRequestDto' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'Accesos.jsx — página principal con 3 pestañas: Roles, Usuarios, Auditoría' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'AccesosMetrics — tarjetas de métricas: total usuarios, activos, superadmins' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'RolesTab — tabla de roles con botón "Módulos" por fila para gestionar permisos de acceso' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'UsuariosTab — tabla de usuarios con columnas: email, rol, estado, superadmin; acciones de activar/desactivar y asignar rol' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'AuditoriaTab — log de eventos de seguridad paginado (login, logout, cambio contraseña, acceso denegado)' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'ModalCreateUsuario — formulario de alta de usuario con email, password, rol inicial y empresa' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'ModalModulosRol — checklist de módulos disponibles para asignar/quitar al rol seleccionado' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'ModalGalerias — lista de galerías disponibles para el usuario (proviene de /auth/empresas)' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'useAccesos.js — hook con carga de roles, usuarios, auditoría y manejo de modales' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'accesosService.js — getRoles, getModulosCatalogo, getModulosByRol, updateModulosPorRol, getUsuarios, crearUsuario, asignarRol, revocarRol, actualizarEstado' },
    ],
  },

  // ── Módulo Inquilinos / Clientes ───────────────────────────────────────────
  {
    id: 'inquilinos',
    fecha: 'May 2026',
    titulo: 'Módulo Inquilinos y Clientes — Gestión de arrendatarios',
    subtitulo: 'CRUD de inquilinos vinculados a la galería',
    tags: ['Backend', 'Frontend'],
    color: '#fd7e14',
    icon: 'bi-person-badge-fill',
    items: [
      { cat: 'Backend', icon: 'bi-braces', text: 'InquilinosController — 5 endpoints: GET listar, GET {id}, POST crear, PUT actualizar, DELETE eliminar' },
      { cat: 'Backend', icon: 'bi-braces', text: 'InquilinoRepository.cs — queries ADO.NET con aislamiento por empresaId; columnas: Nombre, Apellido, Dni, Ruc, Telefono, Email, Activo' },
      { cat: 'Backend', icon: 'bi-braces', text: 'InquilinoService.cs — validación de unicidad DNI/RUC por empresa antes de crear/actualizar' },
      { cat: 'Backend', icon: 'bi-braces', text: 'DTOs: InquilinoDto, InquilinoSaveDto' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'InquilinosPage.jsx — lista con InquilinosToolbar (búsqueda + "Nuevo"), InquilinosTable, InquilinosPagination' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'ModalInquilinoForm — formulario de alta/edición con validación de campos requeridos' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'ModalEliminarInquilino — confirmación de baja lógica (Activo = false)' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'useInquilinos.js — hook con estado, paginación, filtros y handlers CRUD' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'inquilinosService.js — getInquilinos, getInquilinoById, createInquilino, updateInquilino, deleteInquilino' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'Clientes/index.jsx (Mantenimiento) — módulo alternativo con ClientesTable, ClientesToolbar, paginación, ModalClienteForm, ModalEliminarCliente' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'Asignaciones — página de asignación de inquilino a tienda (en desarrollo)' },
    ],
  },

  // ── Locales Comerciales (pre-HU3B) ────────────────────────────────────────
  {
    id: 'tiendas-base',
    fecha: 'Apr–May 2026',
    titulo: 'Módulo Locales Comerciales — CRUD base de tiendas',
    subtitulo: 'Gestión de locales comerciales por piso y empresa',
    tags: ['Backend', 'Frontend'],
    color: '#0d6efd',
    icon: 'bi-shop-window',
    items: [
      { cat: 'Backend', icon: 'bi-braces', text: 'TiendasController — GET listar, GET {id}, POST crear, PUT actualizar, DELETE eliminar' },
      { cat: 'Backend', icon: 'bi-braces', text: 'LocalComercial.cs — entidad: TiendaId, Codigo, Nombre, PisoId, Metraje, Upe, NOrden, Activo, EmpresaId' },
      { cat: 'Backend', icon: 'bi-braces', text: 'LocalComercialRepository.cs — queries ADO.NET; ListarPorEmpresaAsync con JOIN a Piso para devolver nombre del piso' },
      { cat: 'Backend', icon: 'bi-braces', text: 'LocalComercialSaveDto, LocalComercialDto — DTOs con validación de campos requeridos' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'Tiendas.jsx — lista con TiendasTable (columnas: código, nombre, piso, metraje, UPE, N°Orden, activo)' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'ModalCreateEditTienda — formulario con selector de piso (carga pisos del API), validación inline' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'ModalDeleteTienda — confirmación de eliminación con nombre del local' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'useTiendas.js — hook con carga lazy de tiendas y pisos en paralelo' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'localesService.js — getLocales, getLocalById, createLocal, updateLocal, deleteLocal' },
    ],
  },

  // ── HU-3A ──────────────────────────────────────────────────────────────────
  {
    id: 'hu3a',
    fecha: '24 Apr – 05 May 2026',
    titulo: 'HU-3A — Usuarios, Roles y Módulos QA + Correlativo Memorándum',
    subtitulo: 'Seed de datos y configuración de permisos para entorno QA',
    tags: ['Base de datos'],
    color: '#fd7e14',
    icon: 'bi-shield-lock-fill',
    items: [
      { cat: 'Base de datos', icon: 'bi-database-fill', text: '24 Apr — Correlativo de memorándums: secuencia automática por año y empresa (formato AAAA-NNNNN)' },
      { cat: 'Base de datos', icon: 'bi-database-fill', text: '04 May — Seed QA: inquilino de prueba, datos de tienda de prueba con contrato base' },
      { cat: 'Base de datos', icon: 'bi-database-fill', text: '04 May — Permisos RolModulos QA: asignación mínima de módulos para pruebas funcionales' },
      { cat: 'Base de datos', icon: 'bi-database-fill', text: '05 May — Administradores: FachoQueCota y Ollaraya — cuentas de admin creadas con acceso completo' },
      { cat: 'Base de datos', icon: 'bi-database-fill', text: '05 May — Fix íconos SuperAdmin en el sidebar (columna IconoCss en dbo.Modulo)' },
      { cat: 'Base de datos', icon: 'bi-database-fill', text: '05 May — RolModulos admin completo — acceso a todos los módulos del sistema para rol admin' },
      { cat: 'Base de datos', icon: 'bi-database-fill', text: '05 May — Usuarios Google seed — cuentas vinculadas a identidad Google Auth (sin contraseña local)' },
      { cat: 'Base de datos', icon: 'bi-database-fill', text: '05 May — SuperAdmin ParDelEntes — cuenta SuperAdmin adicional configurada' },
    ],
  },

  // ── HU-2 ───────────────────────────────────────────────────────────────────
  {
    id: 'hu2',
    fecha: '25 Mar 2026',
    titulo: 'HU-2 — Seguridad y Control de Accesos',
    subtitulo: 'JWT, auditoría, SuperAdmin, reglas de protección y tests TDD',
    tags: ['Backend', 'Base de datos', 'Tests'],
    color: '#842029',
    icon: 'bi-shield-fill-check',
    items: [
      { cat: 'Base de datos', icon: 'bi-database-fill', text: 'Fase A: Constraints FK de integridad referencial en tablas principales (Usuario, Empresa, Rol, Modulo, RolModulo)' },
      { cat: 'Base de datos', icon: 'bi-database-fill', text: 'Fase B: Columnas is_superadmin y is_protected en dbo.Usuario + reglas de protección de cuentas críticas' },
      { cat: 'Base de datos', icon: 'bi-database-fill', text: 'Fase B: Asignación del primer SuperAdmin — script idempotente (no duplica si ya existe)' },
      { cat: 'Base de datos', icon: 'bi-database-fill', text: 'Fase C: Columnas de flags por rol + seed de roles y permisos base del sistema' },
      { cat: 'Base de datos', icon: 'bi-database-fill', text: 'dbo.AuditoriaSeguridad — tabla de log de eventos (login OK, login fallido, logout, cambio contraseña, acceso denegado)' },
      { cat: 'Backend', icon: 'bi-braces', text: 'JWT Bearer Authentication — política "AccessToken"; claims: NameIdentifier (usuarioId) + empresa_id (galeriaId)' },
      { cat: 'Backend', icon: 'bi-braces', text: 'JwtTokenGenerator — genera access token firmado con clave secreta; expiración configurable' },
      { cat: 'Backend', icon: 'bi-braces', text: 'PasswordHasher — BCrypt con cost factor 12; resistente a ataques de fuerza bruta' },
      { cat: 'Backend', icon: 'bi-braces', text: 'AuthController — POST /auth/login (por empresa), GET /auth/empresas (galerías del usuario)' },
      { cat: 'Backend', icon: 'bi-braces', text: 'Clean Architecture respetada: Domain → Application → Infrastructure → API, sin referencias cruzadas prohibidas' },
      { cat: 'Tests', icon: 'bi-check2-square', text: 'JwtTokenGeneratorTests — verifica claims, expiración y firma del token' },
      { cat: 'Tests', icon: 'bi-check2-square', text: 'PasswordHasherTests — verifica hash correcto, hash incorrecto y salt único por ejecución' },
      { cat: 'Tests', icon: 'bi-check2-square', text: 'AccesosServiceTests — login exitoso, usuario inexistente, contraseña incorrecta, empresa no autorizada' },
      { cat: 'Tests', icon: 'bi-check2-square', text: 'AccesosEndpointIntegrationTests — tests de integración contra WebApplicationFactory con DB real' },
    ],
  },

  // ── Foundation ─────────────────────────────────────────────────────────────
  {
    id: 'foundation',
    fecha: 'Mar 2026',
    titulo: 'Foundation — Arquitectura base del proyecto',
    subtitulo: 'Setup inicial: backend .NET 10, frontend React 19, infraestructura',
    tags: ['Backend', 'Frontend', 'Infra'],
    color: '#6c757d',
    icon: 'bi-layers-fill',
    items: [
      { cat: 'Backend', icon: 'bi-braces', text: 'Clean Architecture con 4 capas: GaleriaApi.Domain, Application, Infrastructure, Api' },
      { cat: 'Backend', icon: 'bi-braces', text: 'ASP.NET Core .NET 10 — sin ORM; todas las queries usan ADO.NET con SqlCommand parametrizado' },
      { cat: 'Backend', icon: 'bi-braces', text: 'SQL Server 2022 en VPS (38.250.161.89,1433); base de datos: GaleriaDev' },
      { cat: 'Backend', icon: 'bi-braces', text: 'Patrón Repository + Service para cada entidad; inyección de dependencias en DependencyInjection.cs' },
      { cat: 'Backend', icon: 'bi-braces', text: 'IEmpresaRepository — aislamiento multi-tenancy: cada query filtra por empresaId del JWT' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'React 19 + Vite 7 + Bootstrap 5.3 + Bootstrap Icons — SPA con routing client-side' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'React Router v6 — RouteGuards: RequireToken (verifica JWT) + RequireSelectedGaleria (verifica galería activa)' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'AuthContext — estado global de autenticación: token, usuarioId, email, logout' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'AppContext — estado global de galería seleccionada: selectedGaleria, galeriaNombre' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'DashboardLayout — navbar con selector de galería, avatar, dropdown usuario + sidebar de navegación dinámica' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'Sidebar — menús generados dinámicamente desde navigationConfig.json con control de acceso por rol' },
      { cat: 'Frontend', icon: 'bi-layout-text-window', text: 'axios.config.js — interceptor que inyecta Authorization: Bearer <token> en todas las peticiones' },
      { cat: 'Infra', icon: 'bi-server', text: 'Dockerfile backend: build multi-stage con .NET 10 SDK → runtime; expone puerto 8080' },
      { cat: 'Infra', icon: 'bi-server', text: 'Dockerfile frontend: build Vite → nginx:alpine; nginx.conf con SPA fallback (try_files → index.html)' },
    ],
  },
];

const TAG_COLORS = {
  'Backend':      { bg: '#e7f0ff', color: '#0d6efd' },
  'Frontend':     { bg: '#fff3cd', color: '#856404' },
  'Base de datos':{ bg: '#d1e7dd', color: '#0f5132' },
  'UX':           { bg: '#f8d7da', color: '#842029' },
  'Tests':        { bg: '#f3e8ff', color: '#6f42c1' },
  'Infra':        { bg: '#e2e3e5', color: '#495057' },
};

const CAT_COLORS = {
  'Backend':      '#0d6efd',
  'Frontend':     '#fd7e14',
  'Base de datos':'#198754',
  'UX':           '#dc3545',
  'Tests':        '#6f42c1',
  'Infra':        '#6c757d',
};

function Changelog() {
  const navigate = useNavigate();

  const breadcrumbItems = [
    { label: 'Inicio', path: '/inicio' },
    { label: 'Historial de cambios', path: '/changelog' },
  ];

  return (
    <div className="container-fluid" style={{ maxWidth: '900px', margin: '0 auto', paddingBottom: '3rem' }}>
      <Breadcrumb items={breadcrumbItems} />

      {/* Header */}
      <div className="mb-4 p-4 rounded-3 text-white" style={{ background: 'linear-gradient(135deg, #1e3a5f 0%, #0d6efd 100%)' }}>
        <div className="d-flex align-items-center gap-3">
          <i className="bi bi-clock-history" style={{ fontSize: '2.5rem', opacity: 0.9 }}></i>
          <div>
            <h2 className="fw-bold mb-1" style={{ fontSize: '1.4rem', letterSpacing: '0.02em' }}>
              Historial de Implementaciones
            </h2>
            <p className="mb-0 opacity-75" style={{ fontSize: '0.88rem' }}>
              Galería API — Registro de cambios Mar–May 2026
            </p>
          </div>
          <div className="ms-auto text-end d-none d-md-block">
            <div style={{ fontSize: '0.75rem', opacity: 0.8 }}>Última actualización</div>
            <div className="fw-bold" style={{ fontSize: '0.95rem' }}>31 May 2026</div>
          </div>
        </div>
      </div>

      {/* Timeline */}
      <div style={{ position: 'relative' }}>
        {/* Línea vertical */}
        <div style={{
          position: 'absolute', left: '22px', top: '28px', bottom: '28px',
          width: '2px', background: '#dee2e6', zIndex: 0,
        }} />

        {RELEASES.map((release) => (
          <div key={release.id} style={{ position: 'relative', marginBottom: '2rem', paddingLeft: '60px' }}>
            {/* Círculo en timeline */}
            <div style={{
              position: 'absolute', left: '0', top: '20px',
              width: '46px', height: '46px', borderRadius: '50%',
              backgroundColor: release.color, color: '#fff',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: `0 0 0 4px #fff, 0 0 0 6px ${release.color}33`,
              zIndex: 1,
            }}>
              <i className={`bi ${release.icon}`} style={{ fontSize: '1.1rem' }} />
            </div>

            {/* Card */}
            <div className="card border-0 shadow-sm" style={{ borderLeft: `4px solid ${release.color} !important` }}>
              <div className="card-header d-flex align-items-start justify-content-between flex-wrap gap-2 py-3"
                style={{ background: `${release.color}0d`, borderBottom: `1px solid ${release.color}22` }}>
                <div>
                  <div className="d-flex align-items-center gap-2 flex-wrap mb-1">
                    <span className="fw-bold" style={{ fontSize: '1rem', color: release.color }}>
                      {release.titulo}
                    </span>
                    {release.tags.map((t) => (
                      <span key={t} className="badge rounded-pill" style={{
                        fontSize: '0.7rem', fontWeight: 600,
                        backgroundColor: TAG_COLORS[t]?.bg, color: TAG_COLORS[t]?.color,
                        border: `1px solid ${TAG_COLORS[t]?.color}44`,
                      }}>
                        {t}
                      </span>
                    ))}
                  </div>
                  <div className="text-muted" style={{ fontSize: '0.82rem' }}>{release.subtitulo}</div>
                </div>
                <span className="badge text-white rounded-pill px-3 py-2"
                  style={{ backgroundColor: release.color, fontSize: '0.75rem', whiteSpace: 'nowrap' }}>
                  <i className="bi bi-calendar3 me-1" />
                  {release.fecha}
                </span>
              </div>

              <div className="card-body p-0">
                {release.items.map((item, idx) => (
                  <div
                    key={idx}
                    className="d-flex align-items-start gap-3 px-3 py-2"
                    style={{
                      borderBottom: idx < release.items.length - 1 ? '1px solid #f0f0f0' : 'none',
                      fontSize: '0.83rem',
                    }}
                  >
                    <span className="mt-1 flex-shrink-0" style={{
                      width: '20px', height: '20px', borderRadius: '50%', display: 'flex',
                      alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem',
                      backgroundColor: `${CAT_COLORS[item.cat]}18`, color: CAT_COLORS[item.cat],
                    }}>
                      <i className={`bi ${item.icon}`} />
                    </span>
                    <div className="flex-grow-1">
                      <span className="badge me-2 rounded-1" style={{
                        fontSize: '0.65rem', fontWeight: 700,
                        backgroundColor: `${CAT_COLORS[item.cat]}18`,
                        color: CAT_COLORS[item.cat],
                        border: `1px solid ${CAT_COLORS[item.cat]}33`,
                      }}>
                        {item.cat}
                      </span>
                      <span className="text-secondary">{item.text}</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="card-footer py-2 px-3 d-flex justify-content-between align-items-center"
                style={{ background: '#fafafa', fontSize: '0.75rem', color: '#9ca3af' }}>
                <span><i className="bi bi-check-circle-fill me-1 text-success" />{release.items.length} cambios en este release</span>
                <span style={{ fontFamily: 'monospace' }}>{release.id.toUpperCase()}</span>
              </div>
            </div>
          </div>
        ))}

        {/* Punto de inicio en el timeline */}
        <div style={{
          position: 'absolute', left: '10px', bottom: '0',
          width: '24px', height: '24px', borderRadius: '50%',
          backgroundColor: '#dee2e6', border: '3px solid #fff',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 1,
        }}>
          <i className="bi bi-circle-fill" style={{ fontSize: '6px', color: '#adb5bd' }} />
        </div>
      </div>

      {/* Footer */}
      <div className="text-center mt-4 text-muted" style={{ fontSize: '0.78rem' }}>
        <i className="bi bi-code-slash me-1" />
        Galería API · Backend ASP.NET Core .NET 10 · Frontend React 19 + Vite 7
      </div>
    </div>
  );
}

export default Changelog;
