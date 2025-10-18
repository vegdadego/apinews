const { check, body } = require('express-validator');

const loginValidation = [
	check('email')
		.trim()
		.notEmpty().withMessage('El email es obligatorio')
		.isEmail().withMessage('Debe ser un email válido')
		.normalizeEmail(),
	
	check('password')
		.notEmpty().withMessage('La contraseña es obligatoria')
		.isLength({ min: 6 }).withMessage('La contraseña debe tener al menos 6 caracteres')
];

const registerValidation = [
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
		.normalizeEmail(),
	
	check('password')
		.notEmpty().withMessage('La contraseña es obligatoria')
		.isLength({ min: 6 }).withMessage('La contraseña debe tener al menos 6 caracteres')
		.matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/).withMessage('La contraseña debe contener al menos una mayúscula, una minúscula y un número')
];

module.exports = {
	loginValidation,
	registerValidation
};

