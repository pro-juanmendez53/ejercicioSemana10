import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import { testConnection } from './src/models/database.js';

// Importar rutas
import authRoutes from './src/routes/auth.js';
import usuarioRoutes from './src/routes/usuarios.js';
import productoRoutes from './src/routes/productos.js';
import categoriaRoutes from './src/routes/categorias.js';
import proveedorRoutes from './src/routes/proveedores.js';
import movimientoRoutes from './src/routes/movimientos.js';

// Configurar variables de entorno
dotenv.config();

// Crear aplicación Express
const app = express();
const PORT = process.env.PORT || 3000;

// Configuración de seguridad y middlewares básicos
app.use(helmet()); // Seguridad de headers HTTP

// Configuración de CORS
app.use(cors({
  origin: process.env.NODE_ENV === 'production'
    ? process.env.FRONTEND_URL || false
    : ['http://localhost:3000', 'http://localhost:3001', 'http://localhost:8080'],
  credentials: true
}));

// Configuración de rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutos por defecto
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100, // límite por ventana por IP
  message: {
    error: true,
    message: 'Demasiadas solicitudes desde esta IP, intenta de nuevo más tarde',
    code: 'RATE_LIMIT_EXCEEDED'
  },
  standardHeaders: true,
  legacyHeaders: false
});

app.use(limiter);

// Middlewares para parsear JSON y datos de formularios
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Middleware para logging de requests
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.originalUrl} - IP: ${req.ip}`);
  next();
});

// Health check endpoint
app.get('/health', async (req, res) => {
  const dbConnected = await testConnection();

  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development',
    database: dbConnected ? 'connected' : 'disconnected',
    version: process.env.npm_package_version || '1.0.0'
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/usuarios', usuarioRoutes);
app.use('/api/productos', productoRoutes);
app.use('/api/categorias', categoriaRoutes);
app.use('/api/proveedores', proveedorRoutes);
app.use('/api/movimientos', movimientoRoutes);

// Middleware para manejar rutas no encontradas (404)
app.use('*', (req, res) => {
  res.status(404).json({
    error: true,
    message: 'Ruta no encontrada',
    code: 'ROUTE_NOT_FOUND',
    availableRoutes: {
      auth: '/api/auth',
      usuarios: '/api/usuarios',
      productos: '/api/productos',
      categorias: '/api/categorias',
      proveedores: '/api/proveedores',
      movimientos: '/api/movimientos'
    }
  });
});

// Middleware global para manejo de errores
app.use((error, req, res, next) => {
  console.error('Error no manejado:', error);

  // Si el error es conocido (tiene código personalizado), usarlo
  if (error.code) {
    return res.status(error.status || 500).json({
      error: true,
      message: error.message,
      code: error.code
    });
  }

  // Error interno del servidor para errores desconocidos
  res.status(500).json({
    error: true,
    message: 'Error interno del servidor',
    code: 'INTERNAL_SERVER_ERROR'
  });
});

// Función para iniciar el servidor
const startServer = async () => {
  try {
    console.log('🚀 Iniciando servidor...');

    // Probar conexión a la base de datos
    const dbConnected = await testConnection();
    if (!dbConnected) {
      console.error('❌ No se pudo conectar a la base de datos');
      process.exit(1);
    }

    // Iniciar servidor
    app.listen(PORT, () => {
      console.log(`✅ Servidor iniciado exitosamente`);
      console.log(`🌐 Servidor corriendo en: http://localhost:${PORT}`);
      console.log(`📚 Documentación API: http://localhost:${PORT}/api/docs`);
      console.log(`🏥 Health check: http://localhost:${PORT}/health`);
      console.log(`🔐 Entorno: ${process.env.NODE_ENV || 'development'}`);
      console.log(`⏱️  Timestamp: ${new Date().toISOString()}`);
    });

  } catch (error) {
    console.error('❌ Error al iniciar servidor:', error);
    process.exit(1);
  }
};

// Manejo de señales de cierre graceful
process.on('SIGTERM', () => {
  console.log('📴 SIGTERM recibido, cerrando servidor...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('📴 SIGINT recibido, cerrando servidor...');
  process.exit(0);
});

// Iniciar servidor si este archivo es ejecutado directamente
if (import.meta.url === `file://${process.argv[1]}`) {
  startServer();
}

export default app;