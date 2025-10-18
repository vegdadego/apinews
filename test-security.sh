#!/bin/bash

# Script de Verificación de Seguridad
# Verifica tokens expirados, usuarios sin rol y rutas protegidas

echo "╔═══════════════════════════════════════════════════════════════════╗"
echo "║                                                                   ║"
echo "║     🔒 VERIFICACIÓN DE SEGURIDAD - API NOTICIAS MX               ║"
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
echo "📋 TEST 1: Rutas Sin Token → Deben devolver 401"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Test POST categorías sin token
RESPONSE=$(curl -s -w "\n%{http_code}" -X POST $BASE_URL/api/categorias \
  -H "Content-Type: application/json" \
  -d '{"nombre":"Test"}')
HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
check_status 401 $HTTP_CODE "POST /categorias sin token"

# Test DELETE categorías sin token
RESPONSE=$(curl -s -w "\n%{http_code}" -X DELETE $BASE_URL/api/categorias/1)
HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
check_status 401 $HTTP_CODE "DELETE /categorias/:id sin token"

# Test PUT noticias sin token
RESPONSE=$(curl -s -w "\n%{http_code}" -X PUT $BASE_URL/api/noticias/1 \
  -H "Content-Type: application/json" \
  -d '{"titulo":"Test"}')
HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
check_status 401 $HTTP_CODE "PUT /noticias/:id sin token"

echo ""

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🔐 TEST 2: Token Expirado → Debe devolver 401"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Generar token que expire inmediatamente
EXPIRED_TOKEN=$(node -p "
const jwt = require('jsonwebtoken');
jwt.sign(
  { id: 1, email: 'test@example.com', profileId: 1, role: 'Admin' },
  process.env.JWT_SECRET || 'secret',
  { expiresIn: '0s' }
);
")

# Esperar para asegurar que expire
sleep 1

# Test con token expirado
RESPONSE=$(curl -s -w "\n%{http_code}" -X POST $BASE_URL/api/categorias \
  -H "Authorization: Bearer $EXPIRED_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"nombre":"Test"}')
HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
check_status 401 $HTTP_CODE "POST con token expirado"

echo ""

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "⚠️  TEST 3: Token Sin Role → Debe devolver 403"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Generar token sin role
TOKEN_SIN_ROLE=$(node -p "
const jwt = require('jsonwebtoken');
jwt.sign(
  { id: 1, email: 'test@example.com' },
  process.env.JWT_SECRET || 'secret',
  { expiresIn: '1h' }
);
")

# Test con token sin role
RESPONSE=$(curl -s -w "\n%{http_code}" -X POST $BASE_URL/api/categorias \
  -H "Authorization: Bearer $TOKEN_SIN_ROLE" \
  -H "Content-Type: application/json" \
  -d '{"nombre":"Test"}')
HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
BODY=$(echo "$RESPONSE" | sed '$d')

check_status 403 $HTTP_CODE "POST con token sin role"

# Verificar mensaje
if echo "$BODY" | grep -q "perfil válido"; then
    echo -e "${GREEN}✅ PASS${NC} - Mensaje correcto: 'Tu cuenta no tiene un perfil válido'"
    PASSED_TESTS=$((PASSED_TESTS + 1))
else
    echo -e "${RED}❌ FAIL${NC} - Mensaje incorrecto"
    FAILED_TESTS=$((FAILED_TESTS + 1))
fi

echo ""

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🛡️ TEST 4: Viewer Sin Permisos → Debe devolver 403"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Registrar usuario Viewer
VIEWER_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST $BASE_URL/auth/registro \
  -H "Content-Type: application/json" \
  -d '{
    "nombre":"Viewer Security Test",
    "email":"viewer.security@test.com",
    "password":"Viewer123"
  }')

HTTP_CODE=$(echo "$VIEWER_RESPONSE" | tail -n1)
BODY=$(echo "$VIEWER_RESPONSE" | sed '$d')
VIEWER_TOKEN=$(echo "$BODY" | grep -o '"token":"[^"]*' | cut -d'"' -f4)

if [ -n "$VIEWER_TOKEN" ]; then
    echo "✅ Usuario Viewer creado correctamente"
    
    # Viewer intenta crear categoría
    RESPONSE=$(curl -s -w "\n%{http_code}" -X POST $BASE_URL/api/categorias \
      -H "Authorization: Bearer $VIEWER_TOKEN" \
      -H "Content-Type: application/json" \
      -d '{"nombre":"Test Security"}')
    HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
    BODY=$(echo "$RESPONSE" | sed '$d')
    
    check_status 403 $HTTP_CODE "Viewer NO puede crear categoría"
    
    # Verificar mensaje
    if echo "$BODY" | grep -q "permisos suficientes"; then
        echo -e "${GREEN}✅ PASS${NC} - Mensaje: 'No tienes permisos suficientes'"
        PASSED_TESTS=$((PASSED_TESTS + 1))
    else
        echo -e "${RED}❌ FAIL${NC} - Mensaje incorrecto"
        FAILED_TESTS=$((FAILED_TESTS + 1))
    fi
else
    echo -e "${RED}❌ FAIL${NC} - No se pudo crear usuario Viewer"
    FAILED_TESTS=$((FAILED_TESTS + 1))
fi

echo ""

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
    echo -e "${GREEN}║     🎉 ¡TODAS LAS VERIFICACIONES PASARON! 🎉                 ║${NC}"
    echo -e "${GREEN}║                                                               ║${NC}"
    echo -e "${GREEN}║  ✅ Rutas críticas protegidas                                 ║${NC}"
    echo -e "${GREEN}║  ✅ Tokens expirados → 401                                    ║${NC}"
    echo -e "${GREEN}║  ✅ Usuarios sin rol → 403                                    ║${NC}"
    echo -e "${GREEN}║  ✅ Mensajes claros y correctos                               ║${NC}"
    echo -e "${GREEN}║                                                               ║${NC}"
    echo -e "${GREEN}╚═══════════════════════════════════════════════════════════════╝${NC}"
else
    echo -e "${YELLOW}⚠️  Algunos tests fallaron. Revisa la configuración.${NC}"
fi

echo ""
echo "Total de tests ejecutados: $TOTAL_TESTS"
echo ""

exit $FAILED_TESTS

