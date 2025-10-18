const express = require('express');
const controller = require('../controllers/authController');
const authenticateToken = require('../middlewares/authenticateToken');
const validate = require('../middlewares/validate');
const { loginValidation } = require('../validators/authValidator');
const { registerUserValidation } = require('../validators/userValidator');

const router = express.Router();

// Rutas públicas
router.post('/login', loginValidation, validate, controller.login);
router.post('/registro', registerUserValidation, validate, controller.register);

// Ruta protegida - Verificar rol actual
router.get('/check-role', authenticateToken, controller.checkRole);

module.exports = router;


