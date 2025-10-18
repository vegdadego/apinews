const express = require('express');
const controller = require('../../controllers/ProfileController');
const authenticateToken = require('../../middlewares/authenticateToken');
const authorize = require('../../middlewares/authorize');
const validate = require('../../middlewares/validate');
const { createProfileValidation, updateProfileValidation } = require('../../validators/profileValidator');

const router = express.Router();

// Rutas públicas
router.get('/perfiles', controller.get);
router.get('/perfiles/:id', controller.getById);

// Rutas protegidas
router.post('/perfiles', 
	authenticateToken, 
	authorize(['admin', 'editor']), 
	createProfileValidation, 
	validate, 
	controller.create
);

router.put('/perfiles/:id', 
	authenticateToken, 
	authorize(['admin', 'editor']), 
	updateProfileValidation, 
	validate, 
	controller.update
);

router.delete('/perfiles/:id', 
	authenticateToken, 
	authorize(['admin']), 
	controller.destroy
);

module.exports = router;



