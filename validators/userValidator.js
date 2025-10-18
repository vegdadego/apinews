const { check, body } = require('express-validator');
const User = require('../models/UserModel');

const registerUserValidation = [
	check('nombre')
		.trim()
		.escape()
		.notEmpty().withMessage('El nombre es obligatorio')
		.isLength({ min: 2 }).withMessage('El nombre debe tener al menos 2 caracteres')
		.isLength({ max: 100 }).withMessage('El nombre no puede exceder 100 caracteres'),
	
	check('email')
		.trim()
		.notEmpty().withMessage('El email es obligatorio')
		.isEmail().withMessage('Debe ser un email válido')
		.normalizeEmail()
		.custom(async (value) => {
			const exists = await User.findOne({ where: { correo: value } });
			if (exists) throw new Error('El email ya está registrado');
			return true;
		}),
	
	check('correo')
		.optional()
		.trim()
		.isEmail().withMessage('Debe ser un correo válido')
		.normalizeEmail()
		.custom(async (value) => {
			const exists = await User.findOne({ where: { correo: value } });
			if (exists) throw new Error('El email ya está registrado');
			return true;
		}),
	
	check('password')
		.notEmpty().withMessage('La contraseña es obligatoria')
		.isLength({ min: 6 }).withMessage('La contraseña debe tener mínimo 6 caracteres')
		.matches(/[A-Z]/).withMessage('Debe contener al menos una letra mayúscula')
		.matches(/[0-9]/).withMessage('Debe contener al menos un número')
];

const createUserValidation = [
	check('nombre')
		.trim()
		.escape()
		.notEmpty().withMessage('El nombre es obligatorio')
		.isLength({ min: 2 }).withMessage('El nombre debe tener al menos 2 caracteres')
		.isLength({ max: 100 }).withMessage('El nombre no puede exceder 100 caracteres'),
	
	check('apellidos')
		.optional()
		.trim()
		.escape()
		.isLength({ max: 100 }).withMessage('Los apellidos no pueden exceder 100 caracteres'),
	
	check('nick')
		.optional()
		.trim()
		.escape()
		.isLength({ min: 3, max: 50 }).withMessage('El nick debe tener entre 3 y 50 caracteres'),
	
	check('email')
		.trim()
		.notEmpty().withMessage('El email es obligatorio')
		.isEmail().withMessage('Debe ser un email válido')
		.normalizeEmail(),
	
	check('correo')
		.optional()
		.trim()
		.isEmail().withMessage('Debe ser un correo válido')
		.normalizeEmail(),
	
	check('password')
		.optional()
		.isLength({ min: 6 }).withMessage('La contraseña debe tener al menos 6 caracteres'),
	
	check('perfil_id')
		.optional()
		.isInt({ min: 1 }).withMessage('El ID de perfil debe ser un número entero positivo'),
	
	check('activo')
		.optional()
		.isBoolean().withMessage('El campo activo debe ser booleano')
];

const updateUserValidation = [
	check('nombre')
		.optional()
		.trim()
		.escape()
		.notEmpty().withMessage('El nombre no puede estar vacío')
		.isLength({ min: 2 }).withMessage('El nombre debe tener al menos 2 caracteres')
		.isLength({ max: 100 }).withMessage('El nombre no puede exceder 100 caracteres'),
	
	check('apellidos')
		.optional()
		.trim()
		.escape()
		.isLength({ max: 100 }).withMessage('Los apellidos no pueden exceder 100 caracteres'),
	
	check('nick')
		.optional()
		.trim()
		.escape()
		.isLength({ min: 3, max: 50 }).withMessage('El nick debe tener entre 3 y 50 caracteres'),
	
	check('email')
		.optional()
		.trim()
		.isEmail().withMessage('Debe ser un email válido')
		.normalizeEmail(),
	
	check('correo')
		.optional()
		.trim()
		.isEmail().withMessage('Debe ser un correo válido')
		.normalizeEmail(),
	
	check('password')
		.optional()
		.isLength({ min: 6 }).withMessage('La contraseña debe tener al menos 6 caracteres'),
	
	check('perfil_id')
		.optional()
		.isInt({ min: 1 }).withMessage('El ID de perfil debe ser un número entero positivo'),
	
	check('activo')
		.optional()
		.isBoolean().withMessage('El campo activo debe ser booleano')
];

module.exports = {
	registerUserValidation,
	createUserValidation,
	updateUserValidation
};

