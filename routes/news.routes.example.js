/**
 * EJEMPLO: Rutas de Noticias usando verifyRole
 * 
 * Este archivo muestra cómo usar el middleware verifyRole
 * para proteger rutas de forma más limpia y concisa.
 */

const express = require('express');
const router = express.Router();

// Middleware combinado (autenticación + autorización)
const verifyRole = require('../middlewares/verifyRole');

// Middleware de validación
const validate = require('../middlewares/validate');

// Controlador
const controller = require('../controllers/newsController');

// Validadores
const {
	createNewsValidation,
	updateNewsValidation
} = require('../validators/newsValidator');

/**
 * =================================================
 * RUTAS PÚBLICAS (sin autenticación)
 * =================================================
 */

/**
 * GET /api/news
 * Obtener todas las noticias
 * Acceso: Público
 */
router.get('/news', controller.getAll);

/**
 * GET /api/news/:id
 * Obtener noticia por ID
 * Acceso: Público
 */
router.get('/news/:id', controller.getById);

/**
 * =================================================
 * RUTAS PROTEGIDAS CON verifyRole
 * =================================================
 */

/**
 * POST /api/news
 * Crear nueva noticia
 * Acceso: Admin y Editor
 */
router.post('/news',
	verifyRole(['admin', 'editor']),  // 1️⃣ Autenticar + autorizar
	createNewsValidation,              // 2️⃣ Validar datos
	validate,                          // 3️⃣ Procesar validación
	controller.create                  // 4️⃣ Ejecutar controlador
);

/**
 * PUT /api/news/:id
 * Actualizar noticia existente
 * Acceso: Admin, Editor y Moderador
 */
router.put('/news/:id',
	verifyRole(['admin', 'editor', 'moderador']),
	updateNewsValidation,
	validate,
	controller.update
);

/**
 * DELETE /api/news/:id
 * Eliminar noticia
 * Acceso: Solo Admin
 */
router.delete('/news/:id',
	verifyRole(['admin']),
	controller.delete
);

/**
 * =================================================
 * RUTA PROTEGIDA - TODOS LOS AUTENTICADOS
 * =================================================
 */

/**
 * POST /api/news/:id/like
 * Me gusta en una noticia
 * Acceso: Cualquier usuario autenticado
 */
router.post('/news/:id/like',
	verifyRole(),  // Sin roles = todos los autenticados
	controller.like
);

module.exports = router;

