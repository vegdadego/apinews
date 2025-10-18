const { sequelize, DataTypes } = require('./sequelize');

const CategoryModel = sequelize.define('Category', {
	id: {
		type: DataTypes.BIGINT.UNSIGNED,
		primaryKey: true,
		autoIncrement: true
	},
	nombre: {
		type: DataTypes.STRING(50),
		allowNull: false
	},
	descripcion: {
		type: DataTypes.STRING(255),
		allowNull: false
	},
	activo: {
		type: DataTypes.BOOLEAN,
		allowNull: false,
		defaultValue: true
	}
}, {
	tableName: 'categories',
	timestamps: true
});

module.exports = CategoryModel;


