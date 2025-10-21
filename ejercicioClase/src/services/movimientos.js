import { query, transaction } from '../models/database.js';
import ProductoService from './productos.js';

/**
 * Servicio para operaciones CRUD de movimientos de inventario
 */
export class MovimientoService {

  /**
   * Crear un nuevo movimiento de inventario
   * @param {Object} movimientoData - Datos del movimiento
   * @returns {Promise<Object>} Movimiento creado
   */
  static async crear(movimientoData) {
    const { producto_id, tipo_movimiento, cantidad, precio_unitario, proveedor_id, motivo } = movimientoData;

    // Validar tipo de movimiento
    if (!['entrada', 'salida'].includes(tipo_movimiento)) {
      throw new Error('Tipo de movimiento debe ser "entrada" o "salida"');
    }

    // Verificar que el producto existe
    const producto = await ProductoService.obtenerPorId(producto_id);
    if (!producto) {
      throw new Error('Producto no encontrado');
    }

    // Validar stock disponible para salidas
    if (tipo_movimiento === 'salida' && producto.stock_actual < cantidad) {
      throw new Error(`Stock insuficiente. Disponible: ${producto.stock_actual}, Solicitado: ${cantidad}`);
    }

    // Verificar proveedor si se proporciona
    if (proveedor_id) {
      const proveedor = await query(
        'SELECT id FROM proveedores WHERE id = $1',
        [proveedor_id]
      );

      if (proveedor.rows.length === 0) {
        throw new Error('Proveedor no encontrado');
      }
    }

    // Calcular cantidad para actualizar stock (positiva para entrada, negativa para salida)
    const cantidadStock = tipo_movimiento === 'entrada' ? cantidad : -cantidad;

    // Crear movimiento y actualizar stock en una transacción
    const result = await transaction(async (client) => {
      // Crear el movimiento
      const movimientoResult = await client.query(
        `INSERT INTO movimientos_inventario (producto_id, tipo_movimiento, cantidad, precio_unitario, proveedor_id, motivo)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING id, producto_id, tipo_movimiento, cantidad, precio_unitario, proveedor_id, motivo, fecha_movimiento, created_at`,
        [producto_id, tipo_movimiento, cantidad, precio_unitario, proveedor_id, motivo]
      );

      // Actualizar stock del producto
      await ProductoService.actualizarStock(producto_id, cantidadStock, client);

      return movimientoResult.rows[0];
    });

    // Obtener datos adicionales para la respuesta
    const movimientoCompleto = await this.obtenerPorId(result.id);

    return movimientoCompleto;
  }

  /**
   * Obtener movimiento por ID con información relacionada
   * @param {number} id - ID del movimiento
   * @returns {Promise<Object>} Datos del movimiento completo
   */
  static async obtenerPorId(id) {
    const result = await query(
      `SELECT m.id, m.producto_id, m.tipo_movimiento, m.cantidad, m.precio_unitario,
              m.proveedor_id, m.motivo, m.fecha_movimiento, m.created_at,
              p.nombre as producto_nombre, c.nombre as categoria_nombre,
              prov.nombre as proveedor_nombre,
              (m.cantidad * m.precio_unitario) as total
       FROM movimientos_inventario m
       JOIN productos p ON m.producto_id = p.id
       JOIN categorias c ON p.categoria_id = c.id
       LEFT JOIN proveedores prov ON m.proveedor_id = prov.id
       WHERE m.id = $1`,
      [id]
    );

    return result.rows[0] || null;
  }

  /**
   * Obtener movimientos con filtros opcionales
   * @param {Object} filtros - Filtros de búsqueda
   * @returns {Promise<Array>} Lista de movimientos
   */
  static async obtenerTodos(filtros = {}) {
    const {
      producto_id,
      tipo_movimiento,
      proveedor_id,
      fecha_desde,
      fecha_hasta,
      limite = 50,
      offset = 0
    } = filtros;

    let whereConditions = [];
    let params = [];
    let paramCount = 1;

    if (producto_id) {
      whereConditions.push(`m.producto_id = $${paramCount}`);
      params.push(producto_id);
      paramCount++;
    }

    if (tipo_movimiento) {
      whereConditions.push(`m.tipo_movimiento = $${paramCount}`);
      params.push(tipo_movimiento);
      paramCount++;
    }

    if (proveedor_id) {
      whereConditions.push(`m.proveedor_id = $${paramCount}`);
      params.push(proveedor_id);
      paramCount++;
    }

    if (fecha_desde) {
      whereConditions.push(`m.fecha_movimiento >= $${paramCount}`);
      params.push(fecha_desde);
      paramCount++;
    }

    if (fecha_hasta) {
      whereConditions.push(`m.fecha_movimiento <= $${paramCount}`);
      params.push(fecha_hasta);
      paramCount++;
    }

    const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

    const result = await query(
      `SELECT m.id, m.producto_id, m.tipo_movimiento, m.cantidad, m.precio_unitario,
              m.proveedor_id, m.motivo, m.fecha_movimiento, m.created_at,
              p.nombre as producto_nombre, c.nombre as categoria_nombre,
              prov.nombre as proveedor_nombre,
              (m.cantidad * m.precio_unitario) as total
       FROM movimientos_inventario m
       JOIN productos p ON m.producto_id = p.id
       JOIN categorias c ON p.categoria_id = c.id
       LEFT JOIN proveedores prov ON m.proveedor_id = prov.id
       ${whereClause}
       ORDER BY m.fecha_movimiento DESC
       LIMIT $${paramCount} OFFSET $${paramCount + 1}`,
      [...params, limite, offset]
    );

    return result.rows;
  }

