#!/bin/bash

# Script de Pruebas de Roles - API Noticias MX
# Este script prueba que los permisos funcionen correctamente

echo "╔═══════════════════════════════════════════════════════════════════╗"
echo "║                                                                   ║"
echo "║     🧪 TEST DE ROLES - API NOTICIAS MX                           ║"
echo "║                                                                   ║"
echo "╚═══════════════════════════════════════════════════════════════════╝"
echo ""

BASE_URL="http://localhost:3000"
FAILED_TESTS=0
PASSED_TESTS=0

# Colores
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Función para verificar código de respuesta
check_status() {
    local expected=$1
    local actual=$2
    local test_name=$3
    
    if [ "$actual" -eq "$expected" ]; then
        echo -e "${GREEN}✅ PASS${NC} - $test_name (HTTP $actual)"
        PASSED_TESTS=$((PASSED_TESTS + 1))
    else
        echo -e "${RED}❌ FAIL${NC} - $test_name (Expected: $expected, Got: $actual)"
        FAILED_TESTS=$((FAILED_TESTS + 1))
    fi
}

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📋 PASO 1: Crear Usuarios de Prueba"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Crear Admin
echo "👤 Creando usuario Admin..."
ADMIN_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST $BASE_URL/auth/registro \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "Admin Test",
    "email": "admin.test@example.com",
    "password": "Admin123",
    "perfil_id": 1
  }')

HTTP_CODE=$(echo "$ADMIN_RESPONSE" | tail -n1)
ADMIN_BODY=$(echo "$ADMIN_RESPONSE" | sed '$d')
ADMIN_TOKEN=$(echo "$ADMIN_BODY" | grep -o '"token":"[^"]*' | cut -d'"' -f4)

check_status 201 $HTTP_CODE "Crear usuario Admin"
echo ""

# Crear Editor
echo "👤 Creando usuario Editor..."
EDITOR_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST $BASE_URL/auth/registro \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "Editor Test",
    "email": "editor.test@example.com",
    "password": "Editor123",
    "perfil_id": 2
  }')

HTTP_CODE=$(echo "$EDITOR_RESPONSE" | tail -n1)
EDITOR_BODY=$(echo "$EDITOR_RESPONSE" | sed '$d')
EDITOR_TOKEN=$(echo "$EDITOR_BODY" | grep -o '"token":"[^"]*' | cut -d'"' -f4)

check_status 201 $HTTP_CODE "Crear usuario Editor"
echo ""

# Crear Viewer
echo "👤 Creando usuario Viewer..."
VIEWER_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST $BASE_URL/auth/registro \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "Viewer Test",
    "email": "viewer.test@example.com",
    "password": "Viewer123"
  }')

HTTP_CODE=$(echo "$VIEWER_RESPONSE" | tail -n1)
VIEWER_BODY=$(echo "$VIEWER_RESPONSE" | sed '$d')
VIEWER_TOKEN=$(echo "$VIEWER_BODY" | grep -o '"token":"[^"]*' | cut -d'"' -f4)

check_status 201 $HTTP_CODE "Crear usuario Viewer (perfil por defecto)"
echo ""

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🔍 PASO 2: Verificar Roles Asignados"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Verificar Admin
ROLE_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET $BASE_URL/auth/check-role \
  -H "Authorization: Bearer $ADMIN_TOKEN")
HTTP_CODE=$(echo "$ROLE_RESPONSE" | tail -n1)
check_status 200 $HTTP_CODE "Verificar rol Admin"
echo ""

# Verificar Editor
ROLE_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET $BASE_URL/auth/check-role \
  -H "Authorization: Bearer $EDITOR_TOKEN")
HTTP_CODE=$(echo "$ROLE_RESPONSE" | tail -n1)
check_status 200 $HTTP_CODE "Verificar rol Editor"
echo ""

# Verificar Viewer
ROLE_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET $BASE_URL/auth/check-role \
  -H "Authorization: Bearer $VIEWER_TOKEN")
