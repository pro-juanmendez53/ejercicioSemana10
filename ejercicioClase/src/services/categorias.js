import { query } from '../models/database.js';

/**
 * Servicio para operaciones CRUD de categorías
 */
export class CategoriaService {

  /**
   * Crear una nueva categoría
   * @param {Object} categoriaData - Datos de la categoría
   * @returns {Promise<Object>} Categoría creada
   */
  static async crear(categoriaData) {
    const { nombre, descripcion } = categoriaData;

    // Verificar si el nombre ya existe
    const existingCategoria = await query(
      'SELECT id FROM categorias WHERE nombre = $1',
      [nombre]
    );

    if (existingCategoria.rows.length > 0) {
      throw new Error('Ya existe una categoría con ese nombre');
    }

    const result = await query(
      `INSERT INTO categorias (nombre, descripcion)
       VALUES ($1, $2)
       RETURNING id, nombre, descripcion, created_at`,
      [nombre, descripcion]
    );

    return result.rows[0];
  }

  /**
   * Obtener categoría por ID
   * @param {number} id - ID de la categoría
   * @returns {Promise<Object>} Datos de la categoría
   */
  static async obtenerPorId(id) {
    const result = await query(
      `SELECT id, nombre, descripcion, created_at,
              (SELECT COUNT(*) FROM productos WHERE categoria_id = categorias.id) as productos_count
       FROM categorias
       WHERE id = $1`,
      [id]
    );

    return result.rows[0] || null;
  }

  /**
   * Obtener todas las categorías
   * @returns {Promise<Array>} Lista de categorías con conteo de productos
   */
  static async obtenerTodas() {
    const result = await query(
      `SELECT c.id, c.nombre, c.descripcion, c.created_at,
              COALESCE(p.productos_count, 0) as productos_count
       FROM categorias c
       LEFT JOIN (
         SELECT categoria_id, COUNT(*) as productos_count
         FROM productos
         WHERE activo = true
         GROUP BY categoria_id
       ) p ON c.id = p.categoria_id
       ORDER BY c.nombre ASC`
    );

    return result.rows;
  }

  /**
   * Actualizar categoría
   * @param {number} id - ID de la categoría
   * @param {Object} categoriaData - Datos a actualizar
   * @returns {Promise<Object>} Categoría actualizada
   */
  static async actualizar(id, categoriaData) {
    const { nombre, descripcion } = categoriaData;

    // Verificar si el nombre ya existe (si se está cambiando)
    if (nombre) {
      const existingCategoria = await query(
        'SELECT id FROM categorias WHERE nombre = $1 AND id != $2',
        [nombre, id]
      );

      if (existingCategoria.rows.length > 0) {
        throw new Error('Ya existe una categoría con ese nombre');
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

    if (descripcion !== undefined) {
      campos.push(`descripcion = $${contador}`);
      valores.push(descripcion);
      contador++;
    }

    if (campos.length === 0) {
      throw new Error('No hay campos para actualizar');
    }

    valores.push(id);

    const result = await query(
      `UPDATE categorias SET ${campos.join(', ')}, updated_at = NOW()
       WHERE id = $${contador}
       RETURNING id, nombre, descripcion, created_at`,
      valores
    );

    if (result.rows.length === 0) {
      throw new Error('Categoría no encontrada');
    }

    return result.rows[0];
  }

  /**
   * Eliminar categoría
   * @param {number} id - ID de la categoría
   * @returns {Promise<boolean>} True si se eliminó
   */
  static async eliminar(id) {
    // Verificar si hay productos asociados
    const productosAsociados = await query(
      'SELECT COUNT(*) as count FROM productos WHERE categoria_id = $1',
      [id]
    );

    if (productosAsociados.rows[0].count > 0) {
      throw new Error('No se puede eliminar la categoría porque tiene productos asociados');
    }

    const result = await query(
      'DELETE FROM categorias WHERE id = $1 RETURNING id',
      [id]
    );

    return result.rows.length > 0;
  }

  /**
   * Buscar categorías por nombre
   * @param {string} termino - Término de búsqueda
   * @returns {Promise<Array>} Lista de categorías que coinciden
   */
  static async buscar(termino) {
    const result = await query(
      `SELECT id, nombre, descripcion, created_at,
              (SELECT COUNT(*) FROM productos WHERE categoria_id = categorias.id) as productos_count
       FROM categorias
       WHERE nombre ILIKE $1 OR descripcion ILIKE $1
       ORDER BY nombre ASC`,
      [`%${termino}%`]
    );

    return result.rows;
  }
}

export default CategoriaService;