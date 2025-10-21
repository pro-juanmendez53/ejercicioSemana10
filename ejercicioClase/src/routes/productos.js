import express from 'express';
import ProductoController from '../controllers/productos.js';
import verificarToken from '../middlewares/auth.js';
import esAdmin from '../middlewares/esAdmin.js';

const router = express.Router();

/**
 * @swagger
 * /api/productos/stock-bajo:
 *   get:
 *     summary: Obtener productos con stock bajo
 *     tags: [Productos]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Productos con stock bajo obtenidos exitosamente
 *       401:
 *         description: Token requerido
 */
router.get('/stock-bajo', verificarToken, ProductoController.obtenerStockBajo);

/**
 * @swagger
 * /api/productos/buscar:
 *   get:
 *     summary: Buscar productos por nombre o descripción
 *     tags: [Productos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: q
 *         required: true
 *         schema:
 *           type: string
 *         description: Término de búsqueda
 *     responses:
 *       200:
 *         description: Resultados de búsqueda
 *       400:
 *         description: Término de búsqueda requerido
 *       401:
 *         description: Token requerido
 */
router.get('/buscar', verificarToken, ProductoController.buscar);

/**
 * @swagger
 * /api/productos:
 *   get:
 *     summary: Obtener todos los productos con filtros opcionales
 *     tags: [Productos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: activo
 *         schema:
 *           type: boolean
 *         description: Filtrar por estado activo
 *       - in: query
 *         name: categoria_id
 *         schema:
 *           type: integer
 *         description: Filtrar por categoría
 *       - in: query
 *         name: stock_bajo
 *         schema:
 *           type: boolean
 *         description: Mostrar solo productos con stock bajo
 *     responses:
 *       200:
 *         description: Productos obtenidos exitosamente
 *       401:
 *         description: Token requerido
 */
router.get('/', verificarToken, ProductoController.obtenerTodos);

/**
 * @swagger
 * /api/productos/{id}:
 *   get:
 *     summary: Obtener producto por ID
 *     tags: [Productos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del producto
 *     responses:
 *       200:
 *         description: Producto obtenido exitosamente
 *       401:
 *         description: Token requerido
 *       404:
 *         description: Producto no encontrado
 */
router.get('/:id', verificarToken, ProductoController.obtenerPorId);

/**
 * @swagger
 * /api/productos:
 *   post:
 *     summary: Crear nuevo producto
 *     tags: [Productos]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - nombre
 *               - precio
 *               - categoria_id
 *             properties:
 *               nombre:
 *                 type: string
 *                 description: Nombre del producto
 *               descripcion:
 *                 type: string
 *                 description: Descripción del producto
 *               precio:
 *                 type: number
 *                 minimum: 0
 *                 description: Precio del producto
 *               stock_actual:
 *                 type: integer
 *                 minimum: 0
 *                 default: 0
 *                 description: Stock actual del producto
 *               stock_minimo:
 *                 type: integer
 *                 minimum: 0
 *                 default: 1
 *                 description: Stock mínimo del producto
 *               categoria_id:
 *                 type: integer
 *                 description: ID de la categoría
 *               activo:
 *                 type: boolean
 *                 default: true
 *                 description: Estado activo del producto
 *     responses:
 *       201:
 *         description: Producto creado exitosamente
 *       400:
 *         description: Datos inválidos
 *       401:
 *         description: Token requerido
 */
router.post('/', verificarToken, ProductoController.crear);

/**
 * @swagger
 * /api/productos/{id}:
 *   put:
 *     summary: Actualizar producto
 *     tags: [Productos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del producto
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nombre:
 *                 type: string
 *                 description: Nombre del producto
 *               descripcion:
 *                 type: string
 *                 description: Descripción del producto
 *               precio:
 *                 type: number
 *                 minimum: 0
 *                 description: Precio del producto
 *               stock_actual:
 *                 type: integer
 *                 minimum: 0
 *                 description: Stock actual del producto
 *               stock_minimo:
 *                 type: integer
 *                 minimum: 0
 *                 description: Stock mínimo del producto
 *               categoria_id:
 *                 type: integer
 *                 description: ID de la categoría
 *               activo:
 *                 type: boolean
 *                 description: Estado activo del producto
 *     responses:
 *       200:
 *         description: Producto actualizado exitosamente
 *       400:
 *         description: Datos inválidos
 *       401:
 *         description: Token requerido
 *       404:
 *         description: Producto no encontrado
 */
router.put('/:id', verificarToken, ProductoController.actualizar);

/**
 * @swagger
 * /api/productos/{id}:
 *   delete:
 *     summary: Eliminar producto
 *     tags: [Productos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del producto
 *     responses:
 *       200:
 *         description: Producto eliminado exitosamente
 *       401:
 *         description: Token requerido
 *       403:
 *         description: Permisos insuficientes
 *       404:
 *         description: Producto no encontrado
 */
router.delete('/:id', verificarToken, esAdmin, ProductoController.eliminar);

/**
 * @swagger
 * /api/productos/{id}/ajustar-stock:
 *   put:
 *     summary: Ajustar stock de producto manualmente
 *     tags: [Productos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del producto
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - cantidad
 *             properties:
 *               cantidad:
 *                 type: integer
 *                 description: Cantidad a ajustar (positiva para entrada, negativa para salida)
 *               motivo:
 *                 type: string
 *                 default: "Ajuste manual"
 *                 description: Motivo del ajuste
 *     responses:
 *       200:
 *         description: Stock ajustado exitosamente
 *       400:
 *         description: Datos inválidos
 *       401:
 *         description: Token requerido
 *       404:
 *         description: Producto no encontrado
 */
router.put('/:id/ajustar-stock', verificarToken, ProductoController.ajustarStock);

export default router;