HTTP_CODE=$(echo "$ROLE_RESPONSE" | tail -n1)
check_status 200 $HTTP_CODE "Verificar rol Viewer"
echo ""

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "❌ PASO 3: Pruebas VIEWER (Debe Fallar con 403)"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Viewer intenta crear categoría
RESPONSE=$(curl -s -w "\n%{http_code}" -X POST $BASE_URL/api/categorias \
  -H "Authorization: Bearer $VIEWER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"nombre":"Test Categoria"}')
HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
check_status 403 $HTTP_CODE "Viewer NO puede crear categoría"
echo ""

# Viewer intenta crear noticia
RESPONSE=$(curl -s -w "\n%{http_code}" -X POST $BASE_URL/api/noticias \
  -H "Authorization: Bearer $VIEWER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "titulo":"Noticia de prueba",
    "contenido":"Contenido de prueba largo",
    "categoria_id":1
  }')
HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
check_status 403 $HTTP_CODE "Viewer NO puede crear noticia"
echo ""

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "✅ PASO 4: Pruebas EDITOR (Crear y Actualizar OK, Eliminar NO)"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Editor crea categoría
RESPONSE=$(curl -s -w "\n%{http_code}" -X POST $BASE_URL/api/categorias \
  -H "Authorization: Bearer $EDITOR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"nombre":"Deportes","descripcion":"Noticias deportivas"}')
HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
BODY=$(echo "$RESPONSE" | sed '$d')
CATEGORY_ID=$(echo "$BODY" | grep -o '"id":[0-9]*' | head -1 | cut -d':' -f2)
check_status 201 $HTTP_CODE "Editor puede crear categoría"
echo ""

# Editor actualiza categoría
if [ -n "$CATEGORY_ID" ]; then
    RESPONSE=$(curl -s -w "\n%{http_code}" -X PUT $BASE_URL/api/categorias/$CATEGORY_ID \
      -H "Authorization: Bearer $EDITOR_TOKEN" \
      -H "Content-Type: application/json" \
      -d '{"descripcion":"Actualizada por Editor"}')
    HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
    check_status 200 $HTTP_CODE "Editor puede actualizar categoría"
    echo ""
fi

# Editor intenta eliminar categoría
if [ -n "$CATEGORY_ID" ]; then
    RESPONSE=$(curl -s -w "\n%{http_code}" -X DELETE $BASE_URL/api/categorias/$CATEGORY_ID \
      -H "Authorization: Bearer $EDITOR_TOKEN")
    HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
    check_status 403 $HTTP_CODE "Editor NO puede eliminar categoría"
    echo ""
fi

# Editor crea noticia
RESPONSE=$(curl -s -w "\n%{http_code}" -X POST $BASE_URL/api/noticias \
  -H "Authorization: Bearer $EDITOR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "titulo":"Noticia creada por Editor",
    "contenido":"Contenido completo de la noticia con información relevante",
    "categoria_id":1
  }')
HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
BODY=$(echo "$RESPONSE" | sed '$d')
NEWS_ID=$(echo "$BODY" | grep -o '"id":[0-9]*' | head -1 | cut -d':' -f2)
check_status 201 $HTTP_CODE "Editor puede crear noticia"
echo ""

# Editor intenta eliminar noticia
if [ -n "$NEWS_ID" ]; then
    RESPONSE=$(curl -s -w "\n%{http_code}" -X DELETE $BASE_URL/api/noticias/$NEWS_ID \
      -H "Authorization: Bearer $EDITOR_TOKEN")
    HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
    check_status 403 $HTTP_CODE "Editor NO puede eliminar noticia"
    echo ""
fi

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🔒 PASO 5: Pruebas ADMIN (Eliminar OK)"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Admin elimina noticia
if [ -n "$NEWS_ID" ]; then
    RESPONSE=$(curl -s -w "\n%{http_code}" -X DELETE $BASE_URL/api/noticias/$NEWS_ID \
      -H "Authorization: Bearer $ADMIN_TOKEN")
    HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
    check_status 200 $HTTP_CODE "Admin puede eliminar noticia"
    echo ""
fi

# Admin elimina categoría
if [ -n "$CATEGORY_ID" ]; then
    RESPONSE=$(curl -s -w "\n%{http_code}" -X DELETE $BASE_URL/api/categorias/$CATEGORY_ID \
      -H "Authorization: Bearer $ADMIN_TOKEN")
    HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
    check_status 200 $HTTP_CODE "Admin puede eliminar categoría"
    echo ""
fi

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📊 RESULTADOS FINALES"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo -e "${GREEN}✅ Tests Pasados: $PASSED_TESTS${NC}"
echo -e "${RED}❌ Tests Fallidos: $FAILED_TESTS${NC}"
echo ""

TOTAL_TESTS=$((PASSED_TESTS + FAILED_TESTS))
if [ $FAILED_TESTS -eq 0 ]; then
    echo -e "${GREEN}╔═══════════════════════════════════════════════════════════════╗${NC}"
    echo -e "${GREEN}║                                                               ║${NC}"
    echo -e "${GREEN}║     🎉 ¡TODOS LOS TESTS PASARON CORRECTAMENTE! 🎉            ║${NC}"
    echo -e "${GREEN}║                                                               ║${NC}"
    echo -e "${GREEN}╚═══════════════════════════════════════════════════════════════╝${NC}"
else
    echo -e "${YELLOW}⚠️  Algunos tests fallaron. Revisa la configuración.${NC}"
fi

echo ""
echo "Total de tests ejecutados: $TOTAL_TESTS"
echo ""

exit $FAILED_TESTS

