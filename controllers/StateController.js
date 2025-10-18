const { check, body, validationResult } = require('express-validator');
const State = require('../models/StateModel');

exports.get = async (req, res) => {
	try {
		const filters = req.query || {};
		const states = await State.findAll({ where: filters });
		return res.status(200).json(states);
	} catch (err) {
		return res.status(500).json({ error: 'Error al obtener estados', details: err.message });
	}
};

exports.getById = async (req, res) => {
	try {
		const { id } = req.params;
		const state = await State.findByPk(id);
		if (!state) return res.status(404).json({ error: 'Estado no encontrado' });
		return res.status(200).json(state);
	} catch (err) {
		return res.status(500).json({ error: 'Error al obtener el estado', details: err.message });
	}
};

exports.create = async (req, res) => {
	try {
		const created = await State.create(req.body);
		return res.status(201).json(created);
	} catch (err) {
		return res.status(500).json({ error: 'Error al crear el estado', details: err.message });
	}
};

exports.update = async (req, res) => {
	try {
		const { id } = req.params;
		const [affected] = await State.update(req.body, { where: { id } });
		if (affected === 0) return res.status(404).json({ error: 'Estado no encontrado' });
		const updated = await State.findByPk(id);
		return res.status(200).json(updated);
	} catch (err) {
		return res.status(500).json({ error: 'Error al actualizar el estado', details: err.message });
	}
};

exports.destroy = async (req, res) => {
	try {
		const { id } = req.params;
		const affected = await State.destroy({ where: { id } });
		if (affected === 0) return res.status(404).json({ error: 'Estado no encontrado' });
		return res.status(200).json({ message: 'Estado eliminado' });
	} catch (err) {
		return res.status(500).json({ error: 'Error al eliminar el estado', details: err.message });
	}
};


