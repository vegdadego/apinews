const { verifyToken } = require('../helpers/jwt');

/**
 * Middleware de Autenticación JWT
 * 
 * Verifica el token JWT del header Authorization y agrega
 * la información del usuario a req.user
 * 
 * @param {Object} req - Request de Express
 * @param {Object} res - Response de Express
 * @param {Function} next - Siguiente middleware
 * 
 * @example
 * router.get('/usuarios',
 *   authenticateToken,  // Agrega req.user
 *   controller.getAll
 * );
 * 
 * // req.user contendrá:
 * // {
 * //   id: 1,
 * //   email: 'usuario@example.com',
 * //   profileId: 2,
 * //   role: 'Editor',
 * //   nombre: 'Juan Pérez'
 * // }
 */
const authenticateToken = (req, res, next) => {
	try {
		// Obtener el header de autorización
		const authHeader = req.headers['authorization'];
		
		if (!authHeader) {
			return res.status(401).json({
				success: false,
				message: 'Token no proporcionado. Use el header Authorization: Bearer <token>'
			});
		}

		// Extraer el token del formato "Bearer TOKEN"
		const parts = authHeader.split(' ');
		
		if (parts.length !== 2 || parts[0] !== 'Bearer') {
			return res.status(401).json({
				success: false,
				message: 'Formato de token inválido. Use: Bearer <token>'
			});
		}

		const token = parts[1];

		// Verificar y decodificar el token
		const decoded = verifyToken(token);

		// Agregar información del usuario al request
		// El token contiene: id, email, profileId, role, nombre
		req.user = {
			id: decoded.id,
			email: decoded.email,
			profileId: decoded.profileId,
			perfil_id: decoded.profileId,  // Alias para compatibilidad
			role: decoded.role,             // Nombre del perfil (Admin, Editor, etc.)
			nombre: decoded.nombre,
			// Agregar perfil completo para el middleware authorize
			perfil: {
				id: decoded.profileId,
				nombre: decoded.role
			}
		};

		// Continuar con el siguiente middleware
		next();
	} catch (error) {
		// Manejar errores específicos del token
		if (error.message === 'Token expirado') {
			return res.status(401).json({
				success: false,
				message: 'Token expirado. Por favor inicie sesión nuevamente.',
				code: 'TOKEN_EXPIRED'
			});
		}

		if (error.message === 'Token inválido') {
			return res.status(401).json({
				success: false,
				message: 'Token inválido. Por favor inicie sesión nuevamente.',
				code: 'TOKEN_INVALID'
			});
		}

		// Error inesperado
		console.error('Error en authenticateToken:', error);
		return res.status(500).json({
			success: false,
			message: 'Error al autenticar',
			error: error.message
		});
	}
};

module.exports = authenticateToken;

