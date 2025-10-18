const { check, body, validationResult } = require('express-validator');
const Category = require('../models/CategoryModel');

const allowedFilters = new Set(['id', 'nombre', 'descripcion', 'activo']);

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
		const categories = await Category.findAll({ where: filters });
		return res.status(200).json(categories);
	} catch (err) {
		return res.status(500).json({ error: 'Error al obtener categorías', details: err.message });
	}
};

exports.getById = async (req, res) => {
	try {
		const { id } = req.params;
		const category = await Category.findByPk(id);
		if (!category) return res.status(404).json({ error: 'Categoría no encontrada' });
		return res.status(200).json(category);
	} catch (err) {
		return res.status(500).json({ error: 'Error al obtener la categoría', details: err.message });
	}
};

exports.create = async (req, res) => {
	try {
		const created = await Category.create(req.body);
		return res.status(201).json(created);
	} catch (err) {
		return res.status(500).json({ error: 'Error al crear la categoría', details: err.message });
	}
};

exports.update = async (req, res) => {
	try {
		const { id } = req.params;
		const [affected] = await Category.update(req.body, { where: { id } });
		if (affected === 0) return res.status(404).json({ error: 'Categoría no encontrada' });
		const updated = await Category.findByPk(id);
		return res.status(200).json(updated);
	} catch (err) {
		return res.status(500).json({ error: 'Error al actualizar la categoría', details: err.message });
	}
};

exports.destroy = async (req, res) => {
	try {
		const { id } = req.params;
		const affected = await Category.destroy({ where: { id } });
		if (affected === 0) return res.status(404).json({ error: 'Categoría no encontrada' });
		return res.status(200).json({ message: 'Categoría eliminada' });
	} catch (err) {
		return res.status(500).json({ error: 'Error al eliminar la categoría', details: err.message });
	}
};


