const { sequelize, DataTypes } = require('./sequelize');

/**
 * ProfileModel - Modelo de Perfil
 * 
 * Define los roles/permisos de los usuarios.
 * Ejemplos de perfiles:
 *   - Admin: Acceso completo a todas las funcionalidades
 *   - Editor: Puede crear y editar noticias
 *   - Viewer: Solo puede ver contenido
 *   - Moderador: Puede aprobar/rechazar contenido
 * 
 * Relación: Profile.hasMany(User, { foreignKey: 'perfil_id' })
 * Definida en: models/associations.js
 */
const ProfileModel = sequelize.define('Profile', {
	id: {
		type: DataTypes.BIGINT.UNSIGNED,
		primaryKey: true,
		autoIncrement: true
	},
	nombre: {
		type: DataTypes.STRING(50),
		allowNull: false,
		unique: true,
		comment: 'Nombre del perfil (Admin, Editor, Viewer, etc.)'
	},
	descripcion: {
		type: DataTypes.STRING(255),
		allowNull: true,
		comment: 'Descripción de los permisos del perfil'
	},
	activo: {
		type: DataTypes.BOOLEAN,
		allowNull: false,
		defaultValue: true,
		comment: 'Indica si el perfil está activo'
	}
}, {
	tableName: 'profiles',
	timestamps: true,
	indexes: [
		{
			unique: true,
			fields: ['nombre']
		}
	]
});

module.exports = ProfileModel;


