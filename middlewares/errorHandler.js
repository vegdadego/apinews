/**
 * Middleware Global de Manejo de Errores
 * 
 * Captura todos los errores no controlados en la aplicación
 * y devuelve una respuesta estándar al cliente.
 * 
 * Debe ser el ÚLTIMO middleware registrado en app.js/index.js:
 * app.use(errorHandler);
 * 
 * @param {Error} err - Objeto de error
 * @param {Object} req - Request de Express
 * @param {Object} res - Response de Express
 * @param {Function} next - Siguiente middleware
 */
const errorHandler = (err, req, res, next) => {
	// Log del error en consola del servidor
	console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
	console.error('❌ ERROR NO CONTROLADO:');
	console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
	console.error('Ruta:', req.method, req.originalUrl);
	console.error('Error:', err.message);
	console.error('Stack:', err.stack);
	console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

	// Determinar código de estado HTTP
	const statusCode = err.status || err.statusCode || 500;

	// Mensaje de error
	const message = err.message || 'Error interno del servidor';

	// Construir respuesta
	const errorResponse = {
		success: false,
		message: message
	};

	// En desarrollo, incluir información adicional
	if (process.env.NODE_ENV === 'development') {
		errorResponse.error = err.message;
		errorResponse.stack = err.stack;
		errorResponse.path = req.originalUrl;
		errorResponse.method = req.method;
	}

	// Manejar errores específicos de Sequelize
	if (err.name === 'SequelizeValidationError') {
		errorResponse.message = 'Error de validación en la base de datos';
		errorResponse.errors = err.errors.map(e => ({
			field: e.path,
			message: e.message
		}));
		return res.status(400).json(errorResponse);
	}

	if (err.name === 'SequelizeUniqueConstraintError') {
		errorResponse.message = 'Ya existe un registro con esos datos';
		errorResponse.errors = err.errors.map(e => ({
			field: e.path,
			message: `El campo ${e.path} ya está en uso`
		}));
		return res.status(409).json(errorResponse);
	}

	if (err.name === 'SequelizeForeignKeyConstraintError') {
		errorResponse.message = 'Error de integridad referencial';
		return res.status(409).json(errorResponse);
	}

	// Manejar errores de JWT
	if (err.name === 'JsonWebTokenError') {
		errorResponse.message = 'Token inválido';
		return res.status(401).json(errorResponse);
	}

	if (err.name === 'TokenExpiredError') {
		errorResponse.message = 'Token expirado. Por favor inicie sesión nuevamente.';
		return res.status(401).json(errorResponse);
	}

	// Respuesta genérica para otros errores
	res.status(statusCode).json(errorResponse);
};

module.exports = errorHandler;

