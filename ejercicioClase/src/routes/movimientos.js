import express from 'express';
import MovimientoController from '../controllers/movimientos.js';
import verificarToken from '../middlewares/auth.js';
import esAdmin from '../middlewares/esAdmin.js';

const router = express.Router();

/**
 * @swagger
 * /api/movimientos/estadisticas:
 *   get:
 *     summary: Obtener estadísticas de movimientos
 *     tags: [Movimientos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: fecha_desde
 *         schema:
 *           type: string
 *           format: date
 *         description: Fecha de inicio (YYYY-MM-DD)
 *       - in: query
 *         name: fecha_hasta
 *         schema:
 *           type: string
 *           format: date
 *         description: Fecha de fin (YYYY-MM-DD)
 *     responses:
 *       200:
 *         description: Estadísticas obtenidas exitosamente
 *       401:
 *         description: Token requerido
 */
router.get('/estadisticas', verificarToken, MovimientoController.obtenerEstadisticas);

/**
 * @swagger
 * /api/movimientos/reporte:
 *   get:
 *     summary: Obtener reporte de movimientos por período
 *     tags: [Movimientos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: fecha_inicio
 *         required: true
 *         schema:
 *           type: string
 *           format: date
 *         description: Fecha de inicio (YYYY-MM-DD)
 *       - in: query
 *         name: fecha_fin
 *         required: true
 *         schema:
 *           type: string
 *           format: date
 *         description: Fecha de fin (YYYY-MM-DD)
 *     responses:
 *       200:
 *         description: Reporte generado exitosamente
 *       400:
 *         description: Parámetros inválidos
 *       401:
 *         description: Token requerido
 */
router.get('/reporte', verificarToken, MovimientoController.obtenerReporte);

/**
 * @swagger
 * /api/movimientos/producto/{producto_id}:
 *   get:
 *     summary: Obtener movimientos de un producto específico
 *     tags: [Movimientos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: producto_id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del producto
 *       - in: query
 *         name: limite
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 20
 *         description: Número máximo de movimientos
 *     responses:
 *       200:
 *         description: Movimientos obtenidos exitosamente
 *       401:
 *         description: Token requerido
 */
router.get('/producto/:producto_id', verificarToken, MovimientoController.obtenerPorProducto);

/**
 * @swagger
 * /api/movimientos/proveedor/{proveedor_id}:
 *   get:
 *     summary: Obtener movimientos de un proveedor específico
 *     tags: [Movimientos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: proveedor_id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del proveedor
 *       - in: query
 *         name: limite
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 20
 *         description: Número máximo de movimientos
 *     responses:
 *       200:
 *         description: Movimientos obtenidos exitosamente
 *       401:
 *         description: Token requerido
 */
router.get('/proveedor/:proveedor_id', verificarToken, MovimientoController.obtenerPorProveedor);

/**
 * @swagger
 * /api/movimientos:
 *   get:
 *     summary: Obtener todos los movimientos con filtros opcionales
 *     tags: [Movimientos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: producto_id
 *         schema:
 *           type: integer
 *         description: Filtrar por producto
 *       - in: query
 *         name: tipo_movimiento
 *         schema:
 *           type: string
 *           enum: [entrada, salida]
 *         description: Filtrar por tipo de movimiento
 *       - in: query
 *         name: proveedor_id
 *         schema:
 *           type: integer
 *         description: Filtrar por proveedor
 *       - in: query
 *         name: fecha_desde
 *         schema:
 *           type: string
 *           format: date
 *         description: Fecha de inicio
 *       - in: query
 *         name: fecha_hasta
 *         schema:
 *           type: string
 *           format: date
 *         description: Fecha de fin
 *       - in: query
 *         name: limite
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 1000
 *           default: 50
 *         description: Número máximo de registros
 *       - in: query
 *         name: offset
 *         schema:
 *           type: integer
 *           minimum: 0
 *           default: 0
 *         description: Número de registros a saltar
 *     responses:
 *       200:
 *         description: Movimientos obtenidos exitosamente
 *       400:
 *         description: Parámetros inválidos
 *       401:
 *         description: Token requerido
 */
