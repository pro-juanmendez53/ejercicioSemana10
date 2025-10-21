import { query } from '../models/database.js';

/**
 * Servicio para operaciones CRUD de proveedores
 */
export class ProveedorService {

  /**
   * Crear un nuevo proveedor
   * @param {Object} proveedorData - Datos del proveedor
   * @returns {Promise<Object>} Proveedor creado
   */
  static async crear(proveedorData) {
    const { nombre, contacto, email, telefono, direccion } = proveedorData;

    // Verificar si el email ya existe (si se proporciona)
    if (email) {
      const existingProveedor = await query(
        'SELECT id FROM proveedores WHERE email = $1',
        [email]
      );

      if (existingProveedor.rows.length > 0) {
        throw new Error('Ya existe un proveedor con ese email');
      }
    }

    const result = await query(
      `INSERT INTO proveedores (nombre, contacto, email, telefono, direccion)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, nombre, contacto, email, telefono, direccion, created_at`,
      [nombre, contacto, email, telefono, direccion]
    );

    return result.rows[0];
  }

  /**
   * Obtener proveedor por ID
   * @param {number} id - ID del proveedor
   * @returns {Promise<Object>} Datos del proveedor con estadísticas
   */
  static async obtenerPorId(id) {
    const result = await query(
      `SELECT p.id, p.nombre, p.contacto, p.email, p.telefono, p.direccion, p.created_at,
              (SELECT COUNT(*) FROM movimientos_inventario WHERE proveedor_id = p.id) as movimientos_count
       FROM proveedores p
       WHERE p.id = $1`,
      [id]
    );

    return result.rows[0] || null;
  }

  /**
   * Obtener todos los proveedores
   * @returns {Promise<Array>} Lista de proveedores con estadísticas
   */
  static async obtenerTodos() {
    const result = await query(
      `SELECT p.id, p.nombre, p.contacto, p.email, p.telefono, p.direccion, p.created_at,
              COALESCE(m.movimientos_count, 0) as movimientos_count
       FROM proveedores p
       LEFT JOIN (
         SELECT proveedor_id, COUNT(*) as movimientos_count
         FROM movimientos_inventario
         GROUP BY proveedor_id
       ) m ON p.id = m.proveedor_id
       ORDER BY p.nombre ASC`
    );

    return result.rows;
  }

  /**
   * Actualizar proveedor
   * @param {number} id - ID del proveedor
   * @param {Object} proveedorData - Datos a actualizar
   * @returns {Promise<Object>} Proveedor actualizado
   */
  static async actualizar(id, proveedorData) {
    const { nombre, contacto, email, telefono, direccion } = proveedorData;

    // Verificar si el email ya existe (si se está cambiando)
    if (email) {
      const existingProveedor = await query(
        'SELECT id FROM proveedores WHERE email = $1 AND id != $2',
        [email, id]
      );

      if (existingProveedor.rows.length > 0) {
        throw new Error('Ya existe un proveedor con ese email');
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

    if (contacto !== undefined) {
      campos.push(`contacto = $${contador}`);
      valores.push(contacto);
      contador++;
    }

    if (email !== undefined) {
      campos.push(`email = $${contador}`);
      valores.push(email);
      contador++;
    }

    if (telefono !== undefined) {
      campos.push(`telefono = $${contador}`);
      valores.push(telefono);
      contador++;
    }

    if (direccion !== undefined) {
      campos.push(`direccion = $${contador}`);
      valores.push(direccion);
      contador++;
    }

    if (campos.length === 0) {
      throw new Error('No hay campos para actualizar');
    }

    valores.push(id);

    const result = await query(
      `UPDATE proveedores SET ${campos.join(', ')}, updated_at = NOW()
       WHERE id = $${contador}
       RETURNING id, nombre, contacto, email, telefono, direccion, created_at`,
      valores
    );

    if (result.rows.length === 0) {
      throw new Error('Proveedor no encontrado');
    }

    return result.rows[0];
  }

  /**
   * Eliminar proveedor
   * @param {number} id - ID del proveedor
   * @returns {Promise<boolean>} True si se eliminó
   */
  static async eliminar(id) {
    // Verificar si hay movimientos asociados
    const movimientosAsociados = await query(
      'SELECT COUNT(*) as count FROM movimientos_inventario WHERE proveedor_id = $1',
      [id]
    );

    if (movimientosAsociados.rows[0].count > 0) {
      throw new Error('No se puede eliminar el proveedor porque tiene movimientos asociados');
    }

    const result = await query(
      'DELETE FROM proveedores WHERE id = $1 RETURNING id',
      [id]
    );

    return result.rows.length > 0;
  }

  /**
   * Buscar proveedores por nombre o contacto
   * @param {string} termino - Término de búsqueda
   * @returns {Promise<Array>} Lista de proveedores que coinciden
   */
  static async buscar(termino) {
    const result = await query(
      `SELECT p.id, p.nombre, p.contacto, p.email, p.telefono, p.direccion, p.created_at,
              (SELECT COUNT(*) FROM movimientos_inventario WHERE proveedor_id = p.id) as movimientos_count
       FROM proveedores p
       WHERE p.nombre ILIKE $1 OR p.contacto ILIKE $1 OR p.email ILIKE $1
       ORDER BY p.nombre ASC`,
      [`%${termino}%`]
    );

    return result.rows;
  }

  /**
   * Obtener proveedores con más movimientos
   * @param {number} limite - Número máximo de proveedores a retornar
   * @returns {Promise<Array>} Lista de proveedores ordenados por actividad
   */
  static async obtenerMasActivos(limite = 10) {
    const result = await query(
      `SELECT p.id, p.nombre, p.contacto, p.email, p.telefono, p.direccion, p.created_at,
              COUNT(m.id) as movimientos_count
       FROM proveedores p
       LEFT JOIN movimientos_inventario m ON p.id = m.proveedor_id
       GROUP BY p.id, p.nombre, p.contacto, p.email, p.telefono, p.direccion, p.created_at
       ORDER BY movimientos_count DESC, p.nombre ASC
       LIMIT $1`,
      [limite]
    );

    return result.rows;
  }
}

export default ProveedorService;