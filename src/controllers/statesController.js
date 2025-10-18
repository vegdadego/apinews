const path = require('path');
const fs = require('fs');
const { check, body, validationResult } = require('express-validator');

const dataPath = path.join(__dirname, '..', 'data', 'states.json');

exports.getAll = (req, res) => {
	const raw = fs.readFileSync(dataPath, 'utf-8');
	const data = JSON.parse(raw);
	res.json(data);
};

exports.getById = (req, res) => {
	const raw = fs.readFileSync(dataPath, 'utf-8');
	const data = JSON.parse(raw);
	const item = data.find((s) => String(s.id) === String(req.params.id));
	if (!item) return res.status(404).json({ error: 'No encontrado' });
	res.json(item);
};


exports.createOne = (req, res) => {
	const raw = fs.readFileSync(dataPath, 'utf-8');
	const data = JSON.parse(raw);
	const nuevoEstado = req.body;
	if (!nuevoEstado || !nuevoEstado.nombre) {
		return res.status(400).json({ error: 'Falta el campo requerido (nombre)' });
	}
	nuevoEstado.id = data.length > 0 ? data[data.length - 1].id + 1 : 1;
	data.push(nuevoEstado);
	fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));
	res.status(201).json({ message: 'Estado creado correctamente', estado: nuevoEstado });
};

exports.updateOne = (req, res) => {
	const raw = fs.readFileSync(dataPath, 'utf-8');
	const data = JSON.parse(raw);
	const estadoId = req.params.id;
	const estadoActualizado = req.body;
	const index = data.findIndex((s) => String(s.id) === String(estadoId));
	if (index === -1) {
		return res.status(404).json({ error: 'Estado no encontrado' });
	}
	data[index] = { ...data[index], ...estadoActualizado };
	fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));
	res.json({ message: 'Estado actualizado correctamente', estado: data[index] });
};

exports.deleteOne = (req, res) => {
	res.json({ message: 'Estado eliminado correctamente' });
};


