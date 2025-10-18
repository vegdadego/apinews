/**
 * Script de Inicialización de Perfiles
 * 
 * Crea los perfiles iniciales necesarios para el sistema:
 * - Admin
 * - Editor
 * - Moderador
 * - Viewer (perfil por defecto para nuevos usuarios)
 * 
 * Ejecutar:
 *   node seeders/init-profiles.js
 */

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const { sequelize } = require('../models/sequelize');
const { setupAssociations, Profile } = require('../models/associations');

const profiles = [
	{
		nombre: 'Admin',
		descripcion: 'Acceso completo a todas las funcionalidades del sistema. Puede gestionar usuarios, perfiles, categorías, estados y noticias.',
		activo: true
	},
	{
		nombre: 'Editor',
		descripcion: 'Puede crear, editar y eliminar noticias. Puede gestionar categorías.',
		activo: true
	},
	{
		nombre: 'Moderador',
		descripcion: 'Puede aprobar, rechazar y editar noticias. Puede moderar contenido.',
		activo: true
	},
	{
		nombre: 'Viewer',
		descripcion: 'Solo puede visualizar contenido. Perfil asignado por defecto a nuevos usuarios.',
		activo: true
	}
];

async function initProfiles() {
	try {
		console.log('🔧 Inicializando perfiles...\n');

		// Configurar asociaciones
		setupAssociations();

		// Conectar a la base de datos
		await sequelize.authenticate();
		console.log('✅ Conexión a base de datos establecida\n');

		// Sincronizar modelos (crear tablas si no existen)
		await sequelize.sync();

		// Crear o actualizar perfiles
		for (const profileData of profiles) {
			const [profile, wasCreated] = await Profile.findOrCreate({
				where: { nombre: profileData.nombre },
				defaults: profileData
			});

			if (wasCreated) {
				console.log(`✅ Perfil creado: ${profile.nombre}`);
				console.log(`   ID: ${profile.id}`);
				console.log(`   Descripción: ${profile.descripcion}`);
			} else {
				console.log(`ℹ️  Perfil ya existe: ${profile.nombre}`);
				console.log(`   ID: ${profile.id}`);
				
				// Actualizar descripción si cambió
				if (profile.descripcion !== profileData.descripcion) {
					await profile.update({ descripcion: profileData.descripcion });
					console.log(`   🔄 Descripción actualizada`);
				}
			}
			console.log('');
		}

		console.log('✅ Perfiles inicializados correctamente\n');

		// Mostrar resumen
		const allProfiles = await Profile.findAll({
			attributes: ['id', 'nombre', 'activo'],
			order: [['id', 'ASC']]
		});

		console.log('📋 Perfiles disponibles:');
		console.log('┌────┬─────────────┬─────────┐');
		console.log('│ ID │ Nombre      │ Activo  │');
		console.log('├────┼─────────────┼─────────┤');
		allProfiles.forEach(p => {
			const id = String(p.id).padEnd(2);
			const nombre = p.nombre.padEnd(11);
			const activo = p.activo ? '   ✅' : '   ❌';
			console.log(`│ ${id} │ ${nombre} │ ${activo}  │`);
		});
		console.log('└────┴─────────────┴─────────┘\n');

		console.log('🎉 Proceso completado exitosamente!');
		console.log('💡 Los nuevos usuarios se registrarán con perfil "Viewer" por defecto.\n');

		process.exit(0);
	} catch (error) {
		console.error('❌ Error al inicializar perfiles:', error);
		console.error('Detalles:', error.message);
		process.exit(1);
	}
}

// Ejecutar
initProfiles();

