# 📋 Documentación API - Sistema de Gestión de Inventario

## 🚀 Introducción

Este es un backend API RESTful completo para un sistema de gestión de inventario desarrollado con Node.js, Express y PostgreSQL. El sistema permite gestionar productos, categorías, proveedores, usuarios y movimientos de inventario con autenticación JWT y control de acceso basado en roles.

## 🏗️ Arquitectura del Sistema

### Tecnologías Utilizadas
- **Backend**: Node.js + Express.js
- **Base de Datos**: PostgreSQL (Supabase)
- **Autenticación**: JWT (JSON Web Tokens)
- **Seguridad**: Helmet, CORS, Rate Limiting
- **Validación**: Joi (integrado en validaciones manuales)
- **Encriptación**: bcryptjs para contraseñas

### Estructura del Proyecto
```
/
├── src/
│   ├── controllers/     # Lógica de negocio y manejo de requests
│   ├── routes/         # Definición de rutas API
│   ├── middlewares/    # Middlewares personalizados (auth, esAdmin)
│   ├── services/       # Capa de servicios para operaciones DB
│   ├── utils/         # Utilidades (JWT, helpers)
│   └── models/        # Configuración de base de datos
├── index.js           # Punto de entrada principal
├── package.json       # Dependencias y scripts
├── .env              # Variables de entorno
└── documentación.md  # Esta documentación
```

## 🗄️ Configuración de Base de Datos

### 1. Crear las Tablas Principales

Ejecuta el siguiente SQL en tu base de datos PostgreSQL/Supabase:

```sql
-- Crear tabla categorias
CREATE TABLE categorias (
    id BIGSERIAL PRIMARY KEY,
    nombre TEXT NOT NULL,
    descripcion TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Crear tabla proveedores
CREATE TABLE proveedores (
    id BIGSERIAL PRIMARY KEY,
    nombre TEXT NOT NULL,
    contacto TEXT,
    email TEXT,
    telefono TEXT,
    direccion TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Crear tabla productos
CREATE TABLE productos (
    id BIGSERIAL PRIMARY KEY,
    nombre TEXT NOT NULL,
    descripcion TEXT,
    precio NUMERIC(10,2) NOT NULL,
    stock_actual INTEGER NOT NULL DEFAULT 0,
    stock_minimo INTEGER NOT NULL DEFAULT 1,
    categoria_id BIGINT NOT NULL REFERENCES categorias(id) ON DELETE RESTRICT,
    activo BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Crear tabla movimientos_inventario
CREATE TABLE movimientos_inventario (
    id BIGSERIAL PRIMARY KEY,
    producto_id BIGINT NOT NULL REFERENCES productos(id) ON DELETE RESTRICT,
    tipo_movimiento TEXT NOT NULL CHECK (tipo_movimiento IN ('entrada', 'salida')),
    cantidad INTEGER NOT NULL,
    precio_unitario NUMERIC(10,2),
    proveedor_id BIGINT REFERENCES proveedores(id),
    motivo TEXT,
    fecha_movimiento TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### 2. Crear Tabla de Usuarios

Ejecuta el script ubicado en `src/models/create_usuarios_table.sql`:

```sql
-- Ejecutar el contenido del archivo create_usuarios_table.sql
-- Este incluye la creación de la tabla usuarios con usuario admin por defecto
```

## 🔧 Instalación y Configuración

### 1. Instalar Dependencias

```bash
npm install
```

### 2. Configurar Variables de Entorno

Edita el archivo `.env` con tus configuraciones:

```env
# Puerto del servidor
PORT=3000

# Configuración de la base de datos PostgreSQL (Supabase)
DB_HOST=your-supabase-host
DB_PORT=5432
DB_NAME=your-database-name
DB_USER=your-database-user
DB_PASSWORD=your-database-password

# Clave secreta para JWT (mínimo 32 caracteres)
JWT_SECRET=tu-clave-secreta-super-segura-para-jwt-minimo-32-caracteres

