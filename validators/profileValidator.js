const { check, body } = require('express-validator');
const Profile = require('../models/ProfileModel');

const createProfileValidation = [
	// Validación de "name" (inglés)
	check('name')
		.optional()
		.trim()
		.escape()
		.notEmpty().withMessage('El nombre del perfil es obligatorio')
		.isLength({ min: 3 }).withMessage('El nombre debe tener al menos 3 caracteres')
		.custom(async (value) => {
			const exists = await Profile.findOne({ where: { nombre: value } });
			if (exists) throw new Error('Ya existe un perfil con ese nombre');
			return true;
		}),
	
	// Validación de "nombre" (español)
	check('nombre')
		.optional()
		.trim()
		.escape()
		.notEmpty().withMessage('El nombre del perfil es obligatorio')
		.isLength({ min: 3 }).withMessage('El nombre debe tener al menos 3 caracteres')
		.custom(async (value) => {
			const exists = await Profile.findOne({ where: { nombre: value } });
			if (exists) throw new Error('Ya existe un perfil con ese nombre');
			return true;
		}),
	
	// Validación de "description" (inglés)
	check('description')
		.optional()
		.trim()
		.notEmpty().withMessage('La descripción es obligatoria'),
	
	// Validación de "descripcion" (español)
	check('descripcion')
		.optional()
		.trim()
		.notEmpty().withMessage('La descripción es obligatoria')
];

const updateProfileValidation = [
	// Validación de "name" (inglés)
	check('name')
		.optional()
		.trim()
		.escape()
		.notEmpty().withMessage('El nombre del perfil es obligatorio')
		.isLength({ min: 3 }).withMessage('El nombre debe tener al menos 3 caracteres')
		.custom(async (value, { req }) => {
			// Solo verificar duplicados si se está cambiando el nombre
			const exists = await Profile.findOne({ where: { nombre: value } });
			if (exists && exists.id !== parseInt(req.params.id)) {
				throw new Error('Ya existe un perfil con ese nombre');
			}
			return true;
		}),
	
	// Validación de "nombre" (español)
	check('nombre')
		.optional()
		.trim()
		.escape()
		.notEmpty().withMessage('El nombre del perfil es obligatorio')
		.isLength({ min: 3 }).withMessage('El nombre debe tener al menos 3 caracteres')
		.custom(async (value, { req }) => {
			const exists = await Profile.findOne({ where: { nombre: value } });
			if (exists && exists.id !== parseInt(req.params.id)) {
				throw new Error('Ya existe un perfil con ese nombre');
			}
			return true;
		}),
	
	// Validación de "description" (inglés)
	check('description')
		.optional()
		.trim()
		.notEmpty().withMessage('La descripción es obligatoria'),
	
	// Validación de "descripcion" (español)
	check('descripcion')
		.optional()
		.trim()
		.notEmpty().withMessage('La descripción es obligatoria')
];

module.exports = {
	createProfileValidation,
	updateProfileValidation
};

