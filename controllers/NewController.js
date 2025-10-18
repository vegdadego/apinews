const { check, body, validationResult } = require('express-validator');
const New = require('../models/NewModel');
const Category = require('../models/CategoryModel');
const State = require('../models/StateModel');
const User = require('../models/UserModel');
const Profile = require('../models/ProfileModel');

const relationsUser = [
	{ model: Profile, attributes: ['id', 'nombre'], as: 'perfil' }
];

const relations = [
	{ model: Category, attributes: ['id', 'nombre', 'descripcion'], as: 'categoria' },
	{ model: State, attributes: ['id', 'nombre', 'abreviacion'], as: 'estado' },
	{ model: User, attributes: ['id', 'perfil_id', 'nick', 'nombre'], as: 'usuario', include: relationsUser }
];

exports.get = async (req, res) => {
	try {
		const filters = req.query || {};
    const news = await New.findAll({ where: filters, include: relations });
		return res.status(200).json(news);
	} catch (err) {
		return res.status(500).json({ error: 'Error al obtener noticias', details: err.message });
	}
};

exports.getById = async (req, res) => {
	try {
		const { id } = req.params;
    const item = await New.findByPk(id, { include: relations });
		if (!item) return res.status(404).json({ error: 'Noticia no encontrada' });
		return res.status(200).json(item);
	} catch (err) {
		return res.status(500).json({ error: 'Error al obtener la noticia', details: err.message });
	}
};

exports.create = async (req, res) => {
	try {
		const created = await New.create(req.body);
		return res.status(201).json(created);
	} catch (err) {
		return res.status(500).json({ error: 'Error al crear la noticia', details: err.message });
	}
};

exports.update = async (req, res) => {
	try {
		const { id } = req.params;
		const [affected] = await New.update(req.body, { where: { id } });
		if (affected === 0) return res.status(404).json({ error: 'Noticia no encontrada' });
		const updated = await New.findByPk(id);
		return res.status(200).json(updated);
	} catch (err) {
		return res.status(500).json({ error: 'Error al actualizar la noticia', details: err.message });
	}
};

exports.destroy = async (req, res) => {
	try {
		const { id } = req.params;
		const affected = await New.destroy({ where: { id } });
		if (affected === 0) return res.status(404).json({ error: 'Noticia no encontrada' });
		return res.status(200).json({ message: 'Noticia eliminada' });
	} catch (err) {
		return res.status(500).json({ error: 'Error al eliminar la noticia', details: err.message });
	}
};