# Configuración de seguridad
NODE_ENV=development

# Límites de rate limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Tiempo de expiración del JWT
JWT_EXPIRES_IN=7d
```

### 3. Usuario Administrador por Defecto

Después de crear la tabla usuarios, tendrás un administrador por defecto:
- **Email**: admin@sistemainventario.com
- **Contraseña**: Admin123!
- **Rol**: admin

⚠️ **Importante**: Cambia la contraseña del administrador después del primer login.

## 🚀 Levantar el Proyecto

### Modo Desarrollo
```bash
npm run dev
```

### Modo Producción
```bash
npm start
```

El servidor se iniciará en `http://localhost:3000`

## 🔐 Autenticación y Autorización

### Obtener Token JWT

```bash
# Login con usuario administrador
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@sistemainventario.com",
    "password": "Admin123!"
  }'
```

### Usar Token en Requests

Incluye el token en el header `Authorization`:
```
Authorization: Bearer YOUR_JWT_TOKEN
```

### Roles de Usuario

- **admin**: Acceso completo a todas las funciones
- **usuario**: Acceso limitado (no puede eliminar recursos, solo lectura y creación)

## 📡 Endpoints de la API

### 🔑 Autenticación

#### POST /api/auth/register
Crear nuevo usuario (solo admin puede crear usuarios admin)

**Request:**
```json
{
  "nombre": "Juan Pérez",
  "email": "juan@empresa.com",
  "password": "password123",
  "rol": "usuario"
}
```

**Response:**
```json
{
  "error": false,
  "message": "Usuario registrado exitosamente",
  "data": {
    "id": 2,
    "nombre": "Juan Pérez",
    "email": "juan@empresa.com",
    "rol": "usuario",
    "created_at": "2024-01-01T00:00:00.000Z"
  }
}
```

#### POST /api/auth/login
Iniciar sesión y obtener token JWT

**Request:**
```json
{
  "email": "admin@sistemainventario.com",
  "password": "Admin123!"
}
```

**Response:**
```json
{
  "error": false,
  "message": "Login exitoso",
  "data": {
    "usuario": {
      "id": 1,
      "nombre": "Administrador",
      "email": "admin@sistemainventario.com",
      "rol": "admin"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expires_in": "7d"
  }
}
```

### 👥 Usuarios

#### GET /api/usuarios/perfil
Obtener perfil del usuario autenticado

#### GET /api/usuarios
Obtener todos los usuarios (solo admin)

#### GET /api/usuarios/{id}
Obtener usuario por ID (solo admin)

#### PUT /api/usuarios/{id}
Actualizar usuario (admin o propio usuario)

#### DELETE /api/usuarios/{id}
Eliminar usuario (solo admin)

#### PUT /api/usuarios/cambiar-password
Cambiar contraseña del usuario autenticado

### 📦 Productos

#### GET /api/productos
Obtener productos con filtros opcionales

**Query Parameters:**
- `activo`: boolean - Filtrar por estado activo
- `categoria_id`: integer - Filtrar por categoría
- `stock_bajo`: boolean - Mostrar productos con stock bajo

#### GET /api/productos/stock-bajo
Obtener productos con stock bajo

#### GET /api/productos/buscar?q=termino
Buscar productos por nombre o descripción

#### GET /api/productos/{id}
Obtener producto por ID

#### POST /api/productos
Crear nuevo producto

**Request:**
```json
{
  "nombre": "Laptop Dell",
  "descripcion": "Laptop para oficina",
  "precio": 1500.00,
  "stock_actual": 10,
  "stock_minimo": 2,
  "categoria_id": 1,
  "activo": true
}
```

#### PUT /api/productos/{id}
Actualizar producto

#### DELETE /api/productos/{id}
Eliminar producto (solo admin)

#### PUT /api/productos/{id}/ajustar-stock
Ajustar stock manualmente

**Request:**
```json
{
  "cantidad": 5,
  "motivo": "Ajuste de inventario físico"
}
```

