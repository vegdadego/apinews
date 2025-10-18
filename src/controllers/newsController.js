const path = require('path');
const fs = require('fs');
const { check, body, validationResult } = require('express-validator');

const dataPath = path.join(__dirname, '..', 'data', 'news.json');

exports.getAll = (req, res) => {
	const raw = fs.readFileSync(dataPath, 'utf-8');
	const data = JSON.parse(raw);
	res.json(data);
};

exports.getById = (req, res) => {
	const raw = fs.readFileSync(dataPath, 'utf-8');
	const data = JSON.parse(raw);
	const item = data.find((n) => String(n.id) === String(req.params.id));
	if (!item) return res.status(404).json({ error: 'Noticia no encontrada' });
	res.json(item);
};


exports.createOne = (req, res) => {
	const raw = fs.readFileSync(dataPath, 'utf-8');
	const data = JSON.parse(raw);
	const nuevaNoticia = req.body;
	if (!nuevaNoticia || !nuevaNoticia.titulo || !nuevaNoticia.contenido) {
		return res.status(400).json({ error: 'Faltan campos requeridos (titulo, contenido)' });
	}
	nuevaNoticia.id = data.length > 0 ? data[data.length - 1].id + 1 : 1;
	data.push(nuevaNoticia);
	fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));
	res.status(201).json({ message: 'Noticia creada correctamente', noticia: nuevaNoticia });
};

exports.updateOne = (req, res) => {
	const raw = fs.readFileSync(dataPath, 'utf-8');
	const data = JSON.parse(raw);
	const noticiaId = req.params.id;
	const noticiaActualizada = req.body;
	const index = data.findIndex((n) => String(n.id) === String(noticiaId));
	if (index === -1) {
		return res.status(404).json({ error: 'Noticia no encontrada' });
	}
	data[index] = { ...data[index], ...noticiaActualizada };
	fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));
	res.json({ message: 'Noticia actualizada correctamente', noticia: data[index] });
};


exports.deleteOne = (req, res) => {
	const raw = fs.readFileSync(dataPath, 'utf-8');
	let data = JSON.parse(raw);
	const noticiaId = req.params.id;
	const index = data.findIndex((n) => String(n.id) === String(noticiaId));
	if (index === -1) {
		return res.status(404).json({ error: 'Noticia no encontrada' });
	}
	const noticiaEliminada = data.splice(index, 1);
	fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));
	res.json({ message: 'Noticia eliminada correctamente', noticia: noticiaEliminada[0] });
};


