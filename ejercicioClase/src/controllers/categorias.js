import CategoriaService from '../services/categorias.js';

/**
 * Controlador para operaciones de categorías
 */
export class CategoriaController {

  /**
   * Crear una nueva categoría
   */
  static async crear(req, res) {
    try {
      const { nombre, descripcion } = req.body;

      // Validar datos requeridos
      if (!nombre) {
        return res.status(400).json({
          error: true,
          message: 'Nombre es requerido',
          code: 'NOMBRE_REQUERIDO'
        });
      }

      // Validar longitud del nombre
      if (nombre.trim().length < 2) {
        return res.status(400).json({
          error: true,
          message: 'El nombre debe tener al menos 2 caracteres',
          code: 'NOMBRE_CORTO'
        });
      }

      // Validar longitud de la descripción si se proporciona
      if (descripcion && descripcion.length > 500) {
        return res.status(400).json({
          error: true,
          message: 'La descripción no puede exceder 500 caracteres',
          code: 'DESCRIPCION_LARGA'
        });
      }

      const categoriaData = {
        nombre: nombre.trim(),
        descripcion: descripcion ? descripcion.trim() : null
      };

      const categoria = await CategoriaService.crear(categoriaData);

      res.status(201).json({
        error: false,
        message: 'Categoría creada exitosamente',
        data: categoria
      });

    } catch (error) {
      console.error('Error al crear categoría:', error);

      if (error.message.includes('Ya existe una categoría con ese nombre')) {
        return res.status(409).json({
          error: true,
          message: 'Ya existe una categoría con ese nombre',
          code: 'NOMBRE_DUPLICADO'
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
   * Obtener todas las categorías
   */
  static async obtenerTodas(req, res) {
    try {
      const categorias = await CategoriaService.obtenerTodas();

      res.json({
        error: false,
        message: 'Categorías obtenidas exitosamente',
        data: categorias,
        total: categorias.length
      });

    } catch (error) {
      console.error('Error al obtener categorías:', error);

      res.status(500).json({
        error: true,
        message: 'Error interno del servidor',
        code: 'ERROR_INTERNO'
      });
    }
  }

  /**
   * Obtener categoría por ID
   */
  static async obtenerPorId(req, res) {
    try {
      const { id } = req.params;

      const categoria = await CategoriaService.obtenerPorId(id);

      if (!categoria) {
        return res.status(404).json({
          error: true,
          message: 'Categoría no encontrada',
          code: 'CATEGORIA_NO_ENCONTRADA'
        });
      }

      res.json({
        error: false,
        message: 'Categoría obtenida exitosamente',
        data: categoria
      });

    } catch (error) {
      console.error('Error al obtener categoría por ID:', error);

      res.status(500).json({
        error: true,
        message: 'Error interno del servidor',
        code: 'ERROR_INTERNO'
      });
    }
  }

  /**
   * Actualizar categoría
   */
  static async actualizar(req, res) {
    try {
      const { id } = req.params;
      const { nombre, descripcion } = req.body;

      // Validar datos si se proporcionan
      if (nombre !== undefined) {
        if (nombre.trim().length < 2) {
          return res.status(400).json({
            error: true,
            message: 'El nombre debe tener al menos 2 caracteres',
            code: 'NOMBRE_CORTO'
          });
        }
        nombre = nombre.trim();
      }

      if (descripcion !== undefined) {
        if (descripcion.length > 500) {
          return res.status(400).json({
            error: true,
            message: 'La descripción no puede exceder 500 caracteres',
            code: 'DESCRIPCION_LARGA'
          });
        }
        descripcion = descripcion.trim();
      }

      if (!nombre && descripcion === undefined) {
        return res.status(400).json({
          error: true,
          message: 'Al menos nombre o descripción deben ser proporcionados',
          code: 'DATOS_REQUERIDOS'
        });
      }

      const categoriaData = { nombre, descripcion };
      const categoria = await CategoriaService.actualizar(id, categoriaData);

      res.json({
        error: false,
        message: 'Categoría actualizada exitosamente',
        data: categoria
      });

    } catch (error) {
      console.error('Error al actualizar categoría:', error);

      if (error.message.includes('Categoría no encontrada')) {
        return res.status(404).json({
          error: true,
          message: 'Categoría no encontrada',
          code: 'CATEGORIA_NO_ENCONTRADA'
        });
      }

      if (error.message.includes('Ya existe una categoría con ese nombre')) {
        return res.status(409).json({
          error: true,
          message: 'Ya existe una categoría con ese nombre',
          code: 'NOMBRE_DUPLICADO'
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
   * Eliminar categoría
   */
  static async eliminar(req, res) {
    try {
      const { id } = req.params;

      const eliminado = await CategoriaService.eliminar(id);

      if (!eliminado) {
        return res.status(404).json({
          error: true,
          message: 'Categoría no encontrada',
          code: 'CATEGORIA_NO_ENCONTRADA'
        });
      }

      res.json({
        error: false,
        message: 'Categoría eliminada exitosamente'
      });

    } catch (error) {
      console.error('Error al eliminar categoría:', error);

      if (error.message.includes('productos asociados')) {
        return res.status(400).json({
          error: true,
          message: 'No se puede eliminar la categoría porque tiene productos asociados',
          code: 'CATEGORIA_CON_PRODUCTOS'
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
   * Buscar categorías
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

      const categorias = await CategoriaService.buscar(query.trim());

      res.json({
        error: false,
        message: 'Búsqueda realizada exitosamente',
        data: categorias,
        total: categorias.length,
        query: query.trim()
      });

    } catch (error) {
      console.error('Error en búsqueda de categorías:', error);

      res.status(500).json({
        error: true,
        message: 'Error interno del servidor',
        code: 'ERROR_INTERNO'
      });
    }
  }
}

export default CategoriaController;