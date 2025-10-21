import ProductoService from '../services/productos.js';

/**
 * Controlador para operaciones de productos
 */
export class ProductoController {

  /**
   * Crear un nuevo producto
   */
  static async crear(req, res) {
    try {
      const { nombre, descripcion, precio, stock_actual = 0, stock_minimo = 1, categoria_id, activo = true } = req.body;

      // Validar datos requeridos
      if (!nombre || !precio || !categoria_id) {
        return res.status(400).json({
          error: true,
          message: 'Nombre, precio y categoría son requeridos',
          code: 'DATOS_REQUERIDOS'
        });
      }

      // Validar tipos de datos
      if (typeof precio !== 'number' || precio < 0) {
        return res.status(400).json({
          error: true,
          message: 'El precio debe ser un número positivo',
          code: 'PRECIO_INVALIDO'
        });
      }

      if (typeof stock_actual !== 'number' || stock_actual < 0) {
        return res.status(400).json({
          error: true,
          message: 'El stock actual debe ser un número positivo o cero',
          code: 'STOCK_INVALIDO'
        });
      }

      if (typeof stock_minimo !== 'number' || stock_minimo < 0) {
        return res.status(400).json({
          error: true,
          message: 'El stock mínimo debe ser un número positivo o cero',
          code: 'STOCK_MINIMO_INVALIDO'
        });
      }

      const productoData = {
        nombre,
        descripcion,
        precio,
        stock_actual,
        stock_minimo,
        categoria_id,
        activo
      };

      const producto = await ProductoService.crear(productoData);

      res.status(201).json({
        error: false,
        message: 'Producto creado exitosamente',
        data: producto
      });

    } catch (error) {
      console.error('Error al crear producto:', error);

      if (error.message.includes('categoría especificada no existe')) {
        return res.status(400).json({
          error: true,
          message: 'La categoría especificada no existe',
          code: 'CATEGORIA_NO_EXISTE'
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
   * Obtener todos los productos con filtros opcionales
   */
  static async obtenerTodos(req, res) {
    try {
      const { activo, categoria_id, stock_bajo, search } = req.query;

      let productos;

      if (search) {
        // Si hay término de búsqueda, usar búsqueda
        productos = await ProductoService.buscar(search);
      } else {
        // Si no, usar filtros normales
        const filtros = {};

        if (activo !== undefined) filtros.activo = activo === 'true';
        if (categoria_id) filtros.categoria_id = parseInt(categoria_id);
        if (stock_bajo === 'true') filtros.stock_bajo = true;

        productos = await ProductoService.obtenerTodos(filtros);
      }

      res.json({
        error: false,
        message: 'Productos obtenidos exitosamente',
        data: productos,
        total: productos.length
      });

    } catch (error) {
      console.error('Error al obtener productos:', error);

      res.status(500).json({
        error: true,
        message: 'Error interno del servidor',
        code: 'ERROR_INTERNO'
      });
    }
  }

  /**
   * Obtener producto por ID
   */
  static async obtenerPorId(req, res) {
    try {
      const { id } = req.params;

      const producto = await ProductoService.obtenerPorId(id);

      if (!producto) {
        return res.status(404).json({
          error: true,
          message: 'Producto no encontrado',
          code: 'PRODUCTO_NO_ENCONTRADO'
        });
      }

      res.json({
        error: false,
        message: 'Producto obtenido exitosamente',
        data: producto
      });

    } catch (error) {
      console.error('Error al obtener producto por ID:', error);

      res.status(500).json({
        error: true,
        message: 'Error interno del servidor',
        code: 'ERROR_INTERNO'
      });
    }
  }

  /**
   * Actualizar producto
   */
  static async actualizar(req, res) {
    try {
      const { id } = req.params;
      const { nombre, descripcion, precio, stock_actual, stock_minimo, categoria_id, activo } = req.body;

      // Validar tipos de datos si se proporcionan
      if (precio !== undefined && (typeof precio !== 'number' || precio < 0)) {
        return res.status(400).json({
          error: true,
          message: 'El precio debe ser un número positivo',
          code: 'PRECIO_INVALIDO'
        });
      }

      if (stock_actual !== undefined && (typeof stock_actual !== 'number' || stock_actual < 0)) {
        return res.status(400).json({
          error: true,
          message: 'El stock actual debe ser un número positivo o cero',
          code: 'STOCK_INVALIDO'
        });
      }

      if (stock_minimo !== undefined && (typeof stock_minimo !== 'number' || stock_minimo < 0)) {
        return res.status(400).json({
          error: true,
          message: 'El stock mínimo debe ser un número positivo o cero',
          code: 'STOCK_MINIMO_INVALIDO'
        });
      }

      const productoData = {
        nombre,
        descripcion,
        precio,
        stock_actual,
        stock_minimo,
        categoria_id,
        activo
      };

      const producto = await ProductoService.actualizar(id, productoData);

      res.json({
        error: false,
        message: 'Producto actualizado exitosamente',
        data: producto
      });

    } catch (error) {
      console.error('Error al actualizar producto:', error);

      if (error.message.includes('Producto no encontrado')) {
        return res.status(404).json({
          error: true,
          message: 'Producto no encontrado',
          code: 'PRODUCTO_NO_ENCONTRADO'
        });
      }

      if (error.message.includes('categoría especificada no existe')) {
        return res.status(400).json({
          error: true,
          message: 'La categoría especificada no existe',
          code: 'CATEGORIA_NO_EXISTE'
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
   * Eliminar producto
   */
  static async eliminar(req, res) {
    try {
      const { id } = req.params;

      const eliminado = await ProductoService.eliminar(id);

      if (!eliminado) {
        return res.status(404).json({
          error: true,
          message: 'Producto no encontrado',
          code: 'PRODUCTO_NO_ENCONTRADO'
        });
      }

      res.json({
        error: false,
        message: 'Producto eliminado exitosamente'
      });

    } catch (error) {
      console.error('Error al eliminar producto:', error);

      res.status(500).json({
        error: true,
        message: 'Error interno del servidor',
        code: 'ERROR_INTERNO'
      });
    }
  }

  /**
   * Obtener productos con stock bajo
   */
  static async obtenerStockBajo(req, res) {
    try {
      const productos = await ProductoService.obtenerStockBajo();

      res.json({
        error: false,
        message: 'Productos con stock bajo obtenidos exitosamente',
        data: productos,
        total: productos.length
      });

    } catch (error) {
      console.error('Error al obtener productos con stock bajo:', error);

      res.status(500).json({
        error: true,
        message: 'Error interno del servidor',
        code: 'ERROR_INTERNO'
      });
    }
  }

  /**
   * Buscar productos
   */
  static async buscar(req, res) {
    try {
      const { q: query } = req.query;

      if (!query || query.trim().length === 0) {
        return res.status(400).json({
          error: true,
          message: 'Término de búsqueda es requerido',
          code: 'TERMINO_REQUERIDO'
        });
      }

      const productos = await ProductoService.buscar(query.trim());

      res.json({
        error: false,
        message: 'Búsqueda realizada exitosamente',
        data: productos,
        total: productos.length,
        query: query.trim()
      });

    } catch (error) {
      console.error('Error en búsqueda de productos:', error);

      res.status(500).json({
        error: true,
        message: 'Error interno del servidor',
        code: 'ERROR_INTERNO'
      });
    }
  }

  /**
   * Actualizar stock de producto (ruta especial para ajustes manuales)
   */
  static async ajustarStock(req, res) {
    try {
      const { id } = req.params;
      const { cantidad, motivo = 'Ajuste manual' } = req.body;

      if (cantidad === undefined || cantidad === null) {
        return res.status(400).json({
          error: true,
          message: 'Cantidad es requerida',
          code: 'CANTIDAD_REQUERIDA'
        });
      }

      if (typeof cantidad !== 'number') {
        return res.status(400).json({
          error: true,
          message: 'Cantidad debe ser un número',
          code: 'CANTIDAD_INVALIDA'
        });
      }

      // Obtener producto actual
      const producto = await ProductoService.obtenerPorId(id);
      if (!producto) {
        return res.status(404).json({
          error: true,
          message: 'Producto no encontrado',
          code: 'PRODUCTO_NO_ENCONTRADO'
        });
      }

      // Calcular nuevo stock
      const nuevoStock = producto.stock_actual + cantidad;

      if (nuevoStock < 0) {
        return res.status(400).json({
          error: true,
          message: 'La operación resultaría en stock negativo',
          code: 'STOCK_NEGATIVO'
        });
      }

      // Actualizar stock
      const productoActualizado = await ProductoService.actualizar(id, {
        stock_actual: nuevoStock
      });

      res.json({
        error: false,
        message: 'Stock ajustado exitosamente',
        data: {
          producto: productoActualizado,
          ajuste: {
            cantidad: cantidad,
            motivo: motivo,
            stock_anterior: producto.stock_actual,
            stock_nuevo: nuevoStock
          }
        }
      });

    } catch (error) {
      console.error('Error al ajustar stock:', error);

      if (error.message.includes('Producto no encontrado')) {
        return res.status(404).json({
          error: true,
          message: 'Producto no encontrado',
          code: 'PRODUCTO_NO_ENCONTRADO'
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

export default ProductoController;