import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import SelectBuilding from './pages/SelectBuilding';
import Home from './pages/Home';
import Mantenimiento from './pages/Mantenimiento';
import PadronTiendas from './pages/Mantenimiento/PadronTiendas';
import VerPadron from './pages/Mantenimiento/VerPadron';
import Pisos from './pages/Mantenimiento/Pisos';
import Comprobantes from './pages/Comprobantes';
import Reportes from './pages/Reportes';
import Impuestos from './pages/Impuestos';
import Formato from './pages/Formato';
import NotFound from './pages/NotFound';
import DashboardLayout from './layouts/DashboardLayout';

function App() {
  return (
    <Router>
      <Routes>
        {/* Ruta inicial - Login */}
        <Route path="/" element={<Login />} />
        
        {/* Seleccionar galería */}
        <Route path="/seleccion-galeria" element={<SelectBuilding />} />

        {/* Layout compartido para todos los módulos */}
        <Route element={<DashboardLayout />}>
          <Route path="/inicio" element={<Home />} />
          <Route path="/mantenimiento" element={<Mantenimiento />} />
          <Route path="/mantenimiento/padron-tiendas" element={<PadronTiendas />} />
          <Route path="/mantenimiento/padron-tiendas/ver-padron" element={<VerPadron />} />
          <Route path="/mantenimiento/pisos" element={<Pisos />} />
          <Route path="/comprobantes" element={<Comprobantes />} />
          <Route path="/reportes" element={<Reportes />} />
          <Route path="/impuestos" element={<Impuestos />} />
          <Route path="/formato" element={<Formato />} />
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
