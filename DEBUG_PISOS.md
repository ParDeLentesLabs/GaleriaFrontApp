# Guía de Debugging - Módulo Pisos

## ❌ Si no ves nada en `/mantenimiento/pisos`

### Paso 1: Verifica que hayas seleccionado una galería

1. Ve a `/seleccion-galeria`
2. Selecciona una galería
3. Vuelve a `/mantenimiento/pisos`

---

## 🔍 Debugging en el Navegador

Abre la **Consola del Navegador** (F12) y ejecuta:

### 1. Verificar si la galería se guardó
```javascript
localStorage.getItem('selectedGaleria')
```

**Resultado esperado:**
```json
{"id": 1, "nombre": "Galería Centro", "name": "Galería Centro"}
```

Si ves `null`, la galería no se ha seleccionado. Ve a `/seleccion-galeria` y selecciona una.

---

### 2. Crear datos de prueba (pisos de ejemplo)

Si quieres crear pisos de prueba sin tocar el backend:

```javascript
// Obtener galería actual
const galeria = JSON.parse(localStorage.getItem('selectedGaleria'));

// Crear pisos de ejemplo
const pisosPrueba = [
  { id: 1, numero: -1, nombre: 'Sótano 1', galeriaId: galeria.id, activo: true, descripcion: 'Estacionamiento' },
  { id: 2, numero: 0, nombre: 'Planta Baja', galeriaId: galeria.id, activo: true, descripcion: 'Comercio' },
  { id: 3, numero: 1, nombre: 'Piso 1', galeriaId: galeria.id, activo: true, descripcion: 'Oficinas' },
  { id: 4, numero: 2, nombre: 'Piso 2', galeriaId: galeria.id, activo: true, descripcion: 'Oficinas' },
  { id: 5, numero: 3, nombre: 'Piso 3', galeriaId: galeria.id, activo: true, descripcion: 'Viviendas' },
];

// Guardar en localStorage
localStorage.setItem(`pisos_${galeria.id}`, JSON.stringify(pisosPrueba));

// Confirmar
console.log('Pisos guardados:', localStorage.getItem(`pisos_${galeria.id}`));
```

Luego recarga la página (F5).

---

### 3. Ver todos los pisos guardados en localStorage

```javascript
// Ver todas las claves
Object.keys(localStorage)

// Ver todos los pisos para todas las galerías
Object.keys(localStorage)
  .filter(key => key.startsWith('pisos_'))
  .forEach(key => {
    console.log(key, JSON.parse(localStorage.getItem(key)));
  });
```

---

### 4. Limpiar datos de pisos

```javascript
// Eliminar pisos de una galería específica
const galeria = JSON.parse(localStorage.getItem('selectedGaleria'));
localStorage.removeItem(`pisos_${galeria.id}`);

// O limpiar todo
localStorage.clear();
```

---

## ✅ Si todo está bien

1. ✓ Ves el breadcrumb: `Mantenimiento > Pisos`
2. ✓ Ves el nombre de la galería
3. ✓ Ves botones: "Crear Rango de Pisos" y "Agregar Piso Individual"
4. ✓ Puedes crear, editar y eliminar pisos

---

## 📲 Prueba Rápida

Sigue estos pasos en orden:

```javascript
// 1. Seleccionar galería (ir a /seleccion-galeria)
// 2. Volver a /mantenimiento/pisos
// 3. Ejecutar en consola:

const galeria = JSON.parse(localStorage.getItem('selectedGaleria'));
if (!galeria) {
  console.error('❌ No hay galería seleccionada. Ve a /seleccion-galeria');
} else {
  console.log('✅ Galería:', galeria);
  const pisos = JSON.parse(localStorage.getItem(`pisos_${galeria.id}`) || '[]');
  console.log(`✅ Pisos para galería ${galeria.id}:`, pisos);
}
```

---

## 🆘 Si Aún No Funciona

1. Verifica la consola del navegador (F12) para mensajes de error
2. Abre DevTools → Application → Local Storage
3. Busca la clave `selectedGaleria`
4. Si no la ves, selecciona una galería en `/seleccion-galeria`