  /**
   * Obtener estadísticas de movimientos
   * @param {Object} filtros - Filtros de fecha
   * @returns {Promise<Object>} Estadísticas de movimientos
   */
  static async obtenerEstadisticas(filtros = {}) {
    const { fecha_desde, fecha_hasta } = filtros;

    let whereConditions = [];
    let params = [];
    let paramCount = 1;

    if (fecha_desde) {
      whereConditions.push(`fecha_movimiento >= $${paramCount}`);
      params.push(fecha_desde);
      paramCount++;
    }

    if (fecha_hasta) {
      whereConditions.push(`fecha_movimiento <= $${paramCount}`);
      params.push(fecha_hasta);
      paramCount++;
    }

    const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

    const result = await query(
      `SELECT
        COUNT(*) as total_movimientos,
        SUM(CASE WHEN tipo_movimiento = 'entrada' THEN cantidad ELSE 0 END) as total_entradas,
        SUM(CASE WHEN tipo_movimiento = 'salida' THEN cantidad ELSE 0 END) as total_salidas,
        SUM(CASE WHEN tipo_movimiento = 'entrada' THEN cantidad * precio_unitario ELSE 0 END) as valor_entradas,
        SUM(CASE WHEN tipo_movimiento = 'salida' THEN cantidad * precio_unitario ELSE 0 END) as valor_salidas
       FROM movimientos_inventario m
       ${whereClause}`,
      params
    );

    return result.rows[0];
  }

  /**
   * Obtener movimientos por producto
   * @param {number} producto_id - ID del producto
   * @param {number} limite - Número máximo de movimientos
   * @returns {Promise<Array>} Lista de movimientos del producto
   */
  static async obtenerPorProducto(producto_id, limite = 20) {
    return this.obtenerTodos({ producto_id, limite });
  }

  /**
   * Obtener movimientos por proveedor
   * @param {number} proveedor_id - ID del proveedor
   * @param {number} limite - Número máximo de movimientos
   * @returns {Promise<Array>} Lista de movimientos del proveedor
   */
  static async obtenerPorProveedor(proveedor_id, limite = 20) {
    return this.obtenerTodos({ proveedor_id, limite });
  }

  /**
   * Eliminar movimiento (solo si es reciente y no afecta stock crítico)
   * @param {number} id - ID del movimiento
   * @param {number} usuario_id - ID del usuario que elimina
   * @returns {Promise<boolean>} True si se eliminó
   */
  static async eliminar(id, usuario_id) {
    // Obtener información del movimiento
    const movimiento = await this.obtenerPorId(id);
    if (!movimiento) {
      throw new Error('Movimiento no encontrado');
    }

    // Verificar si el movimiento es reciente (menos de 24 horas)
    const fechaMovimiento = new Date(movimiento.fecha_movimiento);
    const ahora = new Date();
    const diferenciaHoras = (ahora - fechaMovimiento) / (1000 * 60 * 60);

    if (diferenciaHoras > 24) {
      throw new Error('Solo se pueden eliminar movimientos de las últimas 24 horas');
    }

    // Calcular cantidad para revertir stock
    const cantidadStock = movimiento.tipo_movimiento === 'entrada' ? -movimiento.cantidad : movimiento.cantidad;

    // Eliminar movimiento y actualizar stock en una transacción
    const result = await transaction(async (client) => {
      // Eliminar el movimiento
      const deleteResult = await client.query(
        'DELETE FROM movimientos_inventario WHERE id = $1 RETURNING id',
        [id]
      );

      if (deleteResult.rows.length === 0) {
        throw new Error('Movimiento no encontrado');
      }

      // Revertir stock del producto
      await ProductoService.actualizarStock(movimiento.producto_id, cantidadStock, client);

      return true;
    });

    return result;
  }

  /**
   * Obtener reporte de movimientos por período
   * @param {string} fechaInicio - Fecha de inicio (YYYY-MM-DD)
   * @param {string} fechaFin - Fecha de fin (YYYY-MM-DD)
   * @returns {Promise<Object>} Reporte detallado
   */
  static async obtenerReporte(fechaInicio, fechaFin) {
    const estadisticas = await this.obtenerEstadisticas({
      fecha_desde: fechaInicio,
      fecha_hasta: fechaFin
    });

    const movimientos = await this.obtenerTodos({
      fecha_desde: fechaInicio,
      fecha_hasta: fechaFin,
      limite: 1000 // Obtener todos para el reporte
    });

    return {
      estadisticas,
      movimientos,
      fecha_inicio: fechaInicio,
      fecha_fin: fechaFin,
      total_registros: movimientos.length
    };
  }
}

export default MovimientoService;