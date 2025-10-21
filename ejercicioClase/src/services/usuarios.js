import { query, transaction } from '../models/database.js';

/**
 * Servicio para operaciones CRUD de usuarios
 */
export class UsuarioService {

  /**
   * Crear un nuevo usuario
   * @param {Object} usuarioData - Datos del usuario
   * @returns {Promise<Object>} Usuario creado
   */
  static async crear(usuarioData) {
    const { nombre, email, password, rol = 'usuario' } = usuarioData;

    // Verificar si el email ya existe
    const existingUser = await query(
      'SELECT id FROM usuarios WHERE email = $1',
      [email]
    );

    if (existingUser.rows.length > 0) {
      throw new Error('El email ya está registrado');
    }

    const result = await query(
      `INSERT INTO usuarios (nombre, email, password, rol)
       VALUES ($1, $2, $3, $4)
       RETURNING id, nombre, email, rol, created_at`,
      [nombre, email, password, rol]
    );

    return result.rows[0];
  }

  /**
   * Obtener usuario por email (para login)
   * @param {string} email - Email del usuario
   * @returns {Promise<Object>} Datos del usuario
   */
  static async obtenerPorEmail(email) {
    const result = await query(
      'SELECT id, nombre, email, password, rol, created_at FROM usuarios WHERE email = $1',
      [email]
    );

    return result.rows[0] || null;
  }

  /**
   * Obtener usuario por ID
   * @param {number} id - ID del usuario
   * @returns {Promise<Object>} Datos del usuario
   */
  static async obtenerPorId(id) {
    const result = await query(
      'SELECT id, nombre, email, rol, created_at FROM usuarios WHERE id = $1',
      [id]
    );

    return result.rows[0] || null;
  }

  /**
   * Obtener todos los usuarios (sin password)
   * @returns {Promise<Array>} Lista de usuarios
   */
  static async obtenerTodos() {
    const result = await query(
      'SELECT id, nombre, email, rol, created_at FROM usuarios ORDER BY created_at DESC'
    );

    return result.rows;
  }

  /**
   * Actualizar usuario
   * @param {number} id - ID del usuario
   * @param {Object} usuarioData - Datos a actualizar
   * @returns {Promise<Object>} Usuario actualizado
   */
  static async actualizar(id, usuarioData) {
    const { nombre, email, rol } = usuarioData;

    // Verificar si el email ya existe (si se está cambiando)
    if (email) {
      const existingUser = await query(
        'SELECT id FROM usuarios WHERE email = $1 AND id != $2',
        [email, id]
      );

      if (existingUser.rows.length > 0) {
        throw new Error('El email ya está registrado');
      }
    }

    const campos = [];
    const valores = [];
    let contador = 1;

    if (nombre) {
      campos.push(`nombre = $${contador}`);
      valores.push(nombre);
      contador++;
    }

    if (email) {
      campos.push(`email = $${contador}`);
      valores.push(email);
      contador++;
    }

    if (rol) {
      campos.push(`rol = $${contador}`);
      valores.push(rol);
      contador++;
    }

    if (campos.length === 0) {
      throw new Error('No hay campos para actualizar');
    }

    valores.push(id);

    const result = await query(
      `UPDATE usuarios SET ${campos.join(', ')}, updated_at = NOW()
       WHERE id = $${contador}
       RETURNING id, nombre, email, rol, created_at`,
      valores
    );

    if (result.rows.length === 0) {
      throw new Error('Usuario no encontrado');
    }

    return result.rows[0];
  }

  /**
   * Eliminar usuario
   * @param {number} id - ID del usuario
   * @returns {Promise<boolean>} True si se eliminó
   */
  static async eliminar(id) {
    const result = await query(
      'DELETE FROM usuarios WHERE id = $1 RETURNING id',
      [id]
    );

    return result.rows.length > 0;
  }

  /**
   * Cambiar contraseña de usuario
   * @param {number} id - ID del usuario
   * @param {string} nuevaPassword - Nueva contraseña
   * @returns {Promise<Object>} Usuario actualizado
   */
  static async cambiarPassword(id, nuevaPassword) {
    const result = await query(
      `UPDATE usuarios SET password = $1, updated_at = NOW()
       WHERE id = $2
       RETURNING id, nombre, email, rol, created_at`,
      [nuevaPassword, id]
    );

    if (result.rows.length === 0) {
      throw new Error('Usuario no encontrado');
    }

    return result.rows[0];
  }
}

export default UsuarioService;