### 📂 Categorías

#### GET /api/categorias
Obtener todas las categorías

#### GET /api/categorias/{id}
Obtener categoría por ID

#### GET /api/categorias/buscar?q=termino
Buscar categorías

#### POST /api/categorias
Crear nueva categoría

**Request:**
```json
{
  "nombre": "Electrónicos",
  "descripcion": "Productos electrónicos y computación"
}
```

#### PUT /api/categorias/{id}
Actualizar categoría

#### DELETE /api/categorias/{id}
Eliminar categoría (solo admin, solo si no tiene productos)

### 🏪 Proveedores

#### GET /api/proveedores
Obtener todos los proveedores

#### GET /api/proveedores/mas-activos?limite=10
Obtener proveedores más activos

#### GET /api/proveedores/{id}
Obtener proveedor por ID

#### GET /api/proveedores/buscar?q=termino
Buscar proveedores

#### POST /api/proveedores
Crear nuevo proveedor

**Request:**
```json
{
  "nombre": "Tech Solutions S.A.",
  "contacto": "María González",
  "email": "ventas@techsolutions.com",
  "telefono": "+502 1234-5678",
  "direccion": "Zona 10, Ciudad de Guatemala"
}
```

#### PUT /api/proveedores/{id}
Actualizar proveedor

#### DELETE /api/proveedores/{id}
Eliminar proveedor (solo admin, solo si no tiene movimientos)

### 📋 Movimientos de Inventario

#### GET /api/movimientos
Obtener movimientos con filtros

**Query Parameters:**
- `producto_id`: integer - Filtrar por producto
- `tipo_movimiento`: "entrada" | "salida" - Tipo de movimiento
- `proveedor_id`: integer - Filtrar por proveedor
- `fecha_desde`: string (YYYY-MM-DD) - Fecha inicio
- `fecha_hasta`: string (YYYY-MM-DD) - Fecha fin

#### GET /api/movimientos/estadisticas
Obtener estadísticas de movimientos

#### GET /api/movimientos/reporte?fecha_inicio=2024-01-01&fecha_fin=2024-01-31
Obtener reporte por período

#### GET /api/movimientos/producto/{producto_id}
Obtener movimientos de un producto

#### GET /api/movimientos/proveedor/{proveedor_id}
Obtener movimientos de un proveedor

#### GET /api/movimientos/{id}
Obtener movimiento por ID

#### POST /api/movimientos
Crear nuevo movimiento de inventario

**Request:**
```json
{
  "producto_id": 1,
  "tipo_movimiento": "entrada",
  "cantidad": 50,
  "precio_unitario": 100.00,
  "proveedor_id": 1,
  "motivo": "Compra de producto"
}
```

#### POST /api/movimientos/entrada-masiva
Crear entrada masiva de productos

**Request:**
```json
{
  "producto_id": 1,
  "cantidad_total": 100,
  "precio_unitario": 95.00,
  "proveedor_id": 1,
  "motivo": "Compra grande de productos",
  "items": [
    {
      "cantidad": 50,
      "precio_unitario": 95.00,
      "motivo": "Lote 1"
    },
    {
      "cantidad": 50,
      "precio_unitario": 95.00,
      "motivo": "Lote 2"
    }
  ]
}
```

#### DELETE /api/movimientos/{id}
Eliminar movimiento (solo admin, solo movimientos recientes < 24h)

## 🔒 Seguridad

### Características de Seguridad

1. **JWT Authentication**: Tokens firmados y verificados
2. **Password Hashing**: Contraseñas encriptadas con bcrypt
3. **Rate Limiting**: Protección contra ataques de fuerza bruta
4. **CORS**: Configuración controlada de orígenes
5. **Helmet**: Headers de seguridad HTTP
6. **Role-based Access Control**: Control de acceso por roles

### Middlewares de Seguridad

- `verificarToken`: Verifica autenticación JWT
- `esAdmin`: Verifica permisos de administrador
- `esAdminOPropietario`: Verifica admin o propietario del recurso

