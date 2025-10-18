# 🚀 API Noticias MX

API RESTful completa con autenticación JWT, autorización por roles, validación de datos y sistema de permisos granular.

**Versión:** 2.1.0  
**Estado:** ✅ Production Ready*

---

## ⚡ Inicio Rápido

### 1. Configurar

```bash
# Generar JWT_SECRET
node -e "console.log('JWT_SECRET=' + require('crypto').randomBytes(64).toString('hex'))" > .env

# Instalar dependencias
npm install
```

### 2. Inicializar

```bash
# Crear perfiles (Admin, Editor, Moderador, Viewer)
node seeders/init-profiles.js
```

### 3. Ejecutar

```bash
# Modo desarrollo
npm run dev
```

### 4. Probar

```bash
# Registrar usuario
curl -X POST http://localhost:3000/auth/registro \
  -H "Content-Type: application/json" \
  -d '{"nombre":"Test","email":"test@example.com","password":"Pass123"}'

# Verificar rol (debe ser "Viewer")
curl -X GET http://localhost:3000/auth/check-role \
  -H "Authorization: Bearer <token>"
```

---

## 📚 Documentación Completa

**Ver:** `DOCUMENTACION_COMPLETA.md`

Este archivo contiene toda la documentación del proyecto organizada en un solo lugar:
- Autenticación JWT
- Autorización por roles
- Validación de datos
- Modelos y relaciones
- API Endpoints
- Manejo de errores
- Testing
- Seguridad

---

## 🧪 Testing

### Scripts Automatizados

```bash
# Test de permisos por rol
./test-roles.sh      # Linux/Mac
./test-roles.ps1     # Windows

# Test de seguridad
./test-security.sh   # Linux/Mac
./test-security.ps1  # Windows
```

### Postman

Importar: `postman_collection.json`

---

## 🔐 Perfiles

| Perfil | Permisos |
|--------|----------|
| **Admin** | CRUD completo |
| **Editor** | Crear y editar contenido |
| **Moderador** | Moderar contenido |
| **Viewer** | Solo lectura (perfil por defecto) |

---

## 📊 Endpoints Principales

```
POST /auth/login          # Login
POST /auth/registro       # Registro
GET  /auth/check-role     # Verificar rol

GET/POST/PUT/DELETE /api/categorias
GET/POST/PUT/DELETE /api/noticias
GET/POST/PUT/DELETE /api/estados
GET/POST/PUT/DELETE /api/perfiles
GET/POST/PUT/DELETE /api/profiles
GET/POST/PUT/DELETE /api/usuarios
```

---

## 🛡️ Seguridad

- ✅ JWT con role y profileId
- ✅ 18 rutas protegidas
- ✅ Validación completa
- ✅ Sanitización anti-XSS
- ✅ Error handler global
- ✅ Tokens expirados → 401
- ✅ Sin permisos → 403

---

## 📖 Documentación

| Archivo | Descripción |
|---------|-------------|
| **DOCUMENTACION_COMPLETA.md** | 📚 Documentación completa del proyecto |
| `postman_collection.json` | Colección de Postman |
| `test-roles.sh/ps1` | Scripts de test de permisos |
| `test-security.sh/ps1` | Scripts de test de seguridad |

---

## ✅ Características

- ✅ Autenticación JWT con perfiles
- ✅ Autorización granular por roles
- ✅ Validación completa (express-validator)
- ✅ Manejo global de errores
- ✅ Testing automatizado
- ✅ Seeders de datos iniciales
- ✅ Documentación unificada

---

**Desarrollado con:** Express 5.1, Sequelize 6.37, Express-Validator 7.2

\* Implementar bcrypt y HTTPS para producción completa

