import express from 'express';
import ProveedorController from '../controllers/proveedores.js';
import verificarToken from '../middlewares/auth.js';
import esAdmin from '../middlewares/esAdmin.js';

const router = express.Router();

/**
 * @swagger
 * /api/proveedores/mas-activos:
 *   get:
 *     summary: Obtener proveedores más activos
 *     tags: [Proveedores]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: limite
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 50
 *           default: 10
 *         description: Número máximo de proveedores a retornar
 *     responses:
 *       200:
 *         description: Proveedores obtenidos exitosamente
 *       400:
 *         description: Parámetros inválidos
 *       401:
 *         description: Token requerido
 */
router.get('/mas-activos', verificarToken, ProveedorController.obtenerMasActivos);

/**
 * @swagger
 * /api/proveedores/buscar:
 *   get:
 *     summary: Buscar proveedores por nombre o contacto
 *     tags: [Proveedores]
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
router.get('/buscar', verificarToken, ProveedorController.buscar);

/**
 * @swagger
 * /api/proveedores:
 *   get:
 *     summary: Obtener todos los proveedores
 *     tags: [Proveedores]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Proveedores obtenidos exitosamente
 *       401:
 *         description: Token requerido
 */
router.get('/', verificarToken, ProveedorController.obtenerTodos);

/**
 * @swagger
 * /api/proveedores/{id}:
 *   get:
 *     summary: Obtener proveedor por ID
 *     tags: [Proveedores]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del proveedor
 *     responses:
 *       200:
 *         description: Proveedor obtenido exitosamente
 *       401:
 *         description: Token requerido
 *       404:
 *         description: Proveedor no encontrado
 */
router.get('/:id', verificarToken, ProveedorController.obtenerPorId);

/**
 * @swagger
 * /api/proveedores:
 *   post:
 *     summary: Crear nuevo proveedor
 *     tags: [Proveedores]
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
 *                 description: Nombre del proveedor
 *               contacto:
 *                 type: string
 *                 maxLength: 100
 *                 description: Persona de contacto
 *               email:
 *                 type: string
 *                 format: email
 *                 description: Email del proveedor
 *               telefono:
 *                 type: string
 *                 description: Teléfono del proveedor
 *               direccion:
 *                 type: string
 *                 maxLength: 200
 *                 description: Dirección del proveedor
 *     responses:
 *       201:
 *         description: Proveedor creado exitosamente
 *       400:
 *         description: Datos inválidos
 *       401:
 *         description: Token requerido
 *       409:
 *         description: Email ya existe
 */
router.post('/', verificarToken, ProveedorController.crear);

/**
 * @swagger
 * /api/proveedores/{id}:
 *   put:
 *     summary: Actualizar proveedor
 *     tags: [Proveedores]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del proveedor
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
 *                 description: Nombre del proveedor
 *               contacto:
 *                 type: string
 *                 maxLength: 100
 *                 description: Persona de contacto
 *               email:
 *                 type: string
 *                 format: email
 *                 description: Email del proveedor
 *               telefono:
 *                 type: string
 *                 description: Teléfono del proveedor
 *               direccion:
 *                 type: string
 *                 maxLength: 200
 *                 description: Dirección del proveedor
 *     responses:
 *       200:
 *         description: Proveedor actualizado exitosamente
 *       400:
 *         description: Datos inválidos
 *       401:
 *         description: Token requerido
 *       404:
 *         description: Proveedor no encontrado
 *       409:
 *         description: Email ya existe
 */
router.put('/:id', verificarToken, ProveedorController.actualizar);

/**
 * @swagger
 * /api/proveedores/{id}:
 *   delete:
 *     summary: Eliminar proveedor
 *     tags: [Proveedores]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del proveedor
 *     responses:
 *       200:
 *         description: Proveedor eliminado exitosamente
 *       400:
 *         description: No se puede eliminar proveedor con movimientos asociados
 *       401:
 *         description: Token requerido
 *       403:
 *         description: Permisos insuficientes
 *       404:
 *         description: Proveedor no encontrado
 */
router.delete('/:id', verificarToken, esAdmin, ProveedorController.eliminar);

export default router;