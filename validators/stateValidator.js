const { check, body } = require('express-validator');
const State = require('../models/StateModel');

const createStateValidation = [
	check('nombre')
		.trim()
		.escape()
		.notEmpty().withMessage('El nombre es obligatorio')
		.isLength({ min: 3, max: 50 }).withMessage('El nombre debe tener entre 3 y 50 caracteres')
		.custom(async (value) => {
			const state = await State.findOne({ where: { nombre: value } });
			if (state) throw new Error('Ya existe un estado con el mismo nombre');
			return true;
		}),
	
	check('abreviacion')
		.optional()
		.trim()
		.escape()
		.isLength({ min: 2, max: 10 }).withMessage('La abreviación debe tener entre 2 y 10 caracteres'),
	
	check('activo')
		.optional()
		.isBoolean().withMessage('El campo activo debe ser booleano')
];

const updateStateValidation = [
	check('nombre')
		.optional()
		.trim()
		.escape()
		.notEmpty().withMessage('El nombre no puede estar vacío')
		.isLength({ min: 3, max: 50 }).withMessage('El nombre debe tener entre 3 y 50 caracteres'),
	
	check('abreviacion')
		.optional()
		.trim()
		.escape()
		.isLength({ min: 2, max: 10 }).withMessage('La abreviación debe tener entre 2 y 10 caracteres'),
	
	check('activo')
		.optional()
		.isBoolean().withMessage('El campo activo debe ser booleano')
];

module.exports = {
	createStateValidation,
	updateStateValidation
};