## ⚠️ Manejo de Errores

El API utiliza códigos de error estándar para facilitar el manejo del lado del cliente:

### Códigos de Error Comunes

- `TOKEN_REQUERIDO` (401): Token de autenticación requerido
- `TOKEN_EXPIRADO` (401): Token JWT expirado
- `PERMISOS_INSUFICIENTES` (403): No tiene permisos para la operación
- `DATOS_REQUERIDOS` (400): Faltan datos requeridos
- `RECURSO_NO_ENCONTRADO` (404): Recurso no encontrado
- `EMAIL_DUPLICADO` (409): Email ya registrado
- `ERROR_INTERNO` (500): Error interno del servidor

### Ejemplo de Respuesta de Error

```json
{
  "error": true,
  "message": "Stock insuficiente. Disponible: 5, Solicitado: 10",
  "code": "STOCK_INSUFICIENTE"
}
```

## 🧪 Ejemplos de Uso

### Ejemplo 1: Crear Categoría y Producto

```bash
# 1. Crear categoría
curl -X POST http://localhost:3000/api/categorias \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "nombre": "Electrónicos",
    "descripcion": "Productos electrónicos"
  }'

# 2. Crear producto
curl -X POST http://localhost:3000/api/productos \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "nombre": "Mouse Inalámbrico",
    "descripcion": "Mouse óptico inalámbrico",
    "precio": 25.50,
    "categoria_id": 1,
    "stock_actual": 100,
    "stock_minimo": 10
  }'
```

### Ejemplo 2: Registrar Movimiento de Entrada

```bash
curl -X POST http://localhost:3000/api/movimientos \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "producto_id": 1,
    "tipo_movimiento": "entrada",
    "cantidad": 50,
    "precio_unitario": 20.00,
    "proveedor_id": 1,
    "motivo": "Reposición de inventario"
  }'
```

### Ejemplo 3: Consultar Stock Bajo

```bash
curl -X GET "http://localhost:3000/api/productos/stock-bajo" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## 🔧 Configuración Avanzada

### Variables de Entorno Adicionales

```env
# Configuración de producción
NODE_ENV=production
FRONTEND_URL=https://yourdomain.com

# Timeouts de base de datos
DB_CONNECTION_TIMEOUT=5000
DB_IDLE_TIMEOUT=30000

# Configuración de logs
LOG_LEVEL=info
```

### Configuración de Base de Datos para Producción

```sql
-- Crear índices para mejorar rendimiento
CREATE INDEX idx_productos_categoria_activo ON productos(categoria_id, activo);
CREATE INDEX idx_productos_stock_bajo ON productos(stock_actual, stock_minimo);
CREATE INDEX idx_movimientos_fecha ON movimientos_inventario(fecha_movimiento);
CREATE INDEX idx_movimientos_producto ON movimientos_inventario(producto_id);
CREATE INDEX idx_movimientos_tipo ON movimientos_inventario(tipo_movimiento);
```

## 🚀 Despliegue en Producción

1. **Configurar variables de entorno para producción**
2. **Crear usuario administrador inicial en la base de datos**
3. **Configurar un servidor HTTPS con certificado SSL**
4. **Configurar un reverse proxy (Nginx recomendado)**
5. **Configurar monitoreo y logs**
6. **Realizar backups regulares de la base de datos**

## 📞 Soporte

Para soporte técnico o consultas sobre la implementación, revisa:

1. Esta documentación completa
2. Los comentarios en el código fuente
3. Los mensajes de error descriptivos del API
4. Los logs del servidor para debugging

## 🔄 Próximas Mejoras

- [ ] Implementación de caché (Redis)
- [ ] Sistema de logs avanzado
- [ ] API de reportes avanzados
- [ ] Sistema de notificaciones
- [ ] Tests automatizados
- [ ] Documentación con Swagger/OpenAPI
- [ ] Rate limiting avanzado por usuario
- [ ] Sistema de auditoría completo