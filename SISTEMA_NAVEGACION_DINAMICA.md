# Sistema de Navegación Dinámica por Roles

## Descripción General

Se ha implementado un sistema de navegación **dinámico basado en roles** que permite mostrar menús y submenús según el rol del usuario actual. Esto simula cómo funcionaría en producción cuando el Backend retorne los menús según el rol autenticado.

## Componentes Creados

### 1. **navigationConfig.json** (`src/data/navigationConfig.json`)
Archivo de configuración con:
- **Estructura de menús**: Cada menú contiene id, label, icon, path, description, roles permitidos
- **Submenús**: Menús pueden tener submenús con sus propios roles
- **Jerarquía de roles**: Define nivel de acceso y permisos de cada rol

**Estructura:**
```json
{
  "menus": [
    {
      "id": "mantenimiento",
      "label": "Mantenimiento",
      "icon": "bi-tools",
      "path": "/mantenimiento",
      "roles": ["Admin", "Manager", "AdministradorGaleria"],
      "submenus": [
        {
          "id": "pisos",
          "label": "Pisos",
          "path": "/mantenimiento/pisos",
          "roles": ["Admin", "Manager", "AdministradorGaleria"]
        }
      ]
    }
  ],
  "roleHierarchy": {
    "Admin": { "level": 5, "permissions": ["read", "write", "delete", "admin"] },
    "Manager": { "level": 3, "permissions": ["read", "write"] }
  }
}
```

### 2. **useMenusByRole.js** (`src/hooks/useMenusByRole.js`)
Hook custom con 4 funciones:

- `useMenusByRole(userRole)` - Retorna menús filtrados por rol
- `useRoleInfo(userRole)` - Obtiene info del rol (nivel, permisos)
- `useNavigationConfig()` - Retorna toda la configuración
- `useHasMenuAccess(userRole, menuId)` - Verifica si tiene acceso a un menú

### 3. **Sidebar.jsx Mejorado** (`src/components/Sidebar.jsx`)
Cambios principales:
- Importa `useMenusByRole` para obtener menús dinámicamente
- Muestra el rol actual del usuario en una insignia
- Soporta menús con submenús expandibles
- Los submenús se expanden automáticamente si la ruta activa está dentro
- Los menús se filtran según los roles definidos en navigationConfig

### 4. **Sidebar.css Actualizado** (`src/styles/components/Sidebar.css`)
Nuevos estilos para:
- Badge de rol de usuario
- Animación de expansión/contracción de submenús
- Estilos para menús toggle
- Indicadores visuales de submenús activos

## Cómo Funciona

### Flujo Actual (Maqueta)

1. **Usuario inicia sesión** → Por defecto asignamos rol "Admin"
2. **DashboardLayout carga Sidebar**
3. **Sidebar obtiene el rol** `userRole = user?.role || 'Admin'`
4. **useMenusByRole filtra menús**:
   ```javascript
   const menus = navigationConfig.menus.filter(m => m.roles.includes(userRole))
   ```
5. **Renderiza menús dinámicamente** con submenús expandibles
6. **Resalta menú activo** según la ruta actual

### Roles Configurados

| Rol | Nivel | Acceso | Menús Disponibles |
|-----|-------|--------|------------------|
| **Admin** | 5 (máximo) | Todo | Todos los menús |
| **AdministradorGaleria** | 4 | Admin de galería | Mantenimiento, Comprobantes, Reportes, Formato |
| **AdministradorTiendas** | 3 | Admin de tiendas | Mantenimiento (sin Accesos), Comprobantes, Reportes |
| **Manager** | 3 | Gerencia | Mantenimiento, Comprobantes, Reportes |
| **EncargadoAlquiler** | 2 | Alquileres | Mantenimiento (solo Padrón) |
| **Support** | 2 | Soporte | Comprobantes, Reportes, Impuestos |
| **Owner** | 1 | Propietario | Solo Reportes |
| **Tenant** | 0 | Inquilino | Solo lectura de Reportes |

