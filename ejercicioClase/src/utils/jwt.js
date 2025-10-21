import jwt from 'jsonwebtoken';

/**
 * Utilidades para manejo de JWT
 */
export class JwtUtils {

  /**
   * Generar token JWT
   * @param {Object} payload - Datos a incluir en el token
   * @param {string} expiresIn - Tiempo de expiración (ej: '7d', '24h', '30m')
   * @returns {string} Token JWT firmado
   */
  static generarToken(payload, expiresIn = '7d') {
    return jwt.sign(
      payload,
      process.env.JWT_SECRET,
      {
        expiresIn,
        issuer: 'sistema-inventario',
        audience: 'sistema-inventario-users'
      }
    );
  }

  /**
   * Verificar y decodificar token JWT
   * @param {string} token - Token JWT a verificar
   * @returns {Object} Payload decodificado del token
   */
  static verificarToken(token) {
    try {
      return jwt.verify(
        token,
        process.env.JWT_SECRET,
        {
          issuer: 'sistema-inventario',
          audience: 'sistema-inventario-users'
        }
      );
    } catch (error) {
      if (error.name === 'TokenExpiredError') {
        throw new Error('Token expirado');
      } else if (error.name === 'JsonWebTokenError') {
        throw new Error('Token inválido');
      } else if (error.name === 'NotBeforeError') {
        throw new Error('Token no activo aún');
      } else {
        throw new Error('Error al verificar token');
      }
    }
  }

  /**
   * Extraer token del header Authorization
   * @param {string} authHeader - Header Authorization (ej: "Bearer token")
   * @returns {string|null} Token JWT o null si no es válido
   */
  static extraerToken(authHeader) {
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return null;
    }

    return authHeader.substring(7); // Remover "Bearer "
  }

  /**
   * Crear payload estándar para token de usuario
   * @param {Object} usuario - Datos del usuario
   * @returns {Object} Payload para el token
   */
  static crearPayloadUsuario(usuario) {
    return {
      id: usuario.id,
      email: usuario.email,
      nombre: usuario.nombre,
      rol: usuario.rol,
      tipo: 'usuario'
    };
  }

  /**
   * Verificar si el token está próximo a expirar
   * @param {string} token - Token JWT
   * @param {number} minutosAnticipacion - Minutos antes de expiración para considerar como próximo
   * @returns {boolean} True si está próximo a expirar
   */
  static estaProximoAExpirar(token, minutosAnticipacion = 30) {
    try {
      const decoded = this.verificarToken(token);
      const ahora = Math.floor(Date.now() / 1000);
      const tiempoRestante = decoded.exp - ahora;
      const minutosRestantes = tiempoRestante / 60;

      return minutosRestantes <= minutosAnticipacion;
    } catch (error) {
      return false;
    }
  }

  /**
   * Obtener tiempo restante de un token en segundos
   * @param {string} token - Token JWT
   * @returns {number|null} Segundos restantes o null si hay error
   */
  static obtenerTiempoRestante(token) {
    try {
      const decoded = this.verificarToken(token);
      const ahora = Math.floor(Date.now() / 1000);
      return Math.max(0, decoded.exp - ahora);
    } catch (error) {
      return null;
    }
  }

  /**
   * Refrescar token (generar uno nuevo con la misma información)
   * @param {string} token - Token JWT actual
   * @param {string} expiresIn - Nuevo tiempo de expiración
   * @returns {string} Nuevo token JWT
   */
  static refrescarToken(token, expiresIn = '7d') {
    try {
      const payload = this.verificarToken(token);
      // Remover propiedades específicas de JWT
      const { iat, exp, nbf, jti, aud, iss, ...datosUsuario } = payload;

      return this.generarToken(datosUsuario, expiresIn);
    } catch (error) {
      throw new Error('No se pudo refrescar el token: ' + error.message);
    }
  }
}

export default JwtUtils;