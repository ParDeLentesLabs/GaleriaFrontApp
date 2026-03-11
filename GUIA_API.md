# 🚀 Guía Rápida de Consumo de APIs

Esta guía te ayudará a implementar rápidamente el consumo de APIs en tus componentes.

## 📋 Tabla de Contenidos

1. [Configuración Inicial](#configuración-inicial)
2. [Ejemplos Rápidos](#ejemplos-rápidos)
3. [Patrones Comunes](#patrones-comunes)
4. [Manejo de Errores](#manejo-de-errores)

---

## Configuración Inicial

### 1. Configurar Variables de Entorno

Verifica que tu archivo `.env` tenga las URLs correctas:

```env
VITE_API_AUTH_URL=http://localhost:5000
VITE_API_PISOS_URL=http://localhost:5001
VITE_API_MANTENIMIENTO_URL=http://localhost:5002
VITE_API_CORE_URL=http://localhost:5003
```

### 2. Envolver tu App con Providers

En `main.jsx`:

```jsx
import { AuthProvider, AppProvider } from './context';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider>
      <AppProvider>
        <App />
      </AppProvider>
    </AuthProvider>
  </React.StrictMode>
);
```

---

## Ejemplos Rápidos

### 🔐 Login (Autenticación)

```jsx
import { useAuth } from '../hooks';
import { useState } from 'react';

function Login() {
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      await login(username, password);
      // Redirigir al dashboard
      window.location.href = '/select-building';
    } catch (error) {
      alert('Error al iniciar sesión: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input 
        type="text" 
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        placeholder="Usuario"
      />
      <input 
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Contraseña"
      />
      <button type="submit" disabled={loading}>
        {loading ? 'Cargando...' : 'Iniciar Sesión'}
      </button>
    </form>
  );
}
```

### 📋 Listar Datos (GET con auto-carga)

```jsx
import { useFetch } from '../hooks';
import { pisosService } from '../api/services';

function ListaTiendas() {
  const { data: tiendas, loading, error, refresh } = useFetch(
    pisosService.getTiendas,
    null,
    [] // Se ejecuta una sola vez al montar
  );

  if (loading) return <div>Cargando tiendas...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      <button onClick={refresh}>🔄 Refrescar</button>
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Nombre</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {tiendas?.map(tienda => (
            <tr key={tienda.id}>
              <td>{tienda.id}</td>
              <td>{tienda.nombre}</td>
              <td>
                <button>Ver</button>
                <button>Editar</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
```

### ➕ Crear/Actualizar Datos (POST/PUT)

```jsx
import { useApi } from '../hooks';
import { mantenimientoService } from '../api/services';
import { useState } from 'react';

function FormularioPadron() {
  const { loading, error, execute } = useApi(mantenimientoService.createPadron);
  const [formData, setFormData] = useState({
    tienda: '',
    contacto: '',
    telefono: ''
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const resultado = await execute(formData);
      alert('Padrón creado exitosamente');
      // Resetear formulario
      setFormData({ tienda: '', contacto: '', telefono: '' });
    } catch (err) {
      alert('Error al crear padrón');
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        name="tienda"
        value={formData.tienda}
        onChange={handleChange}
        placeholder="Nombre de la tienda"
      />
      <input
        name="contacto"
        value={formData.contacto}
        onChange={handleChange}
        placeholder="Nombre del contacto"
      />
      <input
        name="telefono"
        value={formData.telefono}
        onChange={handleChange}
        placeholder="Teléfono"
      />
      <button type="submit" disabled={loading}>
        {loading ? 'Guardando...' : 'Crear Padrón'}
      </button>
      {error && <div className="error">{error}</div>}
    </form>
  );
}
```

### 🗑️ Eliminar Datos (DELETE)

```jsx
import { useApi } from '../hooks';
import { pisosService } from '../api/services';

function BotonEliminarTienda({ tiendaId, onDeleted }) {
  const { loading, execute } = useApi(pisosService.deleteTienda);

  const handleDelete = async () => {
    if (!confirm('¿Estás seguro de eliminar esta tienda?')) return;

    try {
      await execute(tiendaId);
      alert('Tienda eliminada exitosamente');
      onDeleted(); // Callback para refrescar la lista
    } catch (error) {
      alert('Error al eliminar tienda');
    }
  };

  return (
    <button onClick={handleDelete} disabled={loading}>
      {loading ? 'Eliminando...' : '🗑️ Eliminar'}
    </button>
  );
}
```

---

## Patrones Comunes

### 🔄 CRUD Completo (Crear, Leer, Actualizar, Eliminar)

```jsx
import { useState } from 'react';
import { useFetch, useApi } from '../hooks';
import { mantenimientoService } from '../api/services';

function GestionTrabajos() {
  const { data: trabajos, loading, refresh } = useFetch(
    mantenimientoService.getTrabajos,
    null,
    []
  );

  const { execute: createTrabajo } = useApi(mantenimientoService.createTrabajo);
  const { execute: updateTrabajo } = useApi(mantenimientoService.updateTrabajo);
  const { execute: deleteTrabajo } = useApi(mantenimientoService.deleteTrabajo);

  const handleCreate = async (data) => {
    await createTrabajo(data);
    refresh(); // Refrescar lista
  };

  const handleUpdate = async (id, data) => {
    await updateTrabajo(id, data);
    refresh();
  };

  const handleDelete = async (id) => {
    await deleteTrabajo(id);
    refresh();
  };

  // ... resto del componente
}
```

### 🔍 Búsqueda con Filtros

```jsx
import { useState, useEffect } from 'react';
import { useApi } from '../hooks';
import { coreService } from '../api/services';

function BuscarComprobantes() {
  const [filtros, setFiltros] = useState({
    fechaInicio: '',
    fechaFin: '',
    tipo: ''
  });
  
  const { data, loading, execute } = useApi(coreService.getComprobantes);

  const buscar = async () => {
    await execute(filtros);
  };

  return (
    <div>
      <input 
        type="date"
        value={filtros.fechaInicio}
        onChange={(e) => setFiltros({...filtros, fechaInicio: e.target.value})}
      />
      <input 
        type="date"
        value={filtros.fechaFin}
        onChange={(e) => setFiltros({...filtros, fechaFin: e.target.value})}
      />
      <button onClick={buscar} disabled={loading}>
        Buscar
      </button>
      
      {data && (
        <ul>
          {data.map(comp => <li key={comp.id}>{comp.numero}</li>)}
        </ul>
      )}
    </div>
  );
}
```

### 🔐 Proteger Rutas

```jsx
import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks';

function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <div>Verificando autenticación...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return children;
}

// Uso en App.jsx
<Route 
  path="/dashboard" 
  element={
    <ProtectedRoute>
      <DashboardLayout />
    </ProtectedRoute>
  }
/>
```

---

## Manejo de Errores

### Capturar Errores Específicos

```jsx
const handleSubmit = async () => {
  try {
    await execute(data);
  } catch (error) {
    if (error.response) {
      // Error del servidor
      switch (error.response.status) {
        case 400:
          alert('Datos inválidos');
          break;
        case 401:
          alert('No autorizado');
          break;
        case 404:
          alert('No encontrado');
          break;
        case 500:
          alert('Error del servidor');
          break;
        default:
          alert('Error desconocido');
      }
    } else if (error.request) {
      // No hubo respuesta del servidor
      alert('No se pudo conectar con el servidor');
    } else {
      // Error al configurar la petición
      alert('Error: ' + error.message);
    }
  }
};
```

### Validar Antes de Enviar

```jsx
import { isValidEmail, isNotEmpty } from '../utils';

const handleSubmit = async (e) => {
  e.preventDefault();

  // Validar
  if (!isNotEmpty(formData.nombre)) {
    alert('El nombre es requerido');
    return;
  }

  if (!isValidEmail(formData.email)) {
    alert('Email inválido');
    return;
  }

  // Si pasa validación, enviar
  try {
    await execute(formData);
  } catch (error) {
    alert('Error al guardar');
  }
};
```

---

## 💡 Tips y Mejores Prácticas

1. **Usa `useFetch` para listar datos** que se cargan al montar el componente
2. **Usa `useApi` para acciones** como crear, actualizar, eliminar
3. **Llama `refresh()` después de modificar datos** para actualizar la lista
4. **Valida datos antes de enviar** usando las funciones de `validators.js`
5. **Formatea datos para mostrar** usando las funciones de `formatters.js`
6. **Maneja el estado de loading** para mostrar spinners o deshabilitar botones
7. **Captura y muestra errores** de forma amigable al usuario

---

## 📚 Servicios Disponibles

- **authService**: Login, logout, validación de tokens, obtener galerías
- **pisosService**: CRUD de tiendas y áreas comunes
- **mantenimientoService**: CRUD de padrón y trabajos de mantenimiento
- **coreService**: Comprobantes, reportes, cálculo de impuestos

Para ver todos los métodos disponibles, consulta `src/api/services/`.

---

## 🆘 ¿Necesitas Ayuda?

1. Revisa la documentación completa en `ESTRUCTURA.md`
2. Consulta los archivos de servicios para ver los métodos disponibles
3. Usa JSDoc para autocompletado en tu editor (todos los servicios están documentados)