## Integración con Backend

### Paso 1: Obtener Rol del Usuario
En lugar de defaultear a "Admin", obtener del Backend:

```javascript
// En Login.jsx o AuthContext.jsx
const loginResponse = await authService.login(email, password);
// loginResponse contiene: { user, token, userRole }
setUser({ ...loginResponse.user, role: loginResponse.userRole });
```

### Paso 2: Obtener Menús del Backend
El Backend podría retornar:

**Endpoint:** `GET /api/auth/menus` (con token de autenticación)

**Respuesta:**
```json
{
  "menus": [
    {
      "id": "mantenimiento",
      "label": "Mantenimiento",
      "icon": "bi-tools",
      "path": "/mantenimiento",
      "submenus": [
        { "id": "pisos", "label": "Pisos", "path": "/mantenimiento/pisos" }
      ]
    }
  ]
}
```

### Paso 3: Almacenar en Context o localStorage
```javascript
// En AppContext o localStorage
localStorage.setItem('navigationConfig', JSON.stringify(backendMenus));
```

### Paso 4: Usar en Frontend
```javascript
const navigationConfig = JSON.parse(localStorage.getItem('navigationConfig'));
const menus = navigationConfig.menus.filter(m => m.roles.includes(userRole));
```

## Ejemplo: Cambiar de Rol para Pruebas

En `Sidebar.jsx`, cambiar:
```javascript
// Rol por defecto para maqueta
const userRole = user?.role || 'Admin';
```

Por:
```javascript
// Para simular otros roles
const userRole = user?.role || 'Manager';  // Prueba como Manager
const userRole = user?.role || 'Tenant';    // Prueba como Tenant
```

O en la página de Login, crear un selector de rol para desarrollo:
```javascript
const [testRole, setTestRole] = useState('Admin');

// En handleSubmit
setUser({ 
  email, 
  role: testRole  // Usar el rol seleccionado
});
```

## Estructura de navigationConfig.json

### Menú Principal
```json
{
  "id": "string",           // Identificador único
  "label": "string",        // Texto mostrado
  "icon": "string",         // Clase Bootstrap Icon
  "path": "string",         // Ruta a navegar
  "description": "string",  // Tooltip
  "roles": ["string"],      // Array de roles permitidos
  "submenus": [...]         // Array de submenús (opcional)
}
```

### Submenú
```json
{
  "id": "string",           // Identificador único
  "label": "string",        // Texto mostrado
  "path": "string",         // Ruta a navegar
  "icon": "string",         // Clase Bootstrap Icon (más pequeño)
  "roles": ["string"],      // Array de roles permitidos
  "description": "string"   // Tooltip
}
```

## Ventajas del Sistema

✅ **Flexible**: Fácil agregar/remover menús y roles
✅ **Seguro**: Compatible con RBAC (Role-Based Access Control)
✅ **Performante**: Usa useMemo para evitar recálculos
✅ **Mantenible**: Configuración centralizada en un JSON
✅ **Extensible**: Preparado para obtener config del Backend
✅ **UX Mejorada**: Submenús expandibles con animaciones
✅ **Visual**: Muestra rol actual del usuario

## Próximos Pasos

1. **Conectar con Backend**: Obtener menús dinámicamente del servidor
2. **Persistencia**: Almacenar menús en localStorage con versionado
3. **Caché**: Actualizar menús periódicamente o al cambiar rol
4. **Validación**: Verificar acceso a rutas también en el Backend
5. **Auditoría**: Registrar cambios de menús accedidos

## Prueba Rápida

Para probar con diferentes roles:

```bash
# En browser console (F12):
localStorage.setItem('testUserRole', 'Manager');
window.location.reload();
```

Luego en Sidebar.jsx usarlo:
```javascript
const userRole = JSON.parse(localStorage.getItem('testUserRole') || '"Admin"');
```
