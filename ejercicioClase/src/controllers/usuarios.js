import bcrypt from 'bcryptjs';
import UsuarioService from '../services/usuarios.js';
import JwtUtils from '../utils/jwt.js';

/**
 * Controlador para operaciones de usuarios
 */
export class UsuarioController {

  /**
   * Registrar un nuevo usuario
   */
  static async registrar(req, res) {
    try {
      const { nombre, email, password, rol = 'usuario' } = req.body;

      // Validar datos requeridos
      if (!nombre || !email || !password) {
        return res.status(400).json({
          error: true,
          message: 'Nombre, email y password son requeridos',
          code: 'DATOS_REQUERIDOS'
        });
      }

      // Validar formato de email
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({
          error: true,
          message: 'Formato de email inválido',
          code: 'EMAIL_INVALIDO'
        });
      }

      // Validar longitud de password
      if (password.length < 6) {
        return res.status(400).json({
          error: true,
          message: 'La contraseña debe tener al menos 6 caracteres',
          code: 'PASSWORD_CORTA'
        });
      }

      // Solo admin puede crear usuarios admin
      if (rol === 'admin' && (!req.usuario || req.usuario.rol !== 'admin')) {
        return res.status(403).json({
          error: true,
          message: 'Solo administradores pueden crear usuarios admin',
          code: 'PERMISOS_INSUFICIENTES'
        });
      }

      // Encriptar contraseña
      const saltRounds = 10;
      const hashedPassword = await bcrypt.hash(password, saltRounds);

      // Crear usuario
      const usuarioData = {
        nombre,
        email,
        password: hashedPassword,
        rol
      };

      const usuario = await UsuarioService.crear(usuarioData);

      // Remover contraseña de la respuesta
      const { password: _, ...usuarioResponse } = usuario;

      res.status(201).json({
        error: false,
        message: 'Usuario registrado exitosamente',
        data: usuarioResponse
      });

    } catch (error) {
      console.error('Error al registrar usuario:', error);

      if (error.message.includes('email ya está registrado')) {
        return res.status(409).json({
          error: true,
          message: 'El email ya está registrado',
          code: 'EMAIL_DUPLICADO'
        });
      }

      res.status(500).json({
        error: true,
        message: 'Error interno del servidor',
        code: 'ERROR_INTERNO'
      });
    }
  }

  /**
   * Login de usuario
   */
  static async login(req, res) {
    try {
      const { email, password } = req.body;

      // Validar datos requeridos
      if (!email || !password) {
        return res.status(400).json({
          error: true,
          message: 'Email y password son requeridos',
          code: 'DATOS_REQUERIDOS'
        });
      }

      // Obtener usuario por email
      const usuario = await UsuarioService.obtenerPorEmail(email);

      if (!usuario) {
        return res.status(401).json({
          error: true,
          message: 'Credenciales inválidas',
          code: 'CREDENCIALES_INVALIDAS'
        });
      }

      // Verificar contraseña
      const passwordValida = await bcrypt.compare(password, usuario.password);

      if (!passwordValida) {
        return res.status(401).json({
          error: true,
          message: 'Credenciales inválidas',
          code: 'CREDENCIALES_INVALIDAS'
        });
      }

      // Crear payload para JWT
      const payload = JwtUtils.crearPayloadUsuario(usuario);

      // Generar token
      const token = JwtUtils.generarToken(payload);

      // Datos para respuesta
      const usuarioResponse = {
        id: usuario.id,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol
      };

      res.json({
        error: false,
        message: 'Login exitoso',
        data: {
          usuario: usuarioResponse,
          token: token,
          expires_in: process.env.JWT_EXPIRES_IN || '7d'
        }
      });

    } catch (error) {
      console.error('Error en login:', error);

      res.status(500).json({
        error: true,
        message: 'Error interno del servidor',
        code: 'ERROR_INTERNO'
      });
    }
  }

  /**
   * Obtener perfil del usuario autenticado
   */
  static async obtenerPerfil(req, res) {
    try {
      const usuario = await UsuarioService.obtenerPorId(req.usuario.id);

      if (!usuario) {
        return res.status(404).json({
          error: true,
          message: 'Usuario no encontrado',
          code: 'USUARIO_NO_ENCONTRADO'
        });
      }

      // Remover contraseña de la respuesta
      const { password: _, ...usuarioResponse } = usuario;

      res.json({
        error: false,
        message: 'Perfil obtenido exitosamente',
        data: usuarioResponse
      });

    } catch (error) {
      console.error('Error al obtener perfil:', error);

      res.status(500).json({
        error: true,
        message: 'Error interno del servidor',
        code: 'ERROR_INTERNO'
      });
    }
  }

  /**
   * Obtener todos los usuarios (solo admin)
   */
  static async obtenerTodos(req, res) {
    try {
      const usuarios = await UsuarioService.obtenerTodos();

      // Remover contraseñas de la respuesta
      const usuariosResponse = usuarios.map(({ password: _, ...usuario }) => usuario);

      res.json({
        error: false,
        message: 'Usuarios obtenidos exitosamente',
        data: usuariosResponse
      });

    } catch (error) {
      console.error('Error al obtener usuarios:', error);

      res.status(500).json({
        error: true,
        message: 'Error interno del servidor',
        code: 'ERROR_INTERNO'
      });
    }
  }

  /**
   * Obtener usuario por ID (solo admin)
   */
  static async obtenerPorId(req, res) {
    try {
      const { id } = req.params;

      const usuario = await UsuarioService.obtenerPorId(id);

      if (!usuario) {
        return res.status(404).json({
          error: true,
          message: 'Usuario no encontrado',
          code: 'USUARIO_NO_ENCONTRADO'
        });
      }

      // Remover contraseña de la respuesta
      const { password: _, ...usuarioResponse } = usuario;

      res.json({
        error: false,
        message: 'Usuario obtenido exitosamente',
        data: usuarioResponse
      });

    } catch (error) {
      console.error('Error al obtener usuario por ID:', error);

      res.status(500).json({
        error: true,
        message: 'Error interno del servidor',
        code: 'ERROR_INTERNO'
      });
    }
  }

  /**
   * Actualizar usuario
   */
  static async actualizar(req, res) {
    try {
      const { id } = req.params;
      const { nombre, email, rol } = req.body;

      // Validar que el usuario solo pueda actualizar su propio perfil o que sea admin
      const esAdmin = req.usuario.rol === 'admin';
      const esPropietario = req.usuario.id === parseInt(id);

      if (!esAdmin && !esPropietario) {
        return res.status(403).json({
          error: true,
          message: 'No tienes permisos para actualizar este usuario',
          code: 'PERMISOS_INSUFICIENTES'
        });
      }

      // Validar formato de email si se proporciona
      if (email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
          return res.status(400).json({
            error: true,
            message: 'Formato de email inválido',
            code: 'EMAIL_INVALIDO'
          });
        }
      }

      // Solo admin puede cambiar roles
      if (rol && !esAdmin) {
        return res.status(403).json({
          error: true,
          message: 'Solo administradores pueden cambiar roles',
          code: 'PERMISOS_INSUFICIENTES'
        });
      }

      const usuarioData = { nombre, email, rol };
      const usuario = await UsuarioService.actualizar(id, usuarioData);

      // Remover contraseña de la respuesta
      const { password: _, ...usuarioResponse } = usuario;

      res.json({
        error: false,
        message: 'Usuario actualizado exitosamente',
        data: usuarioResponse
      });

    } catch (error) {
      console.error('Error al actualizar usuario:', error);

      if (error.message.includes('email ya está registrado')) {
        return res.status(409).json({
          error: true,
          message: 'El email ya está registrado',
          code: 'EMAIL_DUPLICADO'
        });
      }

      if (error.message.includes('Usuario no encontrado')) {
        return res.status(404).json({
          error: true,
          message: 'Usuario no encontrado',
          code: 'USUARIO_NO_ENCONTRADO'
        });
      }

      res.status(500).json({
        error: true,
        message: 'Error interno del servidor',
        code: 'ERROR_INTERNO'
      });
    }
  }

  /**
   * Eliminar usuario (solo admin)
   */
  static async eliminar(req, res) {
    try {
      const { id } = req.params;

      // No permitir que un usuario se elimine a sí mismo
      if (req.usuario.id === parseInt(id)) {
        return res.status(400).json({
          error: true,
          message: 'No puedes eliminar tu propio usuario',
          code: 'AUTO_ELIMINACION'
        });
      }

      const eliminado = await UsuarioService.eliminar(id);

      if (!eliminado) {
        return res.status(404).json({
          error: true,
          message: 'Usuario no encontrado',
          code: 'USUARIO_NO_ENCONTRADO'
        });
      }

      res.json({
        error: false,
        message: 'Usuario eliminado exitosamente'
      });

    } catch (error) {
      console.error('Error al eliminar usuario:', error);

      res.status(500).json({
        error: true,
        message: 'Error interno del servidor',
        code: 'ERROR_INTERNO'
      });
    }
  }

  /**
   * Cambiar contraseña
   */
  static async cambiarPassword(req, res) {
    try {
      const { password_actual, password_nueva } = req.body;

      if (!password_actual || !password_nueva) {
        return res.status(400).json({
          error: true,
          message: 'Password actual y nueva son requeridos',
          code: 'DATOS_REQUERIDOS'
        });
      }

      if (password_nueva.length < 6) {
        return res.status(400).json({
          error: true,
          message: 'La nueva contraseña debe tener al menos 6 caracteres',
          code: 'PASSWORD_CORTA'
        });
      }

      // Obtener usuario actual
      const usuario = await UsuarioService.obtenerPorId(req.usuario.id);

      if (!usuario) {
        return res.status(404).json({
          error: true,
          message: 'Usuario no encontrado',
          code: 'USUARIO_NO_ENCONTRADO'
        });
      }

      // Verificar contraseña actual
      const passwordValida = await bcrypt.compare(password_actual, usuario.password);

      if (!passwordValida) {
        return res.status(401).json({
          error: true,
          message: 'Contraseña actual incorrecta',
          code: 'PASSWORD_INCORRECTA'
        });
      }

      // Encriptar nueva contraseña
      const saltRounds = 10;
      const hashedPassword = await bcrypt.hash(password_nueva, saltRounds);

      // Actualizar contraseña
      await UsuarioService.cambiarPassword(req.usuario.id, hashedPassword);

      res.json({
        error: false,
        message: 'Contraseña cambiada exitosamente'
      });

    } catch (error) {
      console.error('Error al cambiar contraseña:', error);

      res.status(500).json({
        error: true,
        message: 'Error interno del servidor',
        code: 'ERROR_INTERNO'
      });
    }
  }
}

export default UsuarioController;