import express from 'express';
import CategoriaController from '../controllers/categorias.js';
import verificarToken from '../middlewares/auth.js';
import esAdmin from '../middlewares/esAdmin.js';

const router = express.Router();

/**
 * @swagger
 * /api/categorias/buscar:
 *   get:
 *     summary: Buscar categorías por nombre o descripción
 *     tags: [Categorías]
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
router.get('/buscar', verificarToken, CategoriaController.buscar);

/**
 * @swagger
 * /api/categorias:
 *   get:
 *     summary: Obtener todas las categorías
 *     tags: [Categorías]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Categorías obtenidas exitosamente
 *       401:
 *         description: Token requerido
 */
router.get('/', verificarToken, CategoriaController.obtenerTodas);

/**
 * @swagger
 * /api/categorias/{id}:
 *   get:
 *     summary: Obtener categoría por ID
 *     tags: [Categorías]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la categoría
 *     responses:
 *       200:
 *         description: Categoría obtenida exitosamente
 *       401:
 *         description: Token requerido
 *       404:
 *         description: Categoría no encontrada
 */
router.get('/:id', verificarToken, CategoriaController.obtenerPorId);

/**
 * @swagger
 * /api/categorias:
 *   post:
 *     summary: Crear nueva categoría
 *     tags: [Categorías]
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
 *             properties:
 *               nombre:
 *                 type: string
 *                 minLength: 2
 *                 description: Nombre de la categoría
 *               descripcion:
 *                 type: string
 *                 maxLength: 500
 *                 description: Descripción de la categoría
 *     responses:
 *       201:
 *         description: Categoría creada exitosamente
 *       400:
 *         description: Datos inválidos
 *       401:
 *         description: Token requerido
 *       409:
 *         description: Nombre de categoría ya existe
 */
router.post('/', verificarToken, CategoriaController.crear);

/**
 * @swagger
 * /api/categorias/{id}:
 *   put:
 *     summary: Actualizar categoría
 *     tags: [Categorías]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la categoría
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nombre:
 *                 type: string
 *                 minLength: 2
 *                 description: Nombre de la categoría
 *               descripcion:
 *                 type: string
 *                 maxLength: 500
 *                 description: Descripción de la categoría
 *     responses:
 *       200:
 *         description: Categoría actualizada exitosamente
 *       400:
 *         description: Datos inválidos
 *       401:
 *         description: Token requerido
 *       404:
 *         description: Categoría no encontrada
 *       409:
 *         description: Nombre de categoría ya existe
 */
router.put('/:id', verificarToken, CategoriaController.actualizar);

/**
 * @swagger
 * /api/categorias/{id}:
 *   delete:
 *     summary: Eliminar categoría
 *     tags: [Categorías]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la categoría
 *     responses:
 *       200:
 *         description: Categoría eliminada exitosamente
 *       400:
 *         description: No se puede eliminar categoría con productos asociados
 *       401:
 *         description: Token requerido
 *       403:
 *         description: Permisos insuficientes
 *       404:
 *         description: Categoría no encontrada
 */
router.delete('/:id', verificarToken, esAdmin, CategoriaController.eliminar);

export default router;