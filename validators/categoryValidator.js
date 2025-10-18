const { check, body } = require('express-validator');
const Category = require('../models/CategoryModel');

const createCategoryValidation = [
	check('nombre')
		.trim()
		.escape()
		.notEmpty().withMessage('El nombre es obligatorio')
		.isLength({ min: 3 }).withMessage('El nombre debe tener al menos 3 caracteres')
		.isLength({ max: 100 }).withMessage('El nombre no puede exceder 100 caracteres')
		.custom(async (value) => {
			const exists = await Category.findOne({ where: { nombre: value } });
			if (exists) throw new Error('Ya existe una categoría con ese nombre');
			return true;
		}),
	
	check('descripcion')
		.optional()
		.trim()
		.escape()
		.isLength({ max: 500 }).withMessage('La descripción no puede exceder 500 caracteres'),
	
	check('activo')
		.optional()
		.isBoolean().withMessage('El campo activo debe ser booleano')
];

const updateCategoryValidation = [
	check('nombre')
		.optional()
		.trim()
		.escape()
		.notEmpty().withMessage('El nombre no puede estar vacío')
		.isLength({ min: 3 }).withMessage('El nombre debe tener al menos 3 caracteres')
		.isLength({ max: 100 }).withMessage('El nombre no puede exceder 100 caracteres'),
	
	check('descripcion')
		.optional()
		.trim()
		.escape()
		.isLength({ max: 500 }).withMessage('La descripción no puede exceder 500 caracteres'),
	
	check('activo')
		.optional()
		.isBoolean().withMessage('El campo activo debe ser booleano')
];

module.exports = {
	createCategoryValidation,
	updateCategoryValidation
};