router.get('/', verificarToken, MovimientoController.obtenerTodos);

/**
 * @swagger
 * /api/movimientos/{id}:
 *   get:
 *     summary: Obtener movimiento por ID
 *     tags: [Movimientos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del movimiento
 *     responses:
 *       200:
 *         description: Movimiento obtenido exitosamente
 *       401:
 *         description: Token requerido
 *       404:
 *         description: Movimiento no encontrado
 */
router.get('/:id', verificarToken, MovimientoController.obtenerPorId);

/**
 * @swagger
 * /api/movimientos:
 *   post:
 *     summary: Crear nuevo movimiento de inventario
 *     tags: [Movimientos]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - producto_id
 *               - tipo_movimiento
 *               - cantidad
 *             properties:
 *               producto_id:
 *                 type: integer
 *                 description: ID del producto
 *               tipo_movimiento:
 *                 type: string
 *                 enum: [entrada, salida]
 *                 description: Tipo de movimiento
 *               cantidad:
 *                 type: integer
 *                 minimum: 1
 *                 description: Cantidad del movimiento
 *               precio_unitario:
 *                 type: number
 *                 minimum: 0
 *                 description: Precio unitario del producto
 *               proveedor_id:
 *                 type: integer
 *                 description: ID del proveedor (requerido para entradas)
 *               motivo:
 *                 type: string
 *                 description: Motivo del movimiento
 *     responses:
 *       201:
 *         description: Movimiento creado exitosamente
 *       400:
 *         description: Datos inválidos
 *       401:
 *         description: Token requerido
 *       404:
 *         description: Producto o proveedor no encontrado
 */
router.post('/', verificarToken, MovimientoController.crear);

/**
 * @swagger
 * /api/movimientos/entrada-masiva:
 *   post:
 *     summary: Crear entrada masiva de productos
 *     tags: [Movimientos]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - producto_id
 *               - cantidad_total
 *               - items
 *             properties:
 *               producto_id:
 *                 type: integer
 *                 description: ID del producto
 *               cantidad_total:
 *                 type: integer
 *                 minimum: 1
 *                 description: Cantidad total de la entrada
 *               precio_unitario:
 *                 type: number
 *                 minimum: 0
 *                 description: Precio unitario por defecto
 *               proveedor_id:
 *                 type: integer
 *                 description: ID del proveedor
 *               motivo:
 *                 type: string
 *                 description: Motivo general de la entrada
 *               items:
 *                 type: array
 *                 description: Items individuales de la entrada
 *                 items:
 *                   type: object
 *                   properties:
 *                     cantidad:
 *                       type: integer
 *                       minimum: 1
 *                     precio_unitario:
 *                       type: number
 *                       minimum: 0
 *                     motivo:
 *                       type: string
 *     responses:
 *       201:
 *         description: Entrada masiva creada exitosamente
 *       400:
 *         description: Datos inválidos
 *       401:
 *         description: Token requerido
 */
router.post('/entrada-masiva', verificarToken, MovimientoController.crearEntradaMasiva);

/**
 * @swagger
 * /api/movimientos/{id}:
 *   delete:
 *     summary: Eliminar movimiento (solo admin y movimientos recientes)
 *     tags: [Movimientos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del movimiento
 *     responses:
 *       200:
 *         description: Movimiento eliminado exitosamente
 *       400:
 *         description: Solo se pueden eliminar movimientos recientes
 *       401:
 *         description: Token requerido
 *       403:
 *         description: Permisos insuficientes
 *       404:
 *         description: Movimiento no encontrado
 */
router.delete('/:id', verificarToken, esAdmin, MovimientoController.eliminar);

export default router;