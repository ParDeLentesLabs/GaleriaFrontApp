# Módulo de Pisos - Documentación de Integración con Backend

## 📋 Descripción General

Se ha creado un módulo completo en el Frontend para la gestión de pisos y sótanos por galería/empresa. El módulo permite:

- ✅ Crear rango de pisos (sótanos a planta baja a pisos)
- ✅ Agregar pisos individuales
- ✅ Editar información de pisos (nombre, descripción, estado)
- ✅ Eliminar pisos
- ✅ Toggle de estado activo/inactivo
- ✅ Persistencia en localStorage (temporal, hasta que Backend esté listo)

---

## 🗂️ Archivos Creados/Modificados

### 📁 Frontend (src/)

#### Nuevos Archivos:
1. **`/pages/Mantenimiento/Pisos.jsx`** - Componente principal con toda la lógica
2. **`/pages/Mantenimiento/Pisos.css`** - Estilos específicos del módulo
3. **`/api/services/pisosEdificioService.js`** - Servicio para llamadas a API

#### Archivos Modificados:
1. **`/api/endpoints.js`** - Agregados endpoints de PISOS_EDIFICIO
2. **`/api/services/index.js`** - Exportado pisosEdificioService
3. **`/pages/Mantenimiento/index.jsx`** - Conectada ruta a Pisos
4. **`/App.jsx`** - Agregada ruta `/mantenimiento/pisos`

---

## 🔗 Endpoints Esperados (Backend)

El Frontend espera los siguientes endpoints. **IMPORTANTE**: Descomentar las líneas en `Pisos.jsx` cuando el Backend esté listo.

### Base URL: `/api/pisos-edificio`

```
GET    /api/pisos-edificio
       ↳ Obtener todos los pisos
       ↳ Params: {opcional}
       ↳ Response: Array de pisos

GET    /api/pisos-edificio/galeria/:galeriaId
       ↳ Obtener pisos por ID de galería
       ↳ Params: galeriaId (number)
       ↳ Response: Array de pisos de la galería

GET    /api/pisos-edificio/:id
       ↳ Obtener un piso específico
       ↳ Params: id (number o string)
       ↳ Response: Objeto piso

POST   /api/pisos-edificio
       ↳ Crear un nuevo piso
       ↳ Body: { numero, nombre, galeriaId, activo, descripción }
       ↳ Response: Objeto piso creado

PUT    /api/pisos-edificio/:id
       ↳ Actualizar un piso
       ↳ Params: id
       ↳ Body: { numero, nombre, activo, descripción }
       ↳ Response: Objeto piso actualizado

DELETE /api/pisos-edificio/:id
       ↳ Eliminar un piso
       ↳ Params: id
       ↳ Response: { success: true }

POST   /api/pisos-edificio/batch
       ↳ Crear múltiples pisos (rango)
       ↳ Body: { pisoMinimo, pisoMaximo, galeriaId }
       ↳ Response: Array de pisos creados
```

---

## 📊 Estructura de Datos Esperada

### Objeto Piso:
```javascript
{
  id: 1,                          // number - ID único
  numero: -2,                     // number - (-2, -1, 0, 1, 2, ...)
  nombre: "Sótano 2",            // string - Nombre legible
  galeriaId: 5,                  // number - FK a galería
  activo: true,                  // boolean - Estado del piso
  descripcion: "Área de bodega", // string (nullable)
  createdAt?: "2024-01-15",      // datetime (opcional)
  updatedAt?: "2024-01-15"       // datetime (opcional)
}
```

### Petición Batch Create:
```javascript
{
  pisoMinimo: -2,      // number - Sótano 2 (negativo)
  pisoMaximo: 5,       // number - Piso 5 (positivo)
  galeriaId: 5         // number - ID de galería
}
```

---

## 🎯 Pasos para Integrar con Backend

### 1. Crear Entidad en Domain
```csharp
// En GaleriaApi.Domain/Entities/Piso.cs
public class Piso
{
    public int Id { get; set; }
    public int Numero { get; set; }             // -2, -1, 0, 1, 2, ...
    public string Nombre { get; set; }          // "Sótano 2", "Planta Baja", "Piso 1"
    public string? Descripcion { get; set; }
    public int GaleriaId { get; set; }          // Foreign Key
    public bool Activo { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
    
    // Navigation
    public Galeria Galeria { get; set; }
}
```

