// Controlador temporal para pruebas de validación

exports.testValidate = (req, res) => {
	// Si llegamos aquí, todas las validaciones pasaron
	const data = req.body;
	
	res.status(200).json({
		success: true,
		message: '¡Todas las validaciones pasaron correctamente!',
		dataRecibida: {
			nombre: data.nombre,
			email: data.email,
			edad: data.edad,
			sitioWeb: data.sitioWeb || 'No proporcionado',
			aceptaTerminos: data.aceptaTerminos,
			telefono: data.telefono || 'No proporcionado',
			fechaNacimiento: data.fechaNacimiento || 'No proporcionada'
		}
	});
};

