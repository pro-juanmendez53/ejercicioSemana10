import { query, transaction } from '../models/database.js';

/**
 * Servicio para operaciones CRUD de productos
 */
export class ProductoService {

  /**
   * Crear un nuevo producto
   * @param {Object} productoData - Datos del producto
   * @returns {Promise<Object>} Producto creado
   */
  static async crear(productoData) {
    const { nombre, descripcion, precio, stock_actual = 0, stock_minimo = 1, categoria_id, activo = true } = productoData;

    // Verificar que la categoría existe
    const categoria = await query(
      'SELECT id FROM categorias WHERE id = $1',
      [categoria_id]
    );

    if (categoria.rows.length === 0) {
      throw new Error('La categoría especificada no existe');
    }

    const result = await query(
      `INSERT INTO productos (nombre, descripcion, precio, stock_actual, stock_minimo, categoria_id, activo)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, nombre, descripcion, precio, stock_actual, stock_minimo, categoria_id, activo, created_at`,
      [nombre, descripcion, precio, stock_actual, stock_minimo, categoria_id, activo]
    );

    return result.rows[0];
  }

  /**
   * Obtener producto por ID
   * @param {number} id - ID del producto
   * @returns {Promise<Object>} Datos del producto con información de categoría
   */
  static async obtenerPorId(id) {
    const result = await query(
      `SELECT p.id, p.nombre, p.descripcion, p.precio, p.stock_actual, p.stock_minimo,
              p.categoria_id, p.activo, p.created_at, c.nombre as categoria_nombre
       FROM productos p
       JOIN categorias c ON p.categoria_id = c.id
       WHERE p.id = $1`,
      [id]
    );

    return result.rows[0] || null;
  }

  /**
   * Obtener todos los productos con filtros opcionales
   * @param {Object} filtros - Filtros de búsqueda
   * @returns {Promise<Array>} Lista de productos
   */
  static async obtenerTodos(filtros = {}) {
    const { activo, categoria_id, stock_bajo = false } = filtros;

    let whereConditions = [];
    let params = [];
    let paramCount = 1;

    if (activo !== undefined) {
      whereConditions.push(`p.activo = $${paramCount}`);
      params.push(activo);
      paramCount++;
    }

    if (categoria_id) {
      whereConditions.push(`p.categoria_id = $${paramCount}`);
      params.push(categoria_id);
      paramCount++;
    }

    if (stock_bajo) {
      whereConditions.push(`p.stock_actual <= p.stock_minimo`);
    }

    const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

    const result = await query(
      `SELECT p.id, p.nombre, p.descripcion, p.precio, p.stock_actual, p.stock_minimo,
              p.categoria_id, p.activo, p.created_at, c.nombre as categoria_nombre
       FROM productos p
       JOIN categorias c ON p.categoria_id = c.id
       ${whereClause}
       ORDER BY p.nombre ASC`,
      params
    );

    return result.rows;
  }

  /**
   * Actualizar producto
   * @param {number} id - ID del producto
   * @param {Object} productoData - Datos a actualizar
   * @returns {Promise<Object>} Producto actualizado
   */
  static async actualizar(id, productoData) {
    const { nombre, descripcion, precio, stock_actual, stock_minimo, categoria_id, activo } = productoData;

    // Verificar que la categoría existe si se está actualizando
    if (categoria_id) {
      const categoria = await query(
        'SELECT id FROM categorias WHERE id = $1',
        [categoria_id]
      );

      if (categoria.rows.length === 0) {
        throw new Error('La categoría especificada no existe');
      }
    }

    const campos = [];
    const valores = [];
    let contador = 1;

    if (nombre !== undefined) {
      campos.push(`nombre = $${contador}`);
      valores.push(nombre);
      contador++;
    }

    if (descripcion !== undefined) {
      campos.push(`descripcion = $${contador}`);
      valores.push(descripcion);
      contador++;
    }

    if (precio !== undefined) {
      campos.push(`precio = $${contador}`);
      valores.push(precio);
      contador++;
    }

    if (stock_actual !== undefined) {
      campos.push(`stock_actual = $${contador}`);
      valores.push(stock_actual);
      contador++;
    }

    if (stock_minimo !== undefined) {
      campos.push(`stock_minimo = $${contador}`);
      valores.push(stock_minimo);
      contador++;
    }

    if (categoria_id !== undefined) {
      campos.push(`categoria_id = $${contador}`);
      valores.push(categoria_id);
      contador++;
    }

    if (activo !== undefined) {
      campos.push(`activo = $${contador}`);
      valores.push(activo);
      contador++;
    }

    if (campos.length === 0) {
      throw new Error('No hay campos para actualizar');
    }

    valores.push(id);

    const result = await query(
      `UPDATE productos SET ${campos.join(', ')}, updated_at = NOW()
       WHERE id = $${contador}
       RETURNING id, nombre, descripcion, precio, stock_actual, stock_minimo, categoria_id, activo, created_at`,
      valores
    );

    if (result.rows.length === 0) {
      throw new Error('Producto no encontrado');
    }

    return result.rows[0];
  }

  /**
   * Eliminar producto
   * @param {number} id - ID del producto
   * @returns {Promise<boolean>} True si se eliminó
   */
  static async eliminar(id) {
    const result = await query(
      'DELETE FROM productos WHERE id = $1 RETURNING id',
      [id]
    );

    return result.rows.length > 0;
  }

  /**
   * Actualizar stock del producto (usado por movimientos de inventario)
   * @param {number} id - ID del producto
   * @param {number} cantidad - Cantidad a agregar (positiva) o restar (negativa)
   * @param {Object} client - Cliente de transacción (opcional)
   * @returns {Promise<Object>} Producto actualizado
   */
  static async actualizarStock(id, cantidad, client = null) {
    const queryFunction = client || query;

    const result = await queryFunction(
      `UPDATE productos SET stock_actual = stock_actual + $1, updated_at = NOW()
       WHERE id = $2
       RETURNING id, nombre, stock_actual`,
      [cantidad, id]
    );

    if (result.rows.length === 0) {
      throw new Error('Producto no encontrado');
    }

    return result.rows[0];
  }

  /**
   * Obtener productos con stock bajo
   * @returns {Promise<Array>} Lista de productos con stock bajo
   */
  static async obtenerStockBajo() {
    return this.obtenerTodos({ stock_bajo: true });
  }

  /**
   * Buscar productos por nombre o descripción
   * @param {string} termino - Término de búsqueda
   * @returns {Promise<Array>} Lista de productos que coinciden
   */
  static async buscar(termino) {
    const result = await query(
      `SELECT p.id, p.nombre, p.descripcion, p.precio, p.stock_actual, p.stock_minimo,
              p.categoria_id, p.activo, p.created_at, c.nombre as categoria_nombre
       FROM productos p
       JOIN categorias c ON p.categoria_id = c.id
       WHERE p.nombre ILIKE $1 OR p.descripcion ILIKE $1
       ORDER BY p.nombre ASC`,
      [`%${termino}%`]
    );

    return result.rows;
  }
}

export default ProductoService;