### 2. Crear Repository en Infrastructure
```csharp
// En GaleriaApi.Infrastructure/Repositories/PisoRepository.cs
public class PisoRepository : BaseRepository<Piso>
{
    public PisoRepository(GaleriaDbContext context) : base(context) { }
    
    public async Task<List<Piso>> GetByGaleriaAsync(int galeriaId)
        => await _dbSet.Where(p => p.GaleriaId == galeriaId)
                       .OrderBy(p => p.Numero)
                       .ToListAsync();
}
```

### 3. Crear DTOs en Application
```csharp
// En GaleriaApi.Application/Dtos/PisoDto.cs
public class CreatePisoDto
{
    public int Numero { get; set; }
    public string Nombre { get; set; }
    public string? Descripcion { get; set; }
    public int GaleriaId { get; set; }
    public bool Activo { get; set; } = true;
}

public class UpdatePisoDto
{
    public int Numero { get; set; }
    public string Nombre { get; set; }
    public string? Descripcion { get; set; }
    public bool Activo { get; set; }
}

public class BatchCreatePisosDto
{
    public int PisoMinimo { get; set; }
    public int PisoMaximo { get; set; }
    public int GaleriaId { get; set; }
}

public class PisoResponseDto
{
    public int Id { get; set; }
    public int Numero { get; set; }
    public string Nombre { get; set; }
    public string? Descripcion { get; set; }
    public int GaleriaId { get; set; }
    public bool Activo { get; set; }
    public DateTime CreatedAt { get; set; }
}
```

### 4. Crear Controller
```csharp
// En GaleriaApi.Api/Controllers/PisosController.cs
[ApiController]
[Route("api/[controller]")]
[Authorize]
public class PisosEdificioController : ControllerBase
{
    private readonly IPisoService _pisoService;

    public PisosEdificioController(IPisoService pisoService)
        => _pisoService = pisoService;

    [HttpGet]
    public async Task<IActionResult> GetAll(CancellationToken cancellationToken)
        => Ok(await _pisoService.GetAllAsync(cancellationToken));

    [HttpGet("galeria/{galeriaId}")]
    public async Task<IActionResult> GetByGaleria(int galeriaId, CancellationToken cancellationToken)
        => Ok(await _pisoService.GetByGaleriaAsync(galeriaId, cancellationToken));

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id, CancellationToken cancellationToken)
    {
        var piso = await _pisoService.GetByIdAsync(id, cancellationToken);
        return piso == null ? NotFound() : Ok(piso);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreatePisoDto dto, CancellationToken cancellationToken)
        => CreatedAtAction(nameof(GetById), new { id = (await _pisoService.CreateAsync(dto, cancellationToken)).Id },
            await _pisoService.CreateAsync(dto, cancellationToken));

    [HttpPost("batch")]
    public async Task<IActionResult> BatchCreate([FromBody] BatchCreatePisosDto dto, CancellationToken cancellationToken)
        => Ok(await _pisoService.BatchCreateAsync(dto, cancellationToken));

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdatePisoDto dto, CancellationToken cancellationToken)
        => Ok(await _pisoService.UpdateAsync(id, dto, cancellationToken));

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id, CancellationToken cancellationToken)
    {
        await _pisoService.DeleteAsync(id, cancellationToken);
        return NoContent();
    }
}
```

### 5. Crear Service en Application
```csharp
// En GaleriaApi.Application/Services/PisoService.cs
public class PisoService : IPisoService
{
    private readonly IPisoRepository _pisoRepository;
    private readonly IMapper _mapper;

    public PisoService(IPisoRepository pisoRepository, IMapper mapper)
    {
        _pisoRepository = pisoRepository;
        _mapper = mapper;
    }

    public async Task<List<PisoResponseDto>> GetAllAsync(CancellationToken cancellationToken)
    {
        var pisos = await _pisoRepository.GetAllAsync(cancellationToken);
        return _mapper.Map<List<PisoResponseDto>>(pisos);
    }

    public async Task<List<PisoResponseDto>> GetByGaleriaAsync(int galeriaId, CancellationToken cancellationToken)
    {
        var pisos = await _pisoRepository.GetByGaleriaAsync(galeriaId);
        return _mapper.Map<List<PisoResponseDto>>(pisos);
    }

    public async Task<PisoResponseDto?> GetByIdAsync(int id, CancellationToken cancellationToken)
    {
        var piso = await _pisoRepository.GetByIdAsync(id, cancellationToken);
        return _mapper.Map<PisoResponseDto?>(piso);
    }

    public async Task<PisoResponseDto> CreateAsync(CreatePisoDto dto, CancellationToken cancellationToken)
    {
        var piso = _mapper.Map<Piso>(dto);
        piso.CreatedAt = DateTime.UtcNow;
        piso.UpdatedAt = DateTime.UtcNow;

        await _pisoRepository.AddAsync(piso, cancellationToken);
        return _mapper.Map<PisoResponseDto>(piso);
    }

    public async Task<List<PisoResponseDto>> BatchCreateAsync(BatchCreatePisosDto dto, CancellationToken cancellationToken)
    {
        var pisos = new List<Piso>();
        for (int i = dto.PisoMinimo; i <= dto.PisoMaximo; i++)
        {
            pisos.Add(new Piso
            {
                Numero = i,
                Nombre = FormatNombrePiso(i),
                GaleriaId = dto.GaleriaId,
                Activo = true,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            });
        }

        await _pisoRepository.AddRangeAsync(pisos, cancellationToken);
        return _mapper.Map<List<PisoResponseDto>>(pisos);
    }

    public async Task<PisoResponseDto> UpdateAsync(int id, UpdatePisoDto dto, CancellationToken cancellationToken)
    {
        var piso = await _pisoRepository.GetByIdAsync(id, cancellationToken);
        if (piso == null) throw new KeyNotFoundException("Piso no encontrado");

        piso.Numero = dto.Numero;
        piso.Nombre = dto.Nombre;
        piso.Descripcion = dto.Descripcion;
        piso.Activo = dto.Activo;
        piso.UpdatedAt = DateTime.UtcNow;

        await _pisoRepository.UpdateAsync(piso, cancellationToken);
        return _mapper.Map<PisoResponseDto>(piso);
    }

    public async Task DeleteAsync(int id, CancellationToken cancellationToken)
    {
        var piso = await _pisoRepository.GetByIdAsync(id, cancellationToken);
        if (piso == null) throw new KeyNotFoundException("Piso no encontrado");

        await _pisoRepository.DeleteAsync(piso, cancellationToken);
    }

    private string FormatNombrePiso(int numero)
    {
        if (numero < 0) return $"Sótano {Math.Abs(numero)}";
        if (numero == 0) return "Planta Baja";
        return $"Piso {numero}";
    }
}
```

### 6. Registrar en DependencyInjection
```csharp
// En GaleriaApi.Application/DependencyInjection.cs
public static IServiceCollection AddApplication(this IServiceCollection services)
{
    services.AddScoped<IPisoService, PisoService>();
    // ... otros servicios
    return services;
}

// En GaleriaApi.Infrastructure/DependencyInjection.cs
public static IServiceCollection AddInfrastructure(this IServiceCollection services)
{
    services.AddScoped<IPisoRepository, PisoRepository>();
    // ... otros repositorios
    return services;
}
```

### 7. Descomentar Código en Frontend
Una vez que el Backend esté listo, descomentar las siguientes líneas en `Pisos.jsx`:

```javascript
// En cargarPisos()
const data = await pisosEdificioService.getPisosByGaleria(selectedGaleria.id);
setPisos(data);

// En handleCrearRango()
await pisosEdificioService.batchCreatePisos({...});

// En guardarEdicion()
await pisosEdificioService.updatePiso(editingId, editingData);

// En handleAgregarPiso()
await pisosEdificioService.createPiso(nuevoPiso);

// En handleEliminarPiso()
await pisosEdificioService.deletePiso(id);
```

---

## 🧪 Testing

### Casos de Uso:
1. ✅ Crear rango -2 a 5 (genera: Sótano 2, Sótano 1, Planta Baja, Piso 1, Piso 2, Piso 3, Piso 4, Piso 5)
2. ✅ Editar nombre de piso individual
3. ✅ Agregar piso individual
4. ✅ Eliminar piso
5. ✅ Toggle estado (activo/inactivo)
6. ✅ Persistencia en localStorage (actual)
7. ✅ Cambiar de galería y mantener pisos separados

---

## 📝 Notas Importantes

- **Estado Actual**: El módulo usa `localStorage` para persistencia temporal
- **Próximos Pasos**: Descomentar llamadas a API cuando Backend esté listo
- **Validaciones**: Incluidas en Frontend (número mínimo < máximo)
- **Permisos**: Route protegida por `@Authorize` en Backend (ya configurado)
- **Galerías**: Los pisos están asociados a la galería/empresa del usuario autenticado

