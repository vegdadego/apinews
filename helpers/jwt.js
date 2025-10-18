const jwt = require('jsonwebtoken');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

/**
 * Genera un token JWT con la información del usuario
 * 
 * @param {Object} payload - Datos a incluir en el token
 * @param {number} payload.id - ID del usuario
 * @param {string} payload.email - Email del usuario
 * @param {number} payload.profileId - ID del perfil del usuario
 * @param {string} payload.role - Nombre del rol/perfil (Admin, Editor, etc.)
 * @param {string} expiresIn - Tiempo de expiración (default: '24h')
 * @returns {string} Token JWT firmado
 * 
 * @example
 * const token = generateToken({
 *   id: 1,
 *   email: 'usuario@example.com',
 *   profileId: 2,
 *   role: 'Editor'
 * });
 */
const generateToken = (payload, expiresIn = '24h') => {
	if (!process.env.JWT_SECRET) {
		throw new Error('JWT_SECRET no está definido en las variables de entorno');
	}

	// Validar que el payload tenga los campos mínimos requeridos
	if (!payload.id || !payload.email) {
		throw new Error('El payload debe incluir al menos id y email');
	}

	// Crear el token con los datos del usuario
	const token = jwt.sign(
		{
			id: payload.id,
			email: payload.email,
			profileId: payload.profileId || payload.perfil_id,
			role: payload.role,
			// Datos adicionales opcionales
			nombre: payload.nombre,
			...payload.additionalData
		},
		process.env.JWT_SECRET,
		{ expiresIn }
	);

	return token;
};

/**
 * Verifica y decodifica un token JWT
 * 
 * @param {string} token - Token JWT a verificar
 * @returns {Object} Datos decodificados del token
 * @throws {Error} Si el token es inválido o expiró
 * 
 * @example
 * try {
 *   const decoded = verifyToken(token);
 *   console.log(decoded.id, decoded.role);
 * } catch (error) {
 *   console.error('Token inválido:', error.message);
 * }
 */
const verifyToken = (token) => {
	if (!process.env.JWT_SECRET) {
		throw new Error('JWT_SECRET no está definido en las variables de entorno');
	}

	try {
		const decoded = jwt.verify(token, process.env.JWT_SECRET);
		return decoded;
	} catch (error) {
		if (error.name === 'TokenExpiredError') {
			throw new Error('Token expirado');
		}
		if (error.name === 'JsonWebTokenError') {
			throw new Error('Token inválido');
		}
		throw error;
	}
};

/**
 * Decodifica un token sin verificar la firma (útil para debugging)
 * ⚠️ NO usar para autenticación, solo para inspección
 * 
 * @param {string} token - Token JWT a decodificar
 * @returns {Object} Datos decodificados del token
 */
const decodeToken = (token) => {
	return jwt.decode(token);
};

module.exports = {
	generateToken,
	verifyToken,
	decodeToken
};

