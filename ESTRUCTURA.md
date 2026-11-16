# Estructura del Proyecto - Sistema de Gestión de Galería

## 📁 Estructura de Carpetas

```
src/
├── api/                    # ⚡ Configuración y servicios de API
│   ├── axios.config.js     # Configuración de Axios e interceptores
│   ├── endpoints.js        # Definición de todas las URLs de endpoints
│   └── services/           # Servicios organizados por módulo
│       ├── authService.js          # Servicio de autenticación
│       ├── pisosService.js         # Servicio de pisos/tiendas
│       ├── mantenimientoService.js # Servicio de mantenimiento
│       ├── coreService.js          # Servicio core (comprobantes, reportes)
│       └── index.js                # Exportaciones centralizadas
│
├── hooks/                  # 🪝 Custom hooks de React
│   ├── useApi.js          # Hook para peticiones API con control manual
│   ├── useFetch.js        # Hook para peticiones GET auto-ejecutables
│   ├── useAuth.js         # Hook para acceder al contexto de autenticación
│   └── index.js           # Exportaciones centralizadas
│
├── context/                # 🌐 Context API (estado global)
│   ├── AuthContext.jsx    # Contexto de autenticación
│   ├── AppContext.jsx     # Contexto de la aplicación
│   └── index.js           # Exportaciones centralizadas
│
├── utils/                  # 🛠️ Utilidades y helpers
│   ├── constants.js       # Constantes de la aplicación
│   ├── validators.js      # Funciones de validación
│   ├── formatters.js      # Funciones de formateo
│   └── index.js           # Exportaciones centralizadas
│
├── components/             # 🧩 Componentes reutilizables
│   ├── Breadcrumb.jsx
│   ├── Sidebar.jsx
│   ├── Spinner.jsx
│   └── ModalAgregarTienda.jsx
│
├── pages/                  # 📄 Páginas de la aplicación
│   ├── Accesos/
│   ├── Home/
│   ├── Login/
│   ├── SelectBuilding/
│   ├── Mantenimiento/
│   ├── Comprobantes/
│   ├── Reportes/
│   ├── Impuestos/
│   ├── Formato/
│   ├── NotFound/
│   └── Test/
│
├── layouts/                # 🏗️ Layouts (estructura de páginas)
│   └── DashboardLayout.jsx
│
└── assets/                 # 🎨 Recursos estáticos
```

## 📐 Convención para pages

- Cada página debe vivir en su propia carpeta bajo `src/pages/<NombrePagina>/`.
- El componente principal de ruta debe ser `index.jsx`.
- Las importaciones en `App.jsx` deben apuntar a la carpeta, por ejemplo: `import Accesos from './pages/Accesos';`.
- Evitar nuevos archivos sueltos directamente dentro de `src/pages/`.
- Si una página crece, colocar sus componentes internos dentro de su misma carpeta.

## 📦 Librerías Instaladas

- **React**: Framework de interfaz de usuario (v19.2.0)
- **React Router DOM**: Sistema de navegación y rutas (v7.13.1)
- **Bootstrap**: Framework CSS para estilos y componentes (v5.3.8)
- **Axios**: Cliente HTTP para consumo de APIs
- **Vite**: Build tool y servidor de desarrollo

## 🔧 Configuración Inicial

### Variables de Entorno

Crea un archivo `.env` en la raíz del proyecto (ya existe un `.env.example` como plantilla):

```env
VITE_API_AUTH_URL=http://localhost:5000
VITE_API_PISOS_URL=http://localhost:5001
VITE_API_MANTENIMIENTO_URL=http://localhost:5002
VITE_API_CORE_URL=http://localhost:5003
```

## 🚀 Cómo Ejecutar

```bash
npm install  # Instalar dependencias
npm run dev  # Iniciar servidor de desarrollo
npm run build  # Compilar para producción
npm run preview  # Vista previa de la build de producción
```

## 📚 Guía de Uso

### 1. Consumir una API usando Hooks

#### Opción A: useApi (control manual)

```jsx
import { useApi } from '../hooks';
import { authService } from '../api/services';

function LoginPage() {
  const { data, loading, error, execute } = useApi(authService.login);

  const handleLogin = async () => {
    try {
      const result = await execute('username', 'password');
      console.log('Login exitoso:', result);
    } catch (err) {
      console.error('Error:', err);
    }
  };

  return (
    <button onClick={handleLogin} disabled={loading}>
      {loading ? 'Cargando...' : 'Iniciar Sesión'}
    </button>
  );
}
```

#### Opción B: useFetch (auto-ejecutable)

