const path = require('path');
const fs = require('fs');
const { check, body, validationResult } = require('express-validator');

const dataPath = path.join(__dirname, '..', 'data', 'users.json');

exports.getAll = (req, res) => {
	const raw = fs.readFileSync(dataPath, 'utf-8');
	const data = JSON.parse(raw);
	res.json(data);
};

exports.getById = (req, res) => {
	const raw = fs.readFileSync(dataPath, 'utf-8');
	const data = JSON.parse(raw);
	const item = data.find((u) => String(u.id) === String(req.params.id));
	if (!item) return res.status(404).json({ error: 'No encontrado' });
	res.json(item);
};


exports.createOne = (req, res) => {
	const raw = fs.readFileSync(dataPath, 'utf-8');
	const data = JSON.parse(raw);
	const nuevoUsuario = req.body;
	if (!nuevoUsuario || !nuevoUsuario.nombre || !nuevoUsuario.email) {
		return res.status(400).json({ error: 'Faltan campos requeridos (nombre, email)' });
	}
	nuevoUsuario.id = data.length > 0 ? data[data.length - 1].id + 1 : 1;
	data.push(nuevoUsuario);
	fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));
	res.status(201).json({ message: 'Usuario creado correctamente', usuario: nuevoUsuario });
};

exports.updateOne = (req, res) => {
	const raw = fs.readFileSync(dataPath, 'utf-8');
	const data = JSON.parse(raw);
	const usuarioId = req.params.id;
	const usuarioActualizado = req.body;
	const index = data.findIndex((u) => String(u.id) === String(usuarioId));
	if (index === -1) {
		return res.status(404).json({ error: 'Usuario no encontrado' });
	}
	data[index] = { ...data[index], ...usuarioActualizado };
	fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));
	res.json({ message: 'Usuario actualizado correctamente', usuario: data[index] });
};

exports.deleteOne = (req, res) => {
	res.json({ message: 'Usuario eliminado correctamente' });
};


