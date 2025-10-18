const express = require('express');
const controller = require('../../controllers/UserController');
const authenticateToken = require('../../middlewares/authenticateToken');
const authorize = require('../../middlewares/authorize');
const validate = require('../../middlewares/validate');
const { registerUserValidation, createUserValidation, updateUserValidation } = require('../../validators/userValidator');

const router = express.Router();

// Rutas públicas
router.get('/usuarios', controller.get);
router.get('/usuarios/:id', controller.getById);
router.post('/usuarios/registro', registerUserValidation, validate, controller.create);

// Rutas protegidas
router.post('/usuarios', 
	authenticateToken, 
	authorize(['admin']), 
	createUserValidation, 
	validate, 
	controller.create
);

router.put('/usuarios/:id', 
	authenticateToken, 
	authorize(['admin']), 
	updateUserValidation, 
	validate, 
	controller.update
);

router.delete('/usuarios/:id', 
	authenticateToken, 
	authorize(['admin']), 
	controller.destroy
);

module.exports = router;


