import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import SeleccionGaleria from './pages/SeleccionGaleria';
import Home from './pages/Home';
import Mantenimiento from './pages/Mantenimiento';
import PadronTiendas from './pages/Mantenimiento/PadronTiendas';
import VerPadron from './pages/Mantenimiento/PadronTiendas/VerPadron/VerPadron';
import Pisos from './pages/Mantenimiento/Pisos/Pisos';
import Accesos from './pages/Accesos';
import Comprobantes from './pages/Comprobantes';
import SubmoduloComprobante from './pages/Comprobantes/SubmoduloComprobante';
import Reportes from './pages/Reportes';
import SubmoduloReporte from './pages/Reportes/SubmoduloReporte';
import Impuestos from './pages/Impuestos';
import SubmoduloImpuesto from './pages/Impuestos/SubmoduloImpuesto';
import ConstantesPage from './pages/Mantenimiento/Constantes/ConstantesPage';
import ConfiguracionGaleriaPage from './pages/Mantenimiento/ConfiguracionGaleria/ConfiguracionGaleriaPage';
import SeriesPage from './pages/Mantenimiento/Series/SeriesPage';
import Formato from './pages/Formato';
import SubmoduloFormato from './pages/Formato/SubmoduloFormato';
import NotFound from './pages/NotFound';
import DashboardLayout from './layouts/DashboardLayout';
import PlanCuentas from './pages/Mantenimiento/PlanCuentas/PlanCuentas';
import EliminarRecibos from './pages/Mantenimiento/EliminarRecibos/EliminarRecibos';
import LecturaLuz from './pages/Mantenimiento/LecturaLuz/LecturaLuz';
import Tiendas from './pages/Mantenimiento/Tiendas/Tiendas';
import TipoCambioPage from './pages/Mantenimiento/TipoCambio/TipoCambioPage';
import MantenimientoClientes from './pages/Mantenimiento/Clientes';
import ClientesIndex from './pages/Clientes';
import Inquilinos from './pages/Clientes/Inquilinos';
import Contratos from './pages/Clientes/Asignaciones';
import Historial from './pages/Historial';
import Cobranza2Page from './pages/Mantenimiento/PadronTiendas/VerPadron/Cobranza2/Cobranza2Page';
import ReporteEgresoCajaView from './pages/Reportes/EgresoCaja';
import Changelog from './pages/Changelog/Changelog';
import Tutoriales from './pages/Tutoriales/Tutoriales';
import SaludSistemaPage from './pages/Mantenimiento/SaludSistema/SaludSistemaPage';
import PlantillaContratoPage from './pages/Mantenimiento/PlantillaContrato/PlantillaContratoPage';
import { RequireModulo, RequireSelectedGaleria, RequireToken } from './components/RouteGuards';

