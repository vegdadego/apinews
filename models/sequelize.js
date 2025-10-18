const { Sequelize, DataTypes } = require('sequelize');

function requireEnv(name) {
	const value = process.env[name];
	if (!value) {
		throw new Error(`Missing required environment variable: ${name}`);
	}
	return value;
}

const sequelize = new Sequelize(
	requireEnv('DB_NAME'),
	requireEnv('DB_USER'),
	process.env.DB_PASS || '',
	{
		host: requireEnv('DB_HOST'),
		dialect: 'mysql',
		logging: console.log
	}
);

module.exports = { sequelize, DataTypes };


