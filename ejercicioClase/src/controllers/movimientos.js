import MovimientoService from '../services/movimientos.js';

/**
 * Controlador para operaciones de movimientos de inventario
 */
export class MovimientoController {

  /**
   * Crear un nuevo movimiento de inventario
   */
  static async crear(req, res) {
    try {
      const { producto_id, tipo_movimiento, cantidad, precio_unitario, proveedor_id, motivo } = req.body;

      // Validar datos requeridos
      if (!producto_id || !tipo_movimiento || cantidad === undefined || cantidad === null) {
        return res.status(400).json({
          error: true,
          message: 'Producto ID, tipo de movimiento y cantidad son requeridos',
          code: 'DATOS_REQUERIDOS'
        });
      }

      // Validar tipo de movimiento
      if (!['entrada', 'salida'].includes(tipo_movimiento)) {
        return res.status(400).json({
          error: true,
          message: 'Tipo de movimiento debe ser "entrada" o "salida"',
          code: 'TIPO_MOVIMIENTO_INVALIDO'
        });
      }

      // Validar cantidad
      if (!Number.isInteger(cantidad) || cantidad <= 0) {
        return res.status(400).json({
          error: true,
          message: 'La cantidad debe ser un número entero positivo',
          code: 'CANTIDAD_INVALIDA'
        });
      }

      // Validar precio unitario si se proporciona
      if (precio_unitario !== undefined && (typeof precio_unitario !== 'number' || precio_unitario < 0)) {
        return res.status(400).json({
          error: true,
          message: 'El precio unitario debe ser un número positivo',
          code: 'PRECIO_INVALIDO'
        });
      }

      const movimientoData = {
        producto_id,
        tipo_movimiento,
        cantidad,
        precio_unitario,
        proveedor_id,
        motivo: motivo || `Movimiento ${tipo_movimiento} registrado por usuario`
      };

      const movimiento = await MovimientoService.crear(movimientoData);

      res.status(201).json({
        error: false,
        message: 'Movimiento registrado exitosamente',
        data: movimiento
      });

    } catch (error) {
      console.error('Error al crear movimiento:', error);

      if (error.message.includes('Producto no encontrado')) {
        return res.status(404).json({
          error: true,
          message: 'Producto no encontrado',
          code: 'PRODUCTO_NO_ENCONTRADO'
        });
      }

      if (error.message.includes('Stock insuficiente')) {
        return res.status(400).json({
          error: true,
          message: error.message,
          code: 'STOCK_INSUFICIENTE'
        });
      }

      if (error.message.includes('Proveedor no encontrado')) {
        return res.status(404).json({
          error: true,
          message: 'Proveedor no encontrado',
          code: 'PROVEEDOR_NO_ENCONTRADO'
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
   * Obtener todos los movimientos con filtros opcionales
   */
  static async obtenerTodos(req, res) {
    try {
      const {
        producto_id,
        tipo_movimiento,
        proveedor_id,
        fecha_desde,
        fecha_hasta,
        limite = 50,
        offset = 0
      } = req.query;

      const filtros = {
        limite: parseInt(limite),
        offset: parseInt(offset)
      };

      if (producto_id) filtros.producto_id = parseInt(producto_id);
      if (tipo_movimiento) filtros.tipo_movimiento = tipo_movimiento;
      if (proveedor_id) filtros.proveedor_id = parseInt(proveedor_id);
      if (fecha_desde) filtros.fecha_desde = fecha_desde;
      if (fecha_hasta) filtros.fecha_hasta = fecha_hasta;

      // Validar parámetros numéricos
      if (filtros.limite < 1 || filtros.limite > 1000) {
        return res.status(400).json({
          error: true,
          message: 'El límite debe estar entre 1 y 1000',
          code: 'LIMITE_INVALIDO'
        });
      }

      if (filtros.offset < 0) {
        return res.status(400).json({
          error: true,
          message: 'El offset debe ser mayor o igual a 0',
          code: 'OFFSET_INVALIDO'
        });
      }

      const movimientos = await MovimientoService.obtenerTodos(filtros);

      res.json({
        error: false,
        message: 'Movimientos obtenidos exitosamente',
        data: movimientos,
        total: movimientos.length,
        filtros: filtros
      });

    } catch (error) {
      console.error('Error al obtener movimientos:', error);

      res.status(500).json({
        error: true,
        message: 'Error interno del servidor',
        code: 'ERROR_INTERNO'
      });
    }
  }

  /**
   * Obtener movimiento por ID
   */
  static async obtenerPorId(req, res) {
    try {
      const { id } = req.params;

      const movimiento = await MovimientoService.obtenerPorId(id);

      if (!movimiento) {
        return res.status(404).json({
          error: true,
          message: 'Movimiento no encontrado',
          code: 'MOVIMIENTO_NO_ENCONTRADO'
        });
      }

      res.json({
        error: false,
        message: 'Movimiento obtenido exitosamente',
        data: movimiento
      });

    } catch (error) {
      console.error('Error al obtener movimiento por ID:', error);

      res.status(500).json({
        error: true,
        message: 'Error interno del servidor',
        code: 'ERROR_INTERNO'
      });
    }
  }

  /**
   * Obtener estadísticas de movimientos
   */
  static async obtenerEstadisticas(req, res) {
    try {
      const { fecha_desde, fecha_hasta } = req.query;

      const filtros = {};
      if (fecha_desde) filtros.fecha_desde = fecha_desde;
      if (fecha_hasta) filtros.fecha_hasta = fecha_hasta;

      const estadisticas = await MovimientoService.obtenerEstadisticas(filtros);

      res.json({
        error: false,
        message: 'Estadísticas obtenidas exitosamente',
        data: estadisticas,
        filtros: filtros
      });

    } catch (error) {
      console.error('Error al obtener estadísticas:', error);

      res.status(500).json({
        error: true,
        message: 'Error interno del servidor',
        code: 'ERROR_INTERNO'
      });
    }
  }

  /**
   * Obtener movimientos por producto
   */
  static async obtenerPorProducto(req, res) {
    try {
      const { producto_id } = req.params;
      const { limite = 20 } = req.query;

      const limiteNumero = parseInt(limite);
      if (isNaN(limiteNumero) || limiteNumero < 1 || limiteNumero > 100) {
        return res.status(400).json({
          error: true,
          message: 'El límite debe ser un número entre 1 y 100',
          code: 'LIMITE_INVALIDO'
        });
      }

      const movimientos = await MovimientoService.obtenerPorProducto(producto_id, limiteNumero);

      res.json({
        error: false,
        message: 'Movimientos del producto obtenidos exitosamente',
        data: movimientos,
        total: movimientos.length,
        producto_id: producto_id,
        limite: limiteNumero
      });

    } catch (error) {
      console.error('Error al obtener movimientos por producto:', error);

      res.status(500).json({
        error: true,
        message: 'Error interno del servidor',
        code: 'ERROR_INTERNO'
      });
    }
  }

  /**
   * Obtener movimientos por proveedor
   */
  static async obtenerPorProveedor(req, res) {
    try {
      const { proveedor_id } = req.params;
      const { limite = 20 } = req.query;

      const limiteNumero = parseInt(limite);
      if (isNaN(limiteNumero) || limiteNumero < 1 || limiteNumero > 100) {
        return res.status(400).json({
          error: true,
          message: 'El límite debe ser un número entre 1 y 100',
          code: 'LIMITE_INVALIDO'
        });
      }

      const movimientos = await MovimientoService.obtenerPorProveedor(proveedor_id, limiteNumero);

      res.json({
        error: false,
        message: 'Movimientos del proveedor obtenidos exitosamente',
        data: movimientos,
        total: movimientos.length,
        proveedor_id: proveedor_id,
        limite: limiteNumero
      });

    } catch (error) {
      console.error('Error al obtener movimientos por proveedor:', error);

      res.status(500).json({
        error: true,
        message: 'Error interno del servidor',
        code: 'ERROR_INTERNO'
      });
    }
  }

  /**
   * Obtener reporte de movimientos
   */
  static async obtenerReporte(req, res) {
    try {
      const { fecha_inicio, fecha_fin } = req.query;

      if (!fecha_inicio || !fecha_fin) {
        return res.status(400).json({
          error: true,
          message: 'Fecha de inicio y fin son requeridas',
          code: 'FECHAS_REQUERIDAS'
        });
      }

      // Validar formato de fechas (YYYY-MM-DD)
      const fechaInicioRegex = /^\d{4}-\d{2}-\d{2}$/;
      const fechaFinRegex = /^\d{4}-\d{2}-\d{2}$/;

      if (!fechaInicioRegex.test(fecha_inicio) || !fechaFinRegex.test(fecha_fin)) {
        return res.status(400).json({
          error: true,
          message: 'Formato de fecha inválido. Use YYYY-MM-DD',
          code: 'FORMATO_FECHA_INVALIDO'
        });
      }

      // Validar que fecha inicio sea menor o igual a fecha fin
      if (fecha_inicio > fecha_fin) {
        return res.status(400).json({
          error: true,
          message: 'Fecha de inicio debe ser menor o igual a fecha de fin',
          code: 'FECHA_INICIO_MAYOR'
        });
      }

      const reporte = await MovimientoService.obtenerReporte(fecha_inicio, fecha_fin);

      res.json({
        error: false,
        message: 'Reporte generado exitosamente',
        data: reporte
      });

    } catch (error) {
      console.error('Error al generar reporte:', error);

      res.status(500).json({
        error: true,
        message: 'Error interno del servidor',
        code: 'ERROR_INTERNO'
      });
    }
  }

  /**
   * Eliminar movimiento (solo admin y movimientos recientes)
   */
  static async eliminar(req, res) {
    try {
      const { id } = req.params;

      const eliminado = await MovimientoService.eliminar(id, req.usuario.id);

      if (!eliminado) {
        return res.status(404).json({
          error: true,
          message: 'Movimiento no encontrado',
          code: 'MOVIMIENTO_NO_ENCONTRADO'
        });
      }

      res.json({
        error: false,
        message: 'Movimiento eliminado exitosamente'
      });

    } catch (error) {
      console.error('Error al eliminar movimiento:', error);

      if (error.message.includes('últimas 24 horas')) {
        return res.status(400).json({
          error: true,
          message: error.message,
          code: 'MOVIMIENTO_ANTIGUO'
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
   * Crear movimiento de entrada masiva (para recepciones grandes)
   */
  static async crearEntradaMasiva(req, res) {
    try {
      const { producto_id, cantidad_total, precio_unitario, proveedor_id, motivo, items } = req.body;

      // Si no se proporcionan items individuales, crear un movimiento único
      if (!items || items.length === 0) {
        return await this.crear(req, res);
      }

      // Validar datos requeridos
      if (!producto_id || !cantidad_total || items.length === 0) {
        return res.status(400).json({
          error: true,
          message: 'Producto ID, cantidad total e items son requeridos',
          code: 'DATOS_REQUERIDOS'
        });
      }

      // Validar que la suma de items coincida con cantidad_total
      const sumaItems = items.reduce((total, item) => total + item.cantidad, 0);
      if (sumaItems !== cantidad_total) {
        return res.status(400).json({
          error: true,
          message: 'La suma de cantidades de items debe coincidir con cantidad total',
          code: 'CANTIDAD_TOTAL_INVALIDA'
        });
      }

      // Crear movimientos individuales
      const movimientosCreados = [];

      for (const item of items) {
        const movimientoData = {
          producto_id,
          tipo_movimiento: 'entrada',
          cantidad: item.cantidad,
          precio_unitario: item.precio_unitario || precio_unitario,
          proveedor_id,
          motivo: item.motivo || motivo || 'Entrada masiva'
        };

        const movimiento = await MovimientoService.crear(movimientoData);
        movimientosCreados.push(movimiento);
      }

      res.status(201).json({
        error: false,
        message: 'Entrada masiva registrada exitosamente',
        data: {
          movimientos: movimientosCreados,
          total_items: movimientosCreados.length,
          cantidad_total: cantidad_total
        }
      });

    } catch (error) {
      console.error('Error al crear entrada masiva:', error);

      if (error.message.includes('Producto no encontrado')) {
        return res.status(404).json({
          error: true,
          message: 'Producto no encontrado',
          code: 'PRODUCTO_NO_ENCONTRADO'
        });
      }

      if (error.message.includes('Stock insuficiente')) {
        return res.status(400).json({
          error: true,
          message: error.message,
          code: 'STOCK_INSUFICIENTE'
        });
      }

      res.status(500).json({
        error: true,
        message: 'Error interno del servidor',
        code: 'ERROR_INTERNO'
      });
    }
  }
}

export default MovimientoController;