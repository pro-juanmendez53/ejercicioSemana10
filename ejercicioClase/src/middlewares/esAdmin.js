import UsuarioService from '../services/usuarios.js';

/**
 * Middleware para verificar si el usuario autenticado es administrador
 * Solo permite acceso si el usuario tiene rol 'admin'
 */
export const esAdmin = async (req, res, next) => {
  try {
    // Verificar que haya un usuario autenticado
    if (!req.usuario) {
      return res.status(401).json({
        error: true,
        message: 'Autenticación requerida',
        code: 'AUTENTICACION_REQUERIDA'
      });
    }

    // Verificar que el usuario tenga rol de administrador
    if (req.usuario.rol !== 'admin') {
      return res.status(403).json({
        error: true,
        message: 'Acceso denegado. Se requieren permisos de administrador',
        code: 'PERMISOS_INSUFICIENTES',
        detalles: {
          rol_requerido: 'admin',
          rol_usuario: req.usuario.rol
        }
      });
    }

    // Si llega aquí, el usuario es admin
    next();

  } catch (error) {
    console.error('Error en middleware esAdmin:', error);

    return res.status(500).json({
      error: true,
      message: 'Error interno del servidor',
      code: 'ERROR_INTERNO'
    });
  }
};

/**
 * Middleware para verificar si el usuario es administrador o el propietario del recurso
 * Útil para operaciones como actualizar perfil propio
 */
export const esAdminOPropietario = (idParam = 'id') => {
  return async (req, res, next) => {
    try {
      if (!req.usuario) {
        return res.status(401).json({
          error: true,
          message: 'Autenticación requerida',
          code: 'AUTENTICACION_REQUERIDA'
        });
      }

      const esAdmin = req.usuario.rol === 'admin';
      const esPropietario = req.usuario.id === parseInt(req.params[idParam]);

      if (!esAdmin && !esPropietario) {
        return res.status(403).json({
          error: true,
          message: 'Acceso denegado. Se requieren permisos de administrador o ser el propietario del recurso',
          code: 'PERMISOS_INSUFICIENTES',
          detalles: {
            rol_requerido: 'admin',
            propietario_requerido: true,
            rol_usuario: req.usuario.rol,
            id_usuario: req.usuario.id,
            id_recurso: req.params[idParam]
          }
        });
      }

      next();

    } catch (error) {
      console.error('Error en middleware esAdminOPropietario:', error);

      return res.status(500).json({
        error: true,
        message: 'Error interno del servidor',
        code: 'ERROR_INTERNO'
      });
    }
  };
};

/**
 * Middleware para verificar permisos específicos según el rol del usuario
 * @param {Array} rolesPermitidos - Array de roles permitidos ['admin', 'usuario']
 */
export const tieneRol = (rolesPermitidos) => {
  return async (req, res, next) => {
    try {
      if (!req.usuario) {
        return res.status(401).json({
          error: true,
          message: 'Autenticación requerida',
          code: 'AUTENTICACION_REQUERIDA'
        });
      }

      if (!rolesPermitidos.includes(req.usuario.rol)) {
        return res.status(403).json({
          error: true,
          message: `Acceso denegado. Roles permitidos: ${rolesPermitidos.join(', ')}`,
          code: 'PERMISOS_INSUFICIENTES',
          detalles: {
            roles_permitidos: rolesPermitidos,
            rol_usuario: req.usuario.rol
          }
        });
      }

      next();

    } catch (error) {
      console.error('Error en middleware tieneRol:', error);

      return res.status(500).json({
        error: true,
        message: 'Error interno del servidor',
        code: 'ERROR_INTERNO'
      });
    }
  };
};

export default esAdmin;