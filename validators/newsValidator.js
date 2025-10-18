const { check, body } = require('express-validator');

const createNewsValidation = [
	check('titulo')
		.trim()
		.escape()
		.notEmpty().withMessage('El título es obligatorio')
		.isLength({ min: 5 }).withMessage('El título debe tener al menos 5 caracteres')
		.isLength({ max: 200 }).withMessage('El título no puede exceder 200 caracteres'),
	
	check('contenido')
		.trim()
		.notEmpty().withMessage('El contenido es obligatorio')
		.isLength({ min: 10 }).withMessage('El contenido debe tener al menos 10 caracteres'),
	
	check('resumen')
		.optional()
		.trim()
		.escape()
		.isLength({ max: 500 }).withMessage('El resumen no puede exceder 500 caracteres'),
	
	check('imagen')
		.optional()
		.trim()
		.isURL().withMessage('La URL de la imagen debe ser válida'),
	
	check('image')
		.optional()
		.trim()
		.isURL().withMessage('La URL de la imagen debe ser válida'),
	
	check('categoria_id')
		.notEmpty().withMessage('El ID de categoría es obligatorio')
		.isInt({ min: 1 }).withMessage('El ID debe ser un número entero'),
	
	check('categoryId')
		.optional()
		.notEmpty().withMessage('El ID de categoría es obligatorio')
		.isInt().withMessage('El ID debe ser un número entero'),
	
	check('estado_id')
		.optional()
		.isInt({ min: 1 }).withMessage('El ID de estado debe ser un número entero positivo'),
	
	check('usuario_id')
		.optional()
		.isInt({ min: 1 }).withMessage('El ID de usuario debe ser un número entero positivo'),
	
	check('publicado')
		.optional()
		.isBoolean().withMessage('El campo publicado debe ser booleano')
];

const updateNewsValidation = [
	check('titulo')
		.optional()
		.trim()
		.escape()
		.notEmpty().withMessage('El título no puede estar vacío')
		.isLength({ min: 5 }).withMessage('El título debe tener al menos 5 caracteres')
		.isLength({ max: 200 }).withMessage('El título no puede exceder 200 caracteres'),
	
	check('contenido')
		.optional()
		.trim()
		.notEmpty().withMessage('El contenido no puede estar vacío')
		.isLength({ min: 10 }).withMessage('El contenido debe tener al menos 10 caracteres'),
	
	check('resumen')
		.optional()
		.trim()
		.escape()
		.isLength({ max: 500 }).withMessage('El resumen no puede exceder 500 caracteres'),
	
	check('imagen')
		.optional()
		.trim()
		.isURL().withMessage('La URL de la imagen debe ser válida'),
	
	check('image')
		.optional()
		.trim()
		.isURL().withMessage('La URL de la imagen debe ser válida'),
	
	check('categoria_id')
		.optional()
		.isInt({ min: 1 }).withMessage('El ID de categoría debe ser un número entero positivo'),
	
	check('categoryId')
		.optional()
		.isInt().withMessage('El ID debe ser un número entero'),
	
	check('estado_id')
		.optional()
		.isInt({ min: 1 }).withMessage('El ID de estado debe ser un número entero positivo'),
	
	check('usuario_id')
		.optional()
		.isInt({ min: 1 }).withMessage('El ID de usuario debe ser un número entero positivo'),
	
	check('publicado')
		.optional()
		.isBoolean().withMessage('El campo publicado debe ser booleano')
];

module.exports = {
	createNewsValidation,
	updateNewsValidation
};

