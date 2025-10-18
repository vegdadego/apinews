const express = require('express');
const controller = require('../../controllers/CategoryController');
const authenticateToken = require('../../middlewares/authenticateToken');
const authorize = require('../../middlewares/authorize');
const validate = require('../../middlewares/validate');
const { createCategoryValidation, updateCategoryValidation } = require('../../validators/categoryValidator');

const router = express.Router();

// Rutas públicas
router.get('/categorias', controller.get);
router.get('/categorias/:id', controller.getById);

// Rutas protegidas
router.post('/categorias', 
	authenticateToken, 
	authorize(['admin', 'editor']), 
	createCategoryValidation, 
	validate, 
	controller.create
);

router.put('/categorias/:id', 
	authenticateToken, 
	authorize(['admin', 'editor']), 
	updateCategoryValidation, 
	validate, 
	controller.update
);

router.delete('/categorias/:id', 
	authenticateToken, 
	authorize(['admin']), 
	controller.destroy
);

module.exports = router;


