const { check, body, validationResult } = require('express-validator');
const Profile = require('../models/ProfileModel');

const allowedFilters = new Set(['id', 'nombre']);

function sanitizeFilters(query) {
	const where = {};
	for (const [key, value] of Object.entries(query || {})) {
		if (allowedFilters.has(key)) where[key] = value;
	}
	return where;
}

exports.get = async (req, res) => {
	try {
		const filters = sanitizeFilters(req.query);
		const profiles = await Profile.findAll({ where: filters });
		return res.status(200).json(profiles);
	} catch (err) {
		return res.status(500).json({ error: 'Error al obtener perfiles', details: err.message });
	}
};

exports.getById = async (req, res) => {
	try {
		const { id } = req.params;
		const profile = await Profile.findByPk(id);
		if (!profile) return res.status(404).json({ error: 'Perfil no encontrado' });
		return res.status(200).json(profile);
	} catch (err) {
		return res.status(500).json({ error: 'Error al obtener el perfil', details: err.message });
	}
};

exports.create = async (req, res) => {
	try {
		const created = await Profile.create(req.body);
		return res.status(201).json(created);
	} catch (err) {
		return res.status(500).json({ error: 'Error al crear el perfil', details: err.message });
	}
};

exports.update = async (req, res) => {
	try {
		const { id } = req.params;
		const [affected] = await Profile.update(req.body, { where: { id } });
		if (affected === 0) return res.status(404).json({ error: 'Perfil no encontrado' });
		const updated = await Profile.findByPk(id);
		return res.status(200).json(updated);
	} catch (err) {
		return res.status(500).json({ error: 'Error al actualizar el perfil', details: err.message });
	}
};

exports.destroy = async (req, res) => {
	try {
		const { id } = req.params;
		const affected = await Profile.destroy({ where: { id } });
		if (affected === 0) return res.status(404).json({ error: 'Perfil no encontrado' });
		return res.status(200).json({ message: 'Perfil eliminado' });
	} catch (err) {
		return res.status(500).json({ error: 'Error al eliminar el perfil', details: err.message });
	}
};