function App() {
  return (
    <Router>
      <Routes>
        {/* Ruta inicial - Login */}
        <Route path="/" element={<Login />} />
        
        {/* Seleccionar galería */}
        <Route element={<RequireToken />}>
          <Route path="/seleccion-galeria" element={<SeleccionGaleria />} />
        </Route>

        {/* Layout con sidebar para TODOS los módulos incluyendo Home */}
        <Route element={<RequireSelectedGaleria />}>
          <Route element={<DashboardLayout />}>
            {/* Abiertas a toda sesión: el tablero, lo nuevo y la ayuda. */}
            <Route path="/inicio" element={<Home />} />
            <Route path="/changelog" element={<Changelog />} />
            <Route path="/tutoriales" element={<Tutoriales />} />

            {/* Cada pantalla se abre con alguno de los módulos que la API le pide a sus datos (S-18 del 369): antes cargaba
                vacía y cada llamada respondía 403. Los despachadores de Comprobantes, Reportes, Impuestos y Formato comprueban
                además el módulo de cada submódulo. El SuperAdmin entra a todo. */}
            <Route element={<RequireModulo ids={[5]} modulo="Mantenimiento" />}>
              <Route path="/mantenimiento" element={<Mantenimiento />} />
            </Route>
            <Route element={<RequireModulo ids={[13]} modulo="el Padrón de Tiendas" />}>
              <Route path="/mantenimiento/padron-tiendas" element={<PadronTiendas />} />
              <Route path="/mantenimiento/padron-tiendas/ver-padron" element={<VerPadron />} />
            </Route>
            <Route element={<RequireModulo ids={[13, 30]} modulo="Cobranzas" />}>
              <Route path="/mantenimiento/padron-tiendas/ver-padron/cobranza" element={<Cobranza2Page />} />
            </Route>
            <Route element={<RequireModulo ids={[20]} modulo="Pisos" />}>
              <Route path="/mantenimiento/pisos" element={<Pisos />} />
            </Route>
            <Route element={<RequireModulo soloAdministracion modulo="Usuarios y accesos" />}>
              <Route path="/accesos" element={<Accesos />} />
            </Route>

            <Route element={<RequireModulo ids={[24]} modulo="Comprobantes" />}>
              <Route path="/comprobantes" element={<Comprobantes />} />
            </Route>
            <Route element={<RequireModulo ids={[31, 38]} modulo="el reporte de Egreso de Caja" />}>
              <Route path="/comprobantes/egreso-caja/reporte" element={<ReporteEgresoCajaView />} />
            </Route>
            <Route path="/comprobantes/:submoduloId" element={<SubmoduloComprobante />} />
            <Route element={<RequireModulo ids={[38]} modulo="Reportes" />}>
              <Route path="/reportes" element={<Reportes />} />
            </Route>
            <Route path="/reportes/:submoduloId" element={<SubmoduloReporte />} />
            <Route element={<RequireModulo ids={[42]} modulo="Impuestos" />}>
              <Route path="/impuestos" element={<Impuestos />} />
            </Route>
            <Route path="/impuestos/:submoduloId" element={<SubmoduloImpuesto />} />
            <Route element={<RequireModulo ids={[45]} modulo="Formato" />}>
              <Route path="/formato" element={<Formato />} />
            </Route>
            <Route path="/formato/:submoduloId" element={<SubmoduloFormato />} />

            <Route element={<RequireModulo ids={[14]} modulo="el Plan de Cuentas" />}>
              <Route path="/mantenimiento/plan-cuentas" element={<PlanCuentas />} />
            </Route>
            <Route element={<RequireModulo ids={[17]} modulo="la Eliminación de Recibos Generados" />}>
              <Route path="/mantenimiento/eliminar-recibos" element={<EliminarRecibos />} />
            </Route>
            <Route element={<RequireModulo ids={[18]} modulo="la Lectura de Luz" />}>
              <Route path="/mantenimiento/lectura-luz" element={<LecturaLuz />} />
            </Route>
            {/* Deuda de Arbitrios (28) abre la ficha de la tienda desde su «editar». */}
            <Route element={<RequireModulo ids={[5013, 28]} modulo="Tiendas" />}>
              <Route path="/mantenimiento/tiendas" element={<Tiendas />} />
            </Route>
            <Route element={<RequireModulo ids={[19]} modulo="el Tipo de Cambio" />}>
              <Route path="/mantenimiento/tipo-cambio" element={<TipoCambioPage />} />
            </Route>
            <Route element={<RequireModulo ids={[16]} modulo="las Constantes del sistema" />}>
              <Route path="/mantenimiento/constantes" element={<ConstantesPage />} />
              <Route path="/mantenimiento/configuracion-galeria" element={<ConfiguracionGaleriaPage />} />
            </Route>
            <Route element={<RequireModulo ids={[21]} modulo="las Series" />}>
              <Route path="/mantenimiento/series" element={<SeriesPage />} />
            </Route>
            <Route element={<RequireModulo ids={[1014]} modulo="Clientes" />}>
              <Route path="/mantenimiento/clientes" element={<MantenimientoClientes />} />
            </Route>
            <Route element={<RequireModulo ids={[11]} modulo="el Estado del Sistema" />}>
              <Route path="/mantenimiento/salud-sistema" element={<SaludSistemaPage />} />
            </Route>
            <Route element={<RequireModulo soloAdministracion modulo="la Plantilla del contrato" />}>
              <Route path="/mantenimiento/plantilla-contrato" element={<PlantillaContratoPage />} />
            </Route>

            <Route element={<RequireModulo ids={[1015]} modulo="Clientes" />}>
              <Route path="/clientes" element={<ClientesIndex />} />
            </Route>
            <Route element={<RequireModulo ids={[1016]} modulo="Inquilinos" />}>
              <Route path="/clientes/inquilinos" element={<Inquilinos />} />
            </Route>
            <Route element={<RequireModulo ids={[5014]} modulo="Contratos" />}>
              <Route path="/clientes/asignaciones" element={<Contratos />} />
              <Route path="/contratos" element={<Contratos />} />
            </Route>
            <Route element={<RequireModulo ids={[5013]} modulo="Tiendas" />}>
              <Route path="/tiendas" element={<Tiendas />} />
            </Route>
            <Route element={<RequireModulo ids={[5016]} modulo="el Historial" />}>
              <Route path="/historial" element={<Historial />} />
            </Route>
          </Route>
        </Route>

        {/* Redirección temporal para enlaces anteriores */}
        <Route path="/dashboard/*" element={<Navigate to="/inicio" replace />} />

        {/* Redirección de rutas legadas del backend (MVC) */}
        <Route path="/Roles/Index" element={<Navigate to="/accesos" replace />} />

        {/* Página no encontrada */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  );
}

export default App;
