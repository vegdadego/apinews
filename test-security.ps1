# Script de Verificación de Seguridad - PowerShell
# Verifica tokens expirados, usuarios sin rol y rutas protegidas

Write-Host "╔═══════════════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║                                                                   ║" -ForegroundColor Cyan
Write-Host "║     🔒 VERIFICACIÓN DE SEGURIDAD - API NOTICIAS MX               ║" -ForegroundColor Cyan
Write-Host "║                                                                   ║" -ForegroundColor Cyan
Write-Host "╚═══════════════════════════════════════════════════════════════════╝" -ForegroundColor Cyan
Write-Host ""

$BaseUrl = "http://localhost:3000"
$FailedTests = 0
$PassedTests = 0

function Test-Status {
    param($Expected, $Actual, $TestName)
    
    if ($Actual -eq $Expected) {
        Write-Host "✅ PASS - $TestName (HTTP $Actual)" -ForegroundColor Green
        $script:PassedTests++
    } else {
        Write-Host "❌ FAIL - $TestName (Expected: $Expected, Got: $Actual)" -ForegroundColor Red
        $script:FailedTests++
    }
}

Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Yellow
Write-Host "📋 TEST 1: Rutas Sin Token → Deben devolver 401" -ForegroundColor Yellow
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Yellow
Write-Host ""

# Test POST categorías sin token
try {
    $Response = Invoke-WebRequest -Uri "$BaseUrl/api/categorias" `
        -Method POST `
        -Headers @{"Content-Type"="application/json"} `
        -Body '{"nombre":"Test"}' `
        -UseBasicParsing `
        -ErrorAction Stop
    
    Test-Status 401 $Response.StatusCode "POST /categorias sin token"
} catch {
    if ($_.Exception.Response.StatusCode.value__ -eq 401) {
        Test-Status 401 401 "POST /categorias sin token"
    } else {
        Write-Host "❌ FAIL - Expected 401, got $($_.Exception.Response.StatusCode.value__)" -ForegroundColor Red
        $FailedTests++
    }
}
Write-Host ""

Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Yellow
Write-Host "🔐 TEST 2: Token Expirado → Debe devolver 401" -ForegroundColor Yellow
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Yellow
Write-Host ""

# Generar token expirado (requiere Node.js)
Write-Host "⏳ Generando token expirado..."
$ExpiredToken = node -p "const jwt = require('jsonwebtoken'); jwt.sign({ id: 1, email: 'test@example.com', profileId: 1, role: 'Admin' }, process.env.JWT_SECRET || 'secret', { expiresIn: '0s' });"

Start-Sleep -Seconds 1

try {
    $Response = Invoke-WebRequest -Uri "$BaseUrl/api/categorias" `
        -Method POST `
        -Headers @{
            "Authorization"="Bearer $ExpiredToken"
            "Content-Type"="application/json"
        } `
        -Body '{"nombre":"Test"}' `
        -UseBasicParsing `
        -ErrorAction Stop
    
    Test-Status 401 $Response.StatusCode "POST con token expirado"
} catch {
    if ($_.Exception.Response.StatusCode.value__ -eq 401) {
        Test-Status 401 401 "POST con token expirado"
        
        # Verificar mensaje
        $ErrorBody = $_.ErrorDetails.Message | ConvertFrom-Json
        if ($ErrorBody.message -like "*expirado*") {
            Write-Host "✅ PASS - Mensaje: 'Token expirado'" -ForegroundColor Green
            $PassedTests++
        }
    } else {
        Write-Host "❌ FAIL - Expected 401" -ForegroundColor Red
        $FailedTests++
    }
}
Write-Host ""

Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Yellow
Write-Host "⚠️  TEST 3: Token Sin Role → Debe devolver 403" -ForegroundColor Yellow
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Yellow
Write-Host ""

# Generar token sin role
Write-Host "⏳ Generando token sin role..."
$TokenSinRole = node -p "const jwt = require('jsonwebtoken'); jwt.sign({ id: 1, email: 'test@example.com' }, process.env.JWT_SECRET || 'secret', { expiresIn: '1h' });"

try {
    $Response = Invoke-WebRequest -Uri "$BaseUrl/api/categorias" `
        -Method POST `
        -Headers @{
            "Authorization"="Bearer $TokenSinRole"
            "Content-Type"="application/json"
        } `
        -Body '{"nombre":"Test"}' `
        -UseBasicParsing `
        -ErrorAction Stop
    
    Test-Status 403 $Response.StatusCode "POST con token sin role"
} catch {
    if ($_.Exception.Response.StatusCode.value__ -eq 403) {
        Test-Status 403 403 "POST con token sin role"
        
        # Verificar mensaje
        $ErrorBody = $_.ErrorDetails.Message | ConvertFrom-Json
        if ($ErrorBody.message -like "*perfil válido*") {
            Write-Host "✅ PASS - Mensaje: 'Tu cuenta no tiene un perfil válido'" -ForegroundColor Green
            $PassedTests++
        }
    } else {
        Write-Host "❌ FAIL - Expected 403" -ForegroundColor Red
        $FailedTests++
    }
}
Write-Host ""

Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host "📊 RESULTADOS FINALES" -ForegroundColor Cyan
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host ""
Write-Host "✅ Tests Pasados: $PassedTests" -ForegroundColor Green
Write-Host "❌ Tests Fallidos: $FailedTests" -ForegroundColor Red
Write-Host ""

$TotalTests = $PassedTests + $FailedTests

if ($FailedTests -eq 0) {
    Write-Host "╔═══════════════════════════════════════════════════════════════╗" -ForegroundColor Green
    Write-Host "║                                                               ║" -ForegroundColor Green
    Write-Host "║     🎉 ¡TODAS LAS VERIFICACIONES PASARON! 🎉                 ║" -ForegroundColor Green
    Write-Host "║                                                               ║" -ForegroundColor Green
    Write-Host "║  ✅ Rutas críticas protegidas                                 ║" -ForegroundColor Green
    Write-Host "║  ✅ Tokens expirados → 401                                    ║" -ForegroundColor Green
    Write-Host "║  ✅ Usuarios sin rol → 403                                    ║" -ForegroundColor Green
    Write-Host "║  ✅ Mensajes claros y correctos                               ║" -ForegroundColor Green
    Write-Host "║                                                               ║" -ForegroundColor Green
    Write-Host "╚═══════════════════════════════════════════════════════════════╝" -ForegroundColor Green
} else {
    Write-Host "⚠️  Algunos tests fallaron. Revisa la configuración." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Total de tests ejecutados: $TotalTests"
Write-Host ""

