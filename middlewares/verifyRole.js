const { verifyToken } = require('../helpers/jwt');

const verifyRole = (roles = []) => {
	return async (req, res, next) => {
		try {
			// ============================================
			// PASO 1: AUTENTICACIÓN (verifyAuth)
			// ============================================
			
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
			let decoded;
			try {
				decoded = verifyToken(token);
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
				throw error;
			}

			// Agregar información del usuario al request
			req.user = {
				id: decoded.id,
				email: decoded.email,
				profileId: decoded.profileId,
				perfil_id: decoded.profileId,
				role: decoded.role,
				nombre: decoded.nombre,
				perfil: {
					id: decoded.profileId,
					nombre: decoded.role
				}
			};

			// ============================================
			// PASO 2: AUTORIZACIÓN (authorize)
			// ============================================
			
			// Si no se especifican roles, permitir a todos los usuarios autenticados
			if (!roles || roles.length === 0) {
				req.userRole = decoded.role;
				return next();
			}

		// Obtener el rol del usuario
		const userRole = decoded.role;

		if (!userRole) {
			return res.status(403).json({
				success: false,
				message: 'Tu cuenta no tiene un perfil válido.'
			});
		}

		// Normalizar roles a minúsculas para comparación case-insensitive
		const normalizedRoles = roles.map(r => r.toLowerCase());
		const normalizedUserRole = userRole.toLowerCase();

		// Verificar si el rol del usuario está en la lista de roles permitidos
		const hasPermission = normalizedRoles.includes(normalizedUserRole);

		if (!hasPermission) {
			return res.status(403).json({
				success: false,
				message: 'No tienes permisos suficientes para realizar esta acción.',
				details: {
					required: roles.length === 1 ? roles[0] : roles,
					current: userRole
				}
			});
		}

		// El usuario tiene permisos, continuar
		req.userRole = userRole;
		next();

		} catch (error) {
			console.error('Error en verifyRole:', error);
			return res.status(500).json({
				success: false,
				message: 'Error al verificar autenticación y permisos',
				error: error.message
			});
		}
	};
};

module.exports = verifyRole;

