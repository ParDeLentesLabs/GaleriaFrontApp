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
import Formato from './pages/Formato';
import NotFound from './pages/NotFound';
import DashboardLayout from './layouts/DashboardLayout';
import PlanCuentas from './pages/Mantenimiento/PlanCuentas/PlanCuentas';
import EliminarRecibos from './pages/Mantenimiento/EliminarRecibos/EliminarRecibos';
import LecturaLuz from './pages/Mantenimiento/LecturaLuz/LecturaLuz';
import Tiendas from './pages/Mantenimiento/Tiendas/Tiendas';
import ClientesIndex from './pages/Clientes';
import Inquilinos from './pages/Clientes/Inquilinos';
import Asignaciones from './pages/Clientes/Asignaciones';
import CobranzaPage from './pages/Mantenimiento/PadronTiendas/VerPadron/Cobranza/CobranzaPage';
import Changelog from './pages/Changelog/Changelog';
import Tutoriales from './pages/Tutoriales/Tutoriales';
import { RequireSelectedGaleria, RequireToken } from './components/RouteGuards';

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
            <Route path="/inicio" element={<Home />} />
            <Route path="/mantenimiento" element={<Mantenimiento />} />
            <Route path="/mantenimiento/padron-tiendas" element={<PadronTiendas />} />
            <Route path="/mantenimiento/padron-tiendas/ver-padron" element={<VerPadron />} />
            <Route path="/mantenimiento/padron-tiendas/ver-padron/cobranza" element={<CobranzaPage />} />
            <Route path="/mantenimiento/pisos" element={<Pisos />} />
            <Route path="/accesos" element={<Accesos />} />
            <Route path="/comprobantes" element={<Comprobantes />} />
            <Route path="/comprobantes/:submoduloId" element={<SubmoduloComprobante />} />
            <Route path="/reportes" element={<Reportes />} />
            <Route path="/reportes/:submoduloId" element={<SubmoduloReporte />} />
            <Route path="/impuestos" element={<Impuestos />} />
            <Route path="/formato" element={<Formato />} />
            <Route path="/mantenimiento/plan-cuentas" element={<PlanCuentas />} />
            <Route path="/mantenimiento/eliminar-recibos" element={<EliminarRecibos />} />
            <Route path="/mantenimiento/lectura-luz" element={<LecturaLuz />} />
            <Route path="/mantenimiento/tiendas" element={<Tiendas />} />
            <Route path="/clientes" element={<ClientesIndex />} />
            <Route path="/clientes/inquilinos" element={<Inquilinos />} />
            <Route path="/clientes/asignaciones" element={<Asignaciones />} />
            <Route path="/changelog" element={<Changelog />} />
            <Route path="/tutoriales" element={<Tutoriales />} />
          </Route>
        </Route>

        {/* Redirección temporal para enlaces anteriores */}
        <Route path="/dashboard/*" element={<Navigate to="/inicio" replace />} />

        {/* Página no encontrada */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  );
}

export default App;
