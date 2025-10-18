const { sequelize, DataTypes } = require('./sequelize');

/**
 * UserModel - Modelo de Usuario
 * 
 * Cada usuario pertenece a un perfil (Profile) que define sus permisos.
 * Los perfiles pueden ser: Admin, Editor, Viewer, etc.
 * 
 * Relación: User.belongsTo(Profile, { foreignKey: 'perfil_id' })
 * Definida en: models/associations.js
 */
const UserModel = sequelize.define('User', {
	id: {
		type: DataTypes.BIGINT.UNSIGNED,
		primaryKey: true,
		autoIncrement: true
	},
	// Clave foránea a Profile
	// Cada usuario pertenece a un perfil que define permisos (Admin, Editor, Viewer, etc.)
	perfil_id: {
		type: DataTypes.BIGINT.UNSIGNED,
		allowNull: false,
		references: {
			model: 'profiles',
			key: 'id'
		},
		comment: 'Foreign key to profiles table - defines user permissions'
	},
	nombre: {
		type: DataTypes.STRING(100),
		allowNull: false
	},
	apellidos: {
		type: DataTypes.STRING(100),
		allowNull: false
	},
	nick: {
		type: DataTypes.STRING(20),
		allowNull: false,
		unique: true
	},
	correo: {
		type: DataTypes.STRING(255),
		allowNull: false,
		unique: true,
		validate: {
			isEmail: true
		}
	},
	activo: {
		type: DataTypes.BOOLEAN,
		allowNull: false,
		defaultValue: true
	}
}, {
	tableName: 'users',
	timestamps: true,
	indexes: [
		{
			unique: true,
			fields: ['correo']
		},
		{
			unique: true,
			fields: ['nick']
		},
		{
			fields: ['perfil_id']
		}
	]
});

module.exports = UserModel;


