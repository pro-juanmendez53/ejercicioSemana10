import JwtUtils from '../utils/jwt.js';
import UsuarioService from '../services/usuarios.js';

/**
 * Middleware para verificar autenticación JWT
 */
export const verificarToken = async (req, res, next) => {
  try {
    // Extraer token del header Authorization
    const authHeader = req.headers.authorization;
    const token = JwtUtils.extraerToken(authHeader);

    if (!token) {
      return res.status(401).json({
        error: true,
        message: 'Token de acceso requerido',
        code: 'TOKEN_REQUERIDO'
      });
    }

    // Verificar token
    const payload = JwtUtils.verificarToken(token);

    // Verificar que el usuario aún existe en la base de datos
    const usuario = await UsuarioService.obtenerPorId(payload.id);

    if (!usuario) {
      return res.status(401).json({
        error: true,
        message: 'Usuario no encontrado',
        code: 'USUARIO_NO_ENCONTRADO'
      });
    }

    // Agregar información del usuario al request
    req.usuario = {
      id: usuario.id,
      email: usuario.email,
      nombre: usuario.nombre,
      rol: usuario.rol
    };

    // Agregar información del token para posibles usos posteriores
    req.tokenInfo = {
      exp: payload.exp,
      iat: payload.iat,
      tiempoRestante: JwtUtils.obtenerTiempoRestante(token)
    };

    next();

  } catch (error) {
    console.error('Error en middleware de autenticación:', error);

    if (error.message === 'Token expirado') {
      return res.status(401).json({
        error: true,
        message: 'Token expirado',
        code: 'TOKEN_EXPIRADO'
      });
    } else if (error.message === 'Token inválido') {
      return res.status(401).json({
        error: true,
        message: 'Token inválido',
        code: 'TOKEN_INVALIDO'
      });
    } else {
      return res.status(401).json({
        error: true,
        message: 'Error de autenticación',
        code: 'ERROR_AUTENTICACION'
      });
    }
  }
};

/**
 * Middleware opcional para verificar autenticación JWT
 * Si no hay token, continúa sin agregar usuario al request
 */
export const verificarTokenOpcional = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const token = JwtUtils.extraerToken(authHeader);

    if (token) {
      const payload = JwtUtils.verificarToken(token);
      const usuario = await UsuarioService.obtenerPorId(payload.id);

      if (usuario) {
        req.usuario = {
          id: usuario.id,
          email: usuario.email,
          nombre: usuario.nombre,
          rol: usuario.rol
        };
        req.tokenInfo = {
          exp: payload.exp,
          iat: payload.iat,
          tiempoRestante: JwtUtils.obtenerTiempoRestante(token)
        };
      }
    }

    next();
  } catch (error) {
    // En modo opcional, ignorar errores de token y continuar
    next();
  }
};

export default verificarToken;