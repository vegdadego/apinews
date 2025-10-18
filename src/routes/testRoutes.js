const express = require('express');
const controller = require('../../controllers/TestController');
const validate = require('../../middlewares/validate');
const { testValidation } = require('../../validators/testValidator');

const router = express.Router();

// Ruta de prueba para validaciones
router.post('/test/validate', testValidation, validate, controller.testValidate);

module.exports = router;