```jsx
import { useFetch } from '../hooks';
import { pisosService } from '../api/services';

function TiendasList() {
  const { data, loading, error, refresh } = useFetch(
    pisosService.getTiendas,
    null,
    []
  );

  if (loading) return <div>Cargando...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      <button onClick={refresh}>Refrescar</button>
      {data?.map(tienda => (
        <div key={tienda.id}>{tienda.nombre}</div>
      ))}
    </div>
  );
}
```

### 2. Usar el Contexto de Autenticación

```jsx
import { useAuth } from '../hooks';

function Dashboard() {
  const { user, isAuthenticated, logout, selectedGaleria } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/" />;
  }

  return (
    <div>
      <h1>Bienvenido, {user?.nombre}</h1>
      <p>Galería: {selectedGaleria?.nombre}</p>
      <button onClick={logout}>Cerrar Sesión</button>
    </div>
  );
}
```

### 3. Usar Servicios Directamente

```jsx
import { mantenimientoService } from '../api/services';

async function crearPadron() {
  try {
    const nuevoPadron = await mantenimientoService.createPadron({
      tienda: 'Tienda 1',
      contacto: 'Juan Pérez',
      telefono: '987654321'
    });
    console.log('Padrón creado:', nuevoPadron);
  } catch (error) {
    console.error('Error al crear padrón:', error);
  }
}
```

### 4. Usar Validadores y Formatters

```jsx
import { formatCurrency, isValidEmail } from '../utils';

function FormularioTienda() {
  const precio = 1500.50;
  const email = 'tienda@ejemplo.com';

  return (
    <div>
      <p>Precio: {formatCurrency(precio)}</p>
      <p>Email válido: {isValidEmail(email) ? 'Sí' : 'No'}</p>
    </div>
  );
}
```

## 🔐 Sistema de Autenticación

El proyecto incluye un sistema completo de autenticación:

1. **AuthContext**: Maneja el estado global de autenticación
2. **authService**: Proporciona métodos para login, logout, validación de tokens
3. **Interceptores de Axios**: Agregan automáticamente el token JWT en cada request

### Flujo de Autenticación

1. Usuario ingresa credenciales en `/login`
2. `authService.login()` envía credenciales al backend
3. Token JWT se guarda en `localStorage`
4. Interceptor de Axios agrega el token en cada petición
5. Si el token expira (401), se redirige al login automáticamente

## 🎯 Servicios Disponibles

### authService
- `login(username, password)` - Iniciar sesión
- `logout()` - Cerrar sesión
- `getCurrentUser()` - Obtener usuario actual
- `validateToken()` - Validar token
- `getGalerias()` - Obtener galerías disponibles

### pisosService
- `getTiendas(params)` - Listar tiendas
- `getTienda(id)` - Obtener una tienda
- `createTienda(data)` - Crear tienda
- `updateTienda(id, data)` - Actualizar tienda
- `deleteTienda(id)` - Eliminar tienda
- *Métodos similares para áreas comunes*

### mantenimientoService
- `getPadron(params)` - Listar padrón
- `createPadron(data)` - Crear registro
- `updatePadron(id, data)` - Actualizar registro
- *Métodos para trabajos de mantenimiento*

### coreService
- `getComprobantes(params)` - Listar comprobantes
- `createComprobante(data)` - Crear comprobante
- `generateReporte(data)` - Generar reporte
- `calculateImpuestos(data)` - Calcular impuestos

## 🔄 Rutas Configuradas

- `/` - Login
- `/select-building` - Selección de edificio/galería
- `/dashboard` - Dashboard principal (protegido)
  - `/dashboard/mantenimiento` - Mantenimiento
  - `/dashboard/mantenimiento/padron-tiendas` - Padrón de tiendas
  - `/dashboard/comprobantes` - Comprobantes
  - `/dashboard/reportes` - Reportes
  - `/dashboard/impuestos` - Impuestos
  - `/dashboard/formato` - Formato

## 💡 Mejores Prácticas

1. **Usa hooks personalizados**: `useApi` y `useFetch` simplifican el manejo de estados
2. **Centraliza las llamadas API**: Siempre usa los servicios en lugar de llamar axios directamente
3. **Usa el contexto de autenticación**: Para acceder a datos del usuario en cualquier componente
4. **Valida datos**: Usa las funciones de `validators.js` antes de enviar formularios
5. **Formatea datos**: Usa `formatters.js` para mostrar datos al usuario
6. **Maneja errores**: Los interceptores de Axios manejan errores comunes automáticamente

## 📝 Notas Importantes

- ⚠️ **No modifiques** `axios.config.js` directamente sin consultar
- 🔒 Los **tokens se manejan automáticamente** por los interceptores
- 🔄 Las **peticiones incluyen el token JWT** automáticamente si el usuario está autenticado
- ⚡ Todos los servicios **retornan promesas** - usa async/await
- 📦 Los servicios están **documentados con JSDoc** para mejor autocompletado
