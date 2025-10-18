const { sequelize, DataTypes } = require('./sequelize');

const StateModel = sequelize.define('State', {
	id: {
		type: DataTypes.BIGINT.UNSIGNED,
		primaryKey: true,
		autoIncrement: true
	},
	nombre: {
		type: DataTypes.STRING(50),
		allowNull: false
	},
	abreviacion: {
		type: DataTypes.STRING(5),
		allowNull: false
	},
	activo: {
		type: DataTypes.BOOLEAN,
		allowNull: false,
		defaultValue: true
	}
}, {
	tableName: 'states',
	timestamps: true
});

module.exports = StateModel;


