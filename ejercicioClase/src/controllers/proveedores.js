import ProveedorService from '../services/proveedores.js';

/**
 * Controlador para operaciones de proveedores
 */
export class ProveedorController {

  /**
   * Crear un nuevo proveedor
   */
  static async crear(req, res) {
    try {
      const { nombre, contacto, email, telefono, direccion } = req.body;

      // Validar datos requeridos
      if (!nombre) {
        return res.status(400).json({
          error: true,
          message: 'Nombre es requerido',
          code: 'NOMBRE_REQUERIDO'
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

      // Validar longitud de campos
      if (nombre.trim().length < 2) {
        return res.status(400).json({
          error: true,
          message: 'El nombre debe tener al menos 2 caracteres',
          code: 'NOMBRE_CORTO'
        });
      }

      if (contacto && contacto.length > 100) {
        return res.status(400).json({
          error: true,
          message: 'El contacto no puede exceder 100 caracteres',
          code: 'CONTACTO_LARGO'
        });
      }

      if (direccion && direccion.length > 200) {
        return res.status(400).json({
          error: true,
          message: 'La dirección no puede exceder 200 caracteres',
          code: 'DIRECCION_LARGA'
        });
      }

      const proveedorData = {
        nombre: nombre.trim(),
        contacto: contacto ? contacto.trim() : null,
        email: email ? email.trim().toLowerCase() : null,
        telefono: telefono ? telefono.trim() : null,
        direccion: direccion ? direccion.trim() : null
      };

      const proveedor = await ProveedorService.crear(proveedorData);

      res.status(201).json({
        error: false,
        message: 'Proveedor creado exitosamente',
        data: proveedor
      });

    } catch (error) {
      console.error('Error al crear proveedor:', error);

      if (error.message.includes('Ya existe un proveedor con ese email')) {
        return res.status(409).json({
          error: true,
          message: 'Ya existe un proveedor con ese email',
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
   * Obtener todos los proveedores
   */
  static async obtenerTodos(req, res) {
    try {
      const proveedores = await ProveedorService.obtenerTodos();

      res.json({
        error: false,
        message: 'Proveedores obtenidos exitosamente',
        data: proveedores,
        total: proveedores.length
      });

    } catch (error) {
      console.error('Error al obtener proveedores:', error);

      res.status(500).json({
        error: true,
        message: 'Error interno del servidor',
        code: 'ERROR_INTERNO'
      });
    }
  }

  /**
   * Obtener proveedor por ID
   */
  static async obtenerPorId(req, res) {
    try {
      const { id } = req.params;

      const proveedor = await ProveedorService.obtenerPorId(id);

      if (!proveedor) {
        return res.status(404).json({
          error: true,
          message: 'Proveedor no encontrado',
          code: 'PROVEEDOR_NO_ENCONTRADO'
        });
      }

      res.json({
        error: false,
        message: 'Proveedor obtenido exitosamente',
        data: proveedor
      });

    } catch (error) {
      console.error('Error al obtener proveedor por ID:', error);

      res.status(500).json({
        error: true,
        message: 'Error interno del servidor',
        code: 'ERROR_INTERNO'
      });
    }
  }

  /**
   * Actualizar proveedor
   */
  static async actualizar(req, res) {
    try {
      const { id } = req.params;
      const { nombre, contacto, email, telefono, direccion } = req.body;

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

      if (email !== undefined) {
        if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          return res.status(400).json({
            error: true,
            message: 'Formato de email inválido',
            code: 'EMAIL_INVALIDO'
          });
        }
        email = email ? email.trim().toLowerCase() : null;
      }

      if (contacto !== undefined) {
        contacto = contacto ? contacto.trim() : null;
        if (contacto && contacto.length > 100) {
          return res.status(400).json({
            error: true,
            message: 'El contacto no puede exceder 100 caracteres',
            code: 'CONTACTO_LARGO'
          });
        }
      }

      if (direccion !== undefined) {
        direccion = direccion ? direccion.trim() : null;
        if (direccion && direccion.length > 200) {
          return res.status(400).json({
            error: true,
            message: 'La dirección no puede exceder 200 caracteres',
            code: 'DIRECCION_LARGA'
          });
        }
      }

      if (telefono !== undefined) {
        telefono = telefono ? telefono.trim() : null;
      }

      if (!nombre && contacto === undefined && email === undefined && telefono === undefined && direccion === undefined) {
        return res.status(400).json({
          error: true,
          message: 'Al menos un campo debe ser proporcionado para actualizar',
          code: 'DATOS_REQUERIDOS'
        });
      }

      const proveedorData = { nombre, contacto, email, telefono, direccion };
      const proveedor = await ProveedorService.actualizar(id, proveedorData);

      res.json({
        error: false,
        message: 'Proveedor actualizado exitosamente',
        data: proveedor
      });

    } catch (error) {
      console.error('Error al actualizar proveedor:', error);

      if (error.message.includes('Proveedor no encontrado')) {
        return res.status(404).json({
          error: true,
          message: 'Proveedor no encontrado',
          code: 'PROVEEDOR_NO_ENCONTRADO'
        });
      }

      if (error.message.includes('Ya existe un proveedor con ese email')) {
        return res.status(409).json({
          error: true,
          message: 'Ya existe un proveedor con ese email',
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
   * Eliminar proveedor
   */
  static async eliminar(req, res) {
    try {
      const { id } = req.params;

      const eliminado = await ProveedorService.eliminar(id);

      if (!eliminado) {
        return res.status(404).json({
          error: true,
          message: 'Proveedor no encontrado',
          code: 'PROVEEDOR_NO_ENCONTRADO'
        });
      }

      res.json({
        error: false,
        message: 'Proveedor eliminado exitosamente'
      });

    } catch (error) {
      console.error('Error al eliminar proveedor:', error);

      if (error.message.includes('movimientos asociados')) {
        return res.status(400).json({
          error: true,
          message: 'No se puede eliminar el proveedor porque tiene movimientos asociados',
          code: 'PROVEEDOR_CON_MOVIMIENTOS'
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
   * Buscar proveedores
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

      const proveedores = await ProveedorService.buscar(query.trim());

      res.json({
        error: false,
        message: 'Búsqueda realizada exitosamente',
        data: proveedores,
        total: proveedores.length,
        query: query.trim()
      });

    } catch (error) {
      console.error('Error en búsqueda de proveedores:', error);

      res.status(500).json({
        error: true,
        message: 'Error interno del servidor',
        code: 'ERROR_INTERNO'
      });
    }
  }

  /**
   * Obtener proveedores más activos
   */
  static async obtenerMasActivos(req, res) {
    try {
      const { limite = 10 } = req.query;

      const limiteNumero = parseInt(limite);
      if (isNaN(limiteNumero) || limiteNumero < 1 || limiteNumero > 50) {
        return res.status(400).json({
          error: true,
          message: 'El límite debe ser un número entre 1 y 50',
          code: 'LIMITE_INVALIDO'
        });
      }

      const proveedores = await ProveedorService.obtenerMasActivos(limiteNumero);

      res.json({
        error: false,
        message: 'Proveedores más activos obtenidos exitosamente',
        data: proveedores,
        total: proveedores.length,
        limite: limiteNumero
      });

    } catch (error) {
      console.error('Error al obtener proveedores más activos:', error);

      res.status(500).json({
        error: true,
        message: 'Error interno del servidor',
        code: 'ERROR_INTERNO'
      });
    }
  }
}

export default ProveedorController;