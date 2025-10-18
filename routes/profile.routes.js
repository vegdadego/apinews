const express = require('express');
const router = express.Router();

// Middlewares
const verifyRole = require('../middlewares/verifyRole');  // Middleware combinado
const validate = require('../middlewares/validate');

// Controlador
const {
	getProfiles,
	getProfileById,
	createProfile,
	updateProfile,
	deleteProfile
} = require('../controllers/profileController');

// Validadores
const {
	createProfileValidation,
	updateProfileValidation
} = require('../validators/profileValidator');

/**
 * Rutas CRUD para Perfiles
 * Base: /api/profiles
 */

// ============================================
// RUTAS PÚBLICAS / AUTENTICADAS
// ============================================

/**
 * GET /api/profiles
 * Obtener todos los perfiles
 * Acceso: Todos los usuarios autenticados
 */
router.get('/profiles',
	verifyRole(), // Todos los autenticados
	getProfiles
);

/**
 * GET /api/profiles/:id
 * Obtener perfil por ID
 * Acceso: Todos los usuarios autenticados
 */
router.get('/profiles/:id',
	verifyRole(),
	getProfileById
);

// ============================================
// RUTAS PROTEGIDAS - SOLO ADMIN
// ============================================

/**
 * POST /api/profiles
 * Crear nuevo perfil
 * Acceso: Solo Admin
 */
router.post('/profiles',
	verifyRole(['admin']),          // 1. Autenticar y autorizar (Admin)
	createProfileValidation,        // 2. Validar datos
	validate,                       // 3. Procesar validación
	createProfile                   // 4. Ejecutar controlador
);

/**
 * PUT /api/profiles/:id
 * Actualizar perfil existente
 * Acceso: Solo Admin
 */
router.put('/profiles/:id',
	verifyRole(['admin']),
	updateProfileValidation,
	validate,
	updateProfile
);

/**
 * DELETE /api/profiles/:id
 * Eliminar perfil
 * Acceso: Solo Admin
 * Nota: No se puede eliminar si hay usuarios asociados
 */
router.delete('/profiles/:id',
	verifyRole(['admin']),
	deleteProfile
);

module.exports = router;

