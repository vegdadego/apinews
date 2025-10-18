const path = require('path');
const { generateToken } = require('../../helpers/jwt');
const { User, Profile } = require('../../models/associations');

/**
 * Login de usuario
 * Autentica al usuario y genera un token JWT con profileId y role
 */
exports.login = async (req, res) => {
	try {
		const { email, password } = req.body;

		// Buscar usuario con su perfil
		const user = await User.findOne({
			where: { correo: email },
			include: {
				model: Profile,
				as: 'perfil',
				attributes: ['id', 'nombre', 'descripcion']
			}
		});

		if (!user) {
			return res.status(401).json({ 
				success: false,
				error: 'Credenciales inválidas' 
			});
		}

		// ⚠️ IMPORTANTE: En producción usar bcrypt.compare()
		// Verificar contraseña (por ahora sin hash)
		// if (!(await bcrypt.compare(password, user.password))) {
		//   return res.status(401).json({ error: 'Credenciales inválidas' });
		// }
		
		// Validación temporal (cambiar por bcrypt en producción)
		if (user.password !== password) {
			return res.status(401).json({ 
				success: false,
				error: 'Credenciales inválidas' 
			});
		}

		// Verificar que el usuario esté activo
		if (!user.activo) {
			return res.status(403).json({ 
				success: false,
				error: 'Usuario inactivo. Contacte al administrador.' 
			});
		}

		// Generar token JWT con profileId y role
		const token = generateToken({
			id: user.id,
			email: user.correo,
			profileId: user.perfil_id,     // ⚠️ Incluye profileId
			role: user.perfil.nombre,      // ⚠️ Incluye role (Admin, Editor, etc.)
			nombre: user.nombre
		}, '24h');

		res.json({ 
			success: true,
			message: 'Inicio de sesión exitoso',
			token,
			user: {
				id: user.id,
				nombre: user.nombre,
				email: user.correo,
				perfil: {
					id: user.perfil.id,
					nombre: user.perfil.nombre,
					descripcion: user.perfil.descripcion
				}
			}
		});
	} catch (error) {
		console.error('Error en login:', error);
		res.status(500).json({ 
			success: false,
			error: 'Error al iniciar sesión',
			details: error.message 
		});
	}
};

/**
 * Registro de usuario
 * Crea un nuevo usuario y genera un token JWT
 * Si no se especifica perfil, asigna automáticamente "Viewer"
 */
exports.register = async (req, res) => {
	try {
		const { nombre, apellidos, nick, email, password, perfil_id } = req.body;

		// Verificar si el email ya existe
		const existingUser = await User.findOne({ where: { correo: email } });
		if (existingUser) {
			return res.status(409).json({ 
				success: false,
				error: 'El email ya está registrado' 
			});
		}

		// Determinar qué perfil asignar
		let profileToAssign;

		if (perfil_id) {
			// Si se proporciona perfil_id, verificar que existe
			profileToAssign = await Profile.findByPk(perfil_id);
			if (!profileToAssign) {
				return res.status(400).json({ 
					success: false,
					error: 'El perfil especificado no existe' 
				});
			}
		} else {
			// Si NO se proporciona perfil_id, asignar "Viewer" por defecto
			profileToAssign = await Profile.findOne({ 
				where: { nombre: 'Viewer' } 
			});

			// Si no existe el perfil "Viewer", buscar cualquiera como fallback
			if (!profileToAssign) {
				// Buscar el primer perfil activo disponible
				profileToAssign = await Profile.findOne({ 
					where: { activo: true },
					order: [['id', 'ASC']]
				});

				if (!profileToAssign) {
					return res.status(500).json({ 
						success: false,
						error: 'No hay perfiles disponibles en el sistema. Contacte al administrador.' 
					});
				}

				console.warn('⚠️ Perfil "Viewer" no encontrado. Usando perfil:', profileToAssign.nombre);
			}
		}

		// ⚠️ IMPORTANTE: En producción usar bcrypt.hash()
		// const hashedPassword = await bcrypt.hash(password, 10);

		// Crear nuevo usuario con el perfil asignado
		const newUser = await User.create({
			nombre,
			apellidos: apellidos || '',
			nick: nick || email.split('@')[0],
			correo: email,
			password, // En producción: hashedPassword
			perfil_id: profileToAssign.id,
			activo: true
		});

		// Buscar el usuario con su perfil para el token
		const userWithProfile = await User.findByPk(newUser.id, {
			include: {
				model: Profile,
				as: 'perfil',
				attributes: ['id', 'nombre', 'descripcion']
			}
		});

		// Generar token JWT con profileId y role
		const token = generateToken({
			id: userWithProfile.id,
			email: userWithProfile.correo,
			profileId: userWithProfile.perfil_id,
			role: userWithProfile.perfil.nombre,
			nombre: userWithProfile.nombre
		}, '24h');

		res.status(201).json({ 
			success: true,
			message: 'Registro exitoso',
			token,
			user: {
				id: userWithProfile.id,
				nombre: userWithProfile.nombre,
				email: userWithProfile.correo,
				perfil: {
					id: userWithProfile.perfil.id,
					nombre: userWithProfile.perfil.nombre,
					descripcion: userWithProfile.perfil.descripcion
				}
			}
		});
	} catch (error) {
		console.error('Error en registro:', error);
		res.status(500).json({ 
			success: false,
			error: 'Error al registrar usuario',
			details: error.message 
		});
	}
};

/**
 * Verificar rol actual del usuario autenticado
 * Útil para probar JWT y roles
 * GET /auth/check-role
 * Requiere: authenticateToken
 */
exports.checkRole = (req, res) => {
	try {
		// req.user fue agregado por authenticateToken
		if (!req.user) {
			return res.status(401).json({
				success: false,
				message: 'No autenticado. Debe proporcionar un token válido.'
			});
		}

		res.json({
			success: true,
			user: {
				id: req.user.id,
				email: req.user.email,
				nombre: req.user.nombre,
				profileId: req.user.profileId,
				role: req.user.role,
				perfil: req.user.perfil
			},
			message: `Tu rol actual es: ${req.user.role}`,
			tokenInfo: {
				profileId: req.user.profileId,
				roleName: req.user.role,
				hasAdminAccess: req.user.role === 'Admin',
				hasEditorAccess: ['Admin', 'Editor'].includes(req.user.role),
				hasModeratorAccess: ['Admin', 'Editor', 'Moderador'].includes(req.user.role)
			}
		});
	} catch (error) {
		console.error('Error en checkRole:', error);
		res.status(500).json({
			success: false,
			error: 'Error al verificar el rol',
			details: error.message
		});
	}
};


