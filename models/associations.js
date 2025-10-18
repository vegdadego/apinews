const User = require('./UserModel');
const Profile = require('./ProfileModel');
const Category = require('./CategoryModel');
const State = require('./StateModel');
const New = require('./NewModel');

/**
 * setupAssociations
 * 
 * Define las relaciones entre los modelos de Sequelize.
 * Debe llamarse antes de sincronizar la base de datos.
 */
function setupAssociations() {
	// ============================================
	// RELACIÓN: User - Profile
	// ============================================
	// Cada usuario pertenece a un perfil (belongsTo)
	// Los perfiles definen permisos: Admin, Editor, Viewer, etc.
	// 
	// Uso:
	//   const user = await User.findOne({ include: 'perfil' });
	//   console.log(user.perfil.nombre); // "Admin"
	User.belongsTo(Profile, { 
		foreignKey: 'perfil_id', 
		as: 'perfil',
		onDelete: 'RESTRICT', // No permitir eliminar perfiles con usuarios asociados
		onUpdate: 'CASCADE'
	});

	// Relación inversa: Un perfil tiene muchos usuarios (hasMany)
	Profile.hasMany(User, {
		foreignKey: 'perfil_id',
		as: 'usuarios'
	});

	// ============================================
	// RELACIONES: News (Noticias)
	// ============================================
	// Cada noticia pertenece a una categoría
	New.belongsTo(Category, { 
		foreignKey: 'categoria_id', 
		as: 'categoria',
		onDelete: 'SET NULL',
		onUpdate: 'CASCADE'
	});

	// Cada noticia pertenece a un estado (ubicación)
	New.belongsTo(State, { 
		foreignKey: 'estado_id', 
		as: 'estado',
		onDelete: 'SET NULL',
		onUpdate: 'CASCADE'
	});

	// Cada noticia pertenece a un usuario (autor)
	New.belongsTo(User, { 
		foreignKey: 'usuario_id', 
		as: 'usuario',
		onDelete: 'SET NULL', // Si se elimina el usuario, la noticia se mantiene
		onUpdate: 'CASCADE'
	});
}

module.exports = { setupAssociations, User, Profile, Category, State, New };


