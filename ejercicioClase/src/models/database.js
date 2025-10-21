import pkg from 'pg';
const { Pool } = pkg;

// Configuración de la conexión a PostgreSQL usando variables de entorno
const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  // Configuración adicional para mejor rendimiento y seguridad
  max: 20, // máximo número de clientes en el pool
  idleTimeoutMillis: 30000, // cierra clientes idle después de 30 segundos
  connectionTimeoutMillis: 2000, // retorna error después de 2 segundos si no se conecta
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

/**
 * Función para ejecutar consultas SQL
 * @param {string} text - Consulta SQL
 * @param {Array} params - Parámetros de la consulta
 * @returns {Promise} Resultado de la consulta
 */
export const query = async (text, params) => {
  const start = Date.now();
  try {
    const res = await pool.query(text, params);
    const duration = Date.now() - start;
    console.log('Consulta ejecutada:', {
      text,
      duration: `${duration}ms`,
      rows: res.rowCount,
      params
    });
    return res;
  } catch (error) {
    console.error('Error en consulta:', error);
    throw error;
  }
};

/**
 * Función para ejecutar múltiples consultas en una transacción
 * @param {Function} callback - Función que recibe el cliente de la transacción
 * @returns {Promise} Resultado de la transacción
 */
export const transaction = async (callback) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await callback(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error en transacción:', error);
    throw error;
  } finally {
    client.release();
  }
};

/**
 * Función para probar la conexión a la base de datos
 */
export const testConnection = async () => {
  try {
    const res = await query('SELECT NOW()');
    console.log('✅ Conexión a base de datos exitosa:', res.rows[0].now);
    return true;
  } catch (error) {
    console.error('❌ Error de conexión a base de datos:', error.message);
    return false;
  }
};

/**
 * Función para cerrar el pool de conexiones
 */
export const closePool = () => {
  pool.end(() => {
    console.log('Pool de conexiones cerrado');
  });
};

export default pool;