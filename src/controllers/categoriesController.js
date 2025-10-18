const path = require('path');
const fs = require('fs');
const { check, body, validationResult } = require('express-validator');

const dataPath = path.join(__dirname, '..', 'data', 'categories.json');

exports.getAll = (req, res) => {
	const raw = fs.readFileSync(dataPath, 'utf-8');
	const data = JSON.parse(raw);
	res.json(data);
};

exports.getById = (req, res) => {
	const raw = fs.readFileSync(dataPath, 'utf-8');
	const data = JSON.parse(raw);
	const item = data.find((c) => String(c.id) === String(req.params.id));
	if (!item) return res.status(404).json({ error: 'No encontrado' });
	res.json(item);
};


exports.createOne = (req, res) => {
	const raw = fs.readFileSync(dataPath, 'utf-8');
	const data = JSON.parse(raw);
	const nuevaCategoria = req.body;
	if (!nuevaCategoria || !nuevaCategoria.nombre) {
		return res.status(400).json({ error: 'Falta el campo requerido (nombre)' });
	}
	nuevaCategoria.id = data.length > 0 ? data[data.length - 1].id + 1 : 1;
	data.push(nuevaCategoria);
	fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));
	res.status(201).json({ message: 'Categoría creada correctamente', categoria: nuevaCategoria });
};

exports.updateOne = (req, res) => {
	const raw = fs.readFileSync(dataPath, 'utf-8');
	const data = JSON.parse(raw);
	const categoriaId = req.params.id;
	const categoriaActualizada = req.body;
	const index = data.findIndex((c) => String(c.id) === String(categoriaId));
	if (index === -1) {
		return res.status(404).json({ error: 'Categoría no encontrada' });
	}
	data[index] = { ...data[index], ...categoriaActualizada };
	fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));
	res.json({ message: 'Categoría actualizada correctamente', categoria: data[index] });
};

exports.deleteOne = (req, res) => {
	res.json({ message: 'Categoría eliminada correctamente' });
};


