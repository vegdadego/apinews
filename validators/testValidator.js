const { check } = require('express-validator');

const testValidation = [
	// Validación de email
	check('email')
		.trim()
		.notEmpty().withMessage('El email es obligatorio')
		.isEmail().withMessage('El email debe tener un formato válido')
		.normalizeEmail(),
	
	// Validación de edad
	check('edad')
		.notEmpty().withMessage('La edad es obligatoria')
		.isInt({ min: 18, max: 120 }).withMessage('La edad debe ser un número entero entre 18 y 120'),
	
	// Validación de URL
	check('sitioWeb')
		.optional()
		.trim()
		.isURL().withMessage('El sitio web debe ser una URL válida')
		.matches(/^https?:\/\//).withMessage('La URL debe comenzar con http:// o https://'),
	
	// Validación de booleano
	check('aceptaTerminos')
		.notEmpty().withMessage('Debe indicar si acepta los términos')
		.isBoolean().withMessage('El campo aceptaTerminos debe ser un valor booleano (true o false)')
		.custom((value) => {
			if (value !== true) {
				throw new Error('Debe aceptar los términos y condiciones');
			}
			return true;
		}),
	
	// Validación de nombre con sanitización
	check('nombre')
		.trim()
		.escape()
		.notEmpty().withMessage('El nombre es obligatorio')
		.isLength({ min: 3, max: 50 }).withMessage('El nombre debe tener entre 3 y 50 caracteres')
		.matches(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/).withMessage('El nombre solo puede contener letras y espacios'),
	
	// Validación de teléfono
	check('telefono')
		.optional()
		.trim()
		.matches(/^[0-9]{10}$/).withMessage('El teléfono debe contener exactamente 10 dígitos'),
	
	// Validación de fecha
	check('fechaNacimiento')
		.optional()
		.isISO8601().withMessage('La fecha debe estar en formato ISO 8601 (YYYY-MM-DD)')
		.custom((value) => {
			const fecha = new Date(value);
			const ahora = new Date();
			const edad = ahora.getFullYear() - fecha.getFullYear();
			if (edad < 18) {
				throw new Error('Debes ser mayor de 18 años');
			}
			return true;
		})
];

module.exports = {
	testValidation
};

