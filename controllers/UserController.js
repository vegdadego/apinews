const { check, body, validationResult } = require('express-validator');
const User = require('../models/UserModel');

const allowedFilters = new Set(['id', 'perfil_id', 'nombre', 'apellidos', 'nick', 'correo', 'activo']);

function sanitizeFilters(query) {
	const where = {};
	for (const [key, value] of Object.entries(query || {})) {
		if (key === 'email') {
			where['correo'] = value; // alias email -> correo
			continue;
		}
		if (allowedFilters.has(key)) {
			where[key] = value;
		}
	}
	return where;
}

exports.get = async (req, res) => {
	try {
		const filters = sanitizeFilters(req.query);
		const users = await User.findAll({ where: filters, attributes: ['id','perfil_id','nombre','apellidos','nick','correo','activo','createdAt','updatedAt'] });
		return res.status(200).json(users);
	} catch (err) {
		return res.status(500).json({ error: 'Error al obtener usuarios', details: err.message });
	}
};

exports.getById = async (req, res) => {
	try {
		const { id } = req.params;
		const user = await User.findByPk(id, { attributes: ['id','perfil_id','nombre','apellidos','nick','correo','activo','createdAt','updatedAt'] });
		if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });
		return res.status(200).json(user);
	} catch (err) {
		return res.status(500).json({ error: 'Error al obtener el usuario', details: err.message });
	}
};

exports.create = async (req, res) => {
	try {
		const created = await User.create(req.body);
		return res.status(201).json(created);
	} catch (err) {
		return res.status(500).json({ error: 'Error al crear el usuario', details: err.message });
	}
};

exports.update = async (req, res) => {
	try {
		const { id } = req.params;
		const [affected] = await User.update(req.body, { where: { id } });
		if (affected === 0) return res.status(404).json({ error: 'Usuario no encontrado' });
		const updated = await User.findByPk(id);
		return res.status(200).json(updated);
	} catch (err) {
		return res.status(500).json({ error: 'Error al actualizar el usuario', details: err.message });
	}
};

exports.destroy = async (req, res) => {
	try {
		const { id } = req.params;
		const affected = await User.destroy({ where: { id } });
		if (affected === 0) return res.status(404).json({ error: 'Usuario no encontrado' });
		return res.status(200).json({ message: 'Usuario eliminado' });
	} catch (err) {
		return res.status(500).json({ error: 'Error al eliminar el usuario', details: err.message });
	}
};


