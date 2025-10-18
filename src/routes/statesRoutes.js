const express = require('express');
const controller = require('../../controllers/StateController');
const authenticateToken = require('../../middlewares/authenticateToken');
const authorize = require('../../middlewares/authorize');
const validate = require('../../middlewares/validate');
const { createStateValidation, updateStateValidation } = require('../../validators/stateValidator');

const router = express.Router();

// Rutas públicas
router.get('/estados', controller.get);
router.get('/estados/:id', controller.getById);

// Rutas protegidas
router.post('/estados', 
	authenticateToken, 
	authorize(['admin', 'editor']), 
	createStateValidation, 
	validate, 
	controller.create
);

router.put('/estados/:id', 
	authenticateToken, 
	authorize(['admin', 'editor']), 
	updateStateValidation, 
	validate, 
	controller.update
);

router.delete('/estados/:id', 
	authenticateToken, 
	authorize(['admin']), 
	controller.destroy
);

module.exports = router;


