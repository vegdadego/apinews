const express = require('express');
const controller = require('../../controllers/NewController');
const authenticateToken = require('../../middlewares/authenticateToken');
const authorize = require('../../middlewares/authorize');
const validate = require('../../middlewares/validate');
const { createNewsValidation, updateNewsValidation } = require('../../validators/newsValidator');

const router = express.Router();

// Rutas públicas
router.get('/noticias', controller.get);
router.get('/noticias/:id', controller.getById);

// Rutas protegidas
router.post('/noticias', 
	authenticateToken, 
	authorize(['admin', 'editor']), 
	createNewsValidation, 
	validate, 
	controller.create
);

router.put('/noticias/:id', 
	authenticateToken, 
	authorize(['admin', 'editor']), 
	updateNewsValidation, 
	validate, 
	controller.update
);

router.delete('/noticias/:id', 
	authenticateToken, 
	authorize(['admin']), 
	controller.destroy
);

module.exports = router;


