const express = require('express');
const cors = require('cors');
const path = require('path');
// Load env from default working directory first, then local project .env as fallback
require('dotenv').config();
require('dotenv').config({ path: path.join(__dirname, '.env') });
const { sequelize } = require('./models/sequelize');
const { setupAssociations } = require('./models/associations');
const errorHandler = require('./middlewares/errorHandler');

const app = express();

app.use(cors());
app.use(express.json());

// Global request logger middleware
app.use((req, res, next) => {
	console.log('Se ha realizado una solicitud');
	next();
});

const PORT = 3000;

// Routers
const newsRoutes = require('./src/routes/newsRoutes');
const categoriesRoutes = require('./src/routes/categoriesRoutes');
const statesRoutes = require('./src/routes/statesRoutes');
const usersRoutes = require('./src/routes/usersRoutes');
const profilesRoutes = require('./src/routes/profilesRoutes');
const profileRoutes = require('./routes/profile.routes');
const authRoutes = require('./src/routes/authRoutes');
const testRoutes = require('./src/routes/testRoutes');
const swaggerUi = require('swagger-ui-express');
const YAML = require('yamljs');
const swaggerDocument = YAML.load('./swagger.yaml');

app.use('/api', usersRoutes, profilesRoutes, profileRoutes, categoriesRoutes, statesRoutes, newsRoutes, testRoutes);
app.use('/auth', authRoutes);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

app.get('/', (req, res) => {
	res.json({ message: 'Bienvenido a api-noticias-mx' });
});

app.get('/mantenimiento', (req, res) => {
	res.status(503).json({ error: 'SERVIDOR NO DISPONIBLE' });
});

// Middleware global de manejo de errores (DEBE IR AL FINAL)
app.use(errorHandler);

async function bootstrap() {
	try {
		setupAssociations();
		await sequelize.authenticate();

		// Diagnostic: print actual table schemas to align models with DB
		const qi = sequelize.getQueryInterface();
		const tablesToInspect = ['users', 'profiles', 'categories', 'states', 'news'];
		for (const table of tablesToInspect) {
			try {
				const desc = await qi.describeTable(table);
				console.log(`\n📋 Esquema de tabla: ${table}`);
				console.log(desc);
			} catch (e) {
				console.warn(`(Aviso) No se pudo describir la tabla ${table}:`, e.message);
			}
		}
		await sequelize.sync();
		app.listen(PORT, () => {
			const baseUrl = `http://localhost:${PORT}`;
			console.log(`🚀 Servidor corriendo en ${baseUrl}`);
			// Rutas principales
			console.log('➡️  Rutas disponibles:');
			console.log(`   • ${baseUrl}/api/usuarios`);
			console.log(`   • ${baseUrl}/api/perfiles`);
			console.log(`   🔐 ${baseUrl}/api/profiles (CRUD protegido)`);
			console.log(`   • ${baseUrl}/api/categorias`);
			console.log(`   • ${baseUrl}/api/estados`);
			console.log(`   • ${baseUrl}/api/noticias`);
			console.log(`   • ${baseUrl}/auth`);
			console.log(`   • ${baseUrl}/api-docs`);
			console.log(`   🧪 ${baseUrl}/api/test/validate (RUTA DE PRUEBA)`);
		});
	} catch (err) {
		console.error('Error al inicializar la base de datos:', err);
		process.exit(1);
	}
}

bootstrap();


