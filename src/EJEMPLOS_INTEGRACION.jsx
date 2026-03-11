/**
 * 📋 EJEMPLO DE INTEGRACIÓN CON APIS
 * 
 * Este archivo muestra cómo integrar los servicios de API
 * en tus componentes existentes sin romper el código actual.
 * 
 * Puedes copiar y adaptar estos ejemplos a tus páginas.
 */

import { useState } from 'react';
import { useAuth, useApi, useFetch } from '../hooks';
import { pisosService, mantenimientoService } from '../api/services';
import { formatCurrency, isValidEmail } from '../utils';

// ========================================
// EJEMPLO 1: Integración en Página de Login
// ========================================
export function LoginExample() {
  const { login } = useAuth();
  const [credentials, setCredentials] = useState({ username: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await login(credentials.username, credentials.password);
      // Después del login exitoso, redirigir
      window.location.href = '/select-building';
    } catch (err) {
      setError(err.response?.data?.message || 'Error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleLogin}>
      {error && <div className="alert alert-danger">{error}</div>}
      <input
        type="text"
        value={credentials.username}
        onChange={(e) => setCredentials({ ...credentials, username: e.target.value })}
        placeholder="Usuario"
        disabled={loading}
      />
      <input
        type="password"
        value={credentials.password}
        onChange={(e) => setCredentials({ ...credentials, password: e.target.value })}
        placeholder="Contraseña"
        disabled={loading}
      />
      <button type="submit" disabled={loading}>
        {loading ? 'Iniciando sesión...' : 'Ingresar'}
      </button>
    </form>
  );
}

// ========================================
// EJEMPLO 2: Listar Tiendas con Auto-carga
// ========================================
export function ListaTiendasExample() {
  // useFetch carga automáticamente al montar el componente
  const { data: tiendas, loading, error, refresh } = useFetch(
    pisosService.getTiendas,
    null,
    [] // Se ejecuta una vez al montar
  );

  if (loading) {
    return (
      <div className="text-center">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Cargando...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-danger">
        Error al cargar tiendas: {error}
      </div>
    );
  }

  return (
    <div>
      <div className="d-flex justify-content-between mb-3">
        <h3>Lista de Tiendas</h3>
        <button className="btn btn-primary" onClick={refresh}>
          Refrescar
        </button>
      </div>

      <table className="table table-striped">
        <thead>
          <tr>
            <th>ID</th>
            <th>Nombre</th>
            <th>Área (m²)</th>
            <th>Alquiler</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {tiendas?.map((tienda) => (
            <tr key={tienda.id}>
              <td>{tienda.id}</td>
              <td>{tienda.nombre}</td>
              <td>{tienda.area}</td>
              <td>{formatCurrency(tienda.alquiler)}</td>
              <td>
                <button className="btn btn-sm btn-info me-2">Ver</button>
                <button className="btn btn-sm btn-warning">Editar</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {tiendas?.length === 0 && (
        <p className="text-center text-muted">No hay tiendas registradas</p>
      )}
    </div>
  );
}

// ========================================
// EJEMPLO 3: Formulario para Crear Padrón
// ========================================
export function FormularioPadronExample() {
  const { execute: crearPadron, loading, error } = useApi(
    mantenimientoService.createPadron
  );

  const [formData, setFormData] = useState({
    nombreTienda: '',
    contacto: '',
    telefono: '',
    email: '',
  });

  const [erroresValidacion, setErroresValidacion] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    
    // Limpiar error del campo al escribir
    if (erroresValidacion[name]) {
      setErroresValidacion({ ...erroresValidacion, [name]: '' });
    }
  };

  const validarFormulario = () => {
    const errores = {};

    if (!formData.nombreTienda.trim()) {
      errores.nombreTienda = 'El nombre de la tienda es requerido';
    }

    if (!formData.contacto.trim()) {
      errores.contacto = 'El contacto es requerido';
    }

    if (!formData.email.trim()) {
      errores.email = 'El email es requerido';
    } else if (!isValidEmail(formData.email)) {
      errores.email = 'El email no es válido';
    }

    setErroresValidacion(errores);
    return Object.keys(errores).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validar antes de enviar
    if (!validarFormulario()) {
      return;
    }

    try {
      const resultado = await crearPadron(formData);
      
      // Mostrar mensaje de éxito
      alert('Padrón creado exitosamente');
      
      // Limpiar formulario
      setFormData({
        nombreTienda: '',
        contacto: '',
        telefono: '',
        email: '',
      });
    } catch (err) {
      console.error('Error al crear padrón:', err);
    }
  };

  return (
    <div className="card">
      <div className="card-body">
        <h4 className="card-title">Nuevo Padrón de Tienda</h4>

        {error && (
          <div className="alert alert-danger">
            Error al crear padrón: {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Nombre de la Tienda</label>
            <input
              type="text"
              name="nombreTienda"
              className={`form-control ${erroresValidacion.nombreTienda ? 'is-invalid' : ''}`}
              value={formData.nombreTienda}
              onChange={handleChange}
              disabled={loading}
            />
            {erroresValidacion.nombreTienda && (
              <div className="invalid-feedback">
                {erroresValidacion.nombreTienda}
              </div>
            )}
          </div>

          <div className="mb-3">
            <label className="form-label">Contacto</label>
            <input
              type="text"
              name="contacto"
              className={`form-control ${erroresValidacion.contacto ? 'is-invalid' : ''}`}
              value={formData.contacto}
              onChange={handleChange}
              disabled={loading}
            />
            {erroresValidacion.contacto && (
              <div className="invalid-feedback">
                {erroresValidacion.contacto}
              </div>
            )}
          </div>

          <div className="mb-3">
            <label className="form-label">Teléfono</label>
            <input
              type="tel"
              name="telefono"
              className="form-control"
              value={formData.telefono}
              onChange={handleChange}
              disabled={loading}
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Email</label>
            <input
              type="email"
              name="email"
              className={`form-control ${erroresValidacion.email ? 'is-invalid' : ''}`}
              value={formData.email}
              onChange={handleChange}
              disabled={loading}
            />
            {erroresValidacion.email && (
              <div className="invalid-feedback">
                {erroresValidacion.email}
              </div>
            )}
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
          >
            {loading ? 'Guardando...' : 'Crear Padrón'}
          </button>
        </form>
      </div>
    </div>
  );
}

// ========================================
// EJEMPLO 4: CRUD Completo con Estado Local
// ========================================
export function GestionTiendasExample() {
  const [vista, setVista] = useState('lista'); // 'lista' | 'crear' | 'editar'
  const [tiendaSeleccionada, setTiendaSeleccionada] = useState(null);

  // Hooks para las operaciones
  const { data: tiendas, loading: loadingLista, refresh } = useFetch(
    pisosService.getTiendas,
    null,
    []
  );

  const { execute: crearTienda, loading: loadingCrear } = useApi(
    pisosService.createTienda
  );

  const { execute: actualizarTienda, loading: loadingActualizar } = useApi(
    pisosService.updateTienda
  );

  const { execute: eliminarTienda, loading: loadingEliminar } = useApi(
    pisosService.deleteTienda
  );

  const handleCrear = async (data) => {
    try {
      await crearTienda(data);
      setVista('lista');
      refresh(); // Refrescar la lista
      alert('Tienda creada exitosamente');
    } catch (error) {
      alert('Error al crear tienda');
    }
  };

  const handleActualizar = async (id, data) => {
    try {
      await actualizarTienda(id, data);
      setVista('lista');
      refresh();
      alert('Tienda actualizada exitosamente');
    } catch (error) {
      alert('Error al actualizar tienda');
    }
  };

  const handleEliminar = async (id) => {
    if (!confirm('¿Está seguro de eliminar esta tienda?')) return;

    try {
      await eliminarTienda(id);
      refresh();
      alert('Tienda eliminada exitosamente');
    } catch (error) {
      alert('Error al eliminar tienda');
    }
  };

  const handleEditar = (tienda) => {
    setTiendaSeleccionada(tienda);
    setVista('editar');
  };

  // Renderizado condicional según la vista
  return (
    <div>
      {vista === 'lista' && (
        <div>
          <button
            className="btn btn-primary mb-3"
            onClick={() => setVista('crear')}
          >
            + Nueva Tienda
          </button>

          {loadingLista ? (
            <div>Cargando...</div>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th>Área</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {tiendas?.map((tienda) => (
                  <tr key={tienda.id}>
                    <td>{tienda.nombre}</td>
                    <td>{tienda.area} m²</td>
                    <td>
                      <button
                        className="btn btn-sm btn-warning me-2"
                        onClick={() => handleEditar(tienda)}
                      >
                        Editar
                      </button>
                      <button
                        className="btn btn-sm btn-danger"
                        onClick={() => handleEliminar(tienda.id)}
                        disabled={loadingEliminar}
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {vista === 'crear' && (
        <div>
          <h3>Crear Nueva Tienda</h3>
          {/* Aquí iría tu formulario */}
          <button onClick={() => setVista('lista')}>Cancelar</button>
        </div>
      )}

      {vista === 'editar' && (
        <div>
          <h3>Editar Tienda: {tiendaSeleccionada?.nombre}</h3>
          {/* Aquí iría tu formulario de edición */}
          <button onClick={() => setVista('lista')}>Cancelar</button>
        </div>
      )}
    </div>
  );
}

// ========================================
// EJEMPLO 5: Usar Contexto de Autenticación
// ========================================
export function HeaderWithAuthExample() {
  const { user, isAuthenticated, selectedGaleria, logout } = useAuth();

  if (!isAuthenticated) {
    return null;
  }

  return (
    <header className="bg-primary text-white p-3">
      <div className="container-fluid">
        <div className="d-flex justify-content-between align-items-center">
          <div>
            <h5 className="mb-0">Sistema de Gestión</h5>
            {selectedGaleria && (
              <small>Galería: {selectedGaleria.nombre}</small>
            )}
          </div>
          <div>
            <span className="me-3">
              Bienvenido, {user?.nombre || user?.username}
            </span>
            <button className="btn btn-light btn-sm" onClick={logout}>
              Cerrar Sesión
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}

/**
 * 💡 CÓMO USAR ESTOS EJEMPLOS:
 * 
 * 1. Copia el código que necesites a tu componente
 * 2. Adapta los nombres de campos según tu API
 * 3. Ajusta los estilos según tu diseño
 * 4. Agrega validaciones adicionales si es necesario
 * 
 * ⚠️ IMPORTANTE:
 * - No olvides importar los hooks y servicios que uses
 * - Maneja siempre los estados de loading y error
 * - Valida los datos antes de enviarlos a la API
 * - Muestra mensajes claros al usuario
 */
