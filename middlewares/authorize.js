const { User, Profile } = require('../models/associations');

/**
 * Middleware de Autorización por Perfiles
 * 
 * Verifica si el usuario autenticado tiene uno de los perfiles permitidos.
 * 
 * @param {Array<string>} roles - Array de nombres de perfiles permitidos
 *                                Ejemplos: ['Admin'], ['Admin', 'Editor']
 * @returns {Function} Middleware de Express
 * 
 * @example
 * // Solo admins
 * router.delete('/usuarios/:id', authenticateToken, authorize(['Admin']), controller.delete);
 * 
 * @example
 * // Admins y Editores
 * router.post('/noticias', authenticateToken, authorize(['Admin', 'Editor']), controller.create);
 * 
 * @example
 * // Todos los roles autenticados
 * router.get('/noticias', authenticateToken, authorize(), controller.getAll);
 */
const authorize = (roles = []) => {
	return async (req, res, next) => {
		try {
			// Verificar si el usuario está autenticado
			if (!req.user) {
				return res.status(401).json({
					success: false,
					message: 'No autenticado: debe iniciar sesión primero'
				});
			}

			// Si no se especifican roles, permitir a todos los usuarios autenticados
			if (!roles || roles.length === 0) {
				return next();
			}

			// Obtener el perfil del usuario desde la base de datos
			let userProfile = null;
			let userRole = null;

			// Opción 1: Si req.user ya tiene el perfil cargado
			if (req.user.perfil && req.user.perfil.nombre) {
				userRole = req.user.perfil.nombre;
			}
			// Opción 2: Si req.user tiene role directamente (para tokens JWT)
			else if (req.user.role) {
				userRole = req.user.role;
			}
			// Opción 3: Si req.user tiene profileId, consultar la BD
			else if (req.user.profileId || req.user.perfil_id) {
				const profileId = req.user.profileId || req.user.perfil_id;
				userProfile = await Profile.findByPk(profileId);
				
				if (userProfile) {
					userRole = userProfile.nombre;
				}
			}
			// Opción 4: Consultar el usuario completo con su perfil
			else if (req.user.id) {
				const user = await User.findByPk(req.user.id, {
					include: {
						model: Profile,
						as: 'perfil',
						attributes: ['id', 'nombre']
					}
				});

				if (user && user.perfil) {
					userRole = user.perfil.nombre;
					// Agregar el perfil al req.user para futuras referencias
					req.user.perfil = user.perfil;
				}
			}

		// Verificar si se pudo obtener el rol del usuario
		if (!userRole) {
			return res.status(403).json({
				success: false,
				message: 'Tu cuenta no tiene un perfil válido.'
			});
		}

		// Verificar si el rol del usuario está en la lista de roles permitidos
		const hasPermission = roles.includes(userRole);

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
		req.userRole = userRole; // Agregar el rol al request para uso posterior
		next();
		} catch (error) {
			console.error('Error en middleware authorize:', error);
			return res.status(500).json({
				success: false,
				message: 'Error al verificar permisos',
				error: error.message
			});
		}
	};
};

module.exports = authorize;

