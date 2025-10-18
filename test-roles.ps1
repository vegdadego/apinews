# Script de Pruebas de Roles - API Noticias MX (PowerShell)
# Este script prueba que los permisos funcionen correctamente

Write-Host "╔═══════════════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║                                                                   ║" -ForegroundColor Cyan
Write-Host "║     🧪 TEST DE ROLES - API NOTICIAS MX                           ║" -ForegroundColor Cyan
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
Write-Host "📋 PASO 1: Crear Usuarios de Prueba" -ForegroundColor Yellow
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Yellow
Write-Host ""

# Crear Admin
Write-Host "👤 Creando usuario Admin..."
$AdminBody = @{
    nombre = "Admin Test"
    email = "admin.test@example.com"
    password = "Admin123"
    perfil_id = 1
} | ConvertTo-Json

try {
    $AdminResponse = Invoke-WebRequest -Uri "$BaseUrl/auth/registro" `
        -Method POST `
        -Headers @{"Content-Type"="application/json"} `
        -Body $AdminBody `
        -UseBasicParsing
    
    $AdminData = $AdminResponse.Content | ConvertFrom-Json
    $AdminToken = $AdminData.token
    Test-Status 201 $AdminResponse.StatusCode "Crear usuario Admin"
} catch {
    Write-Host "❌ Error creando Admin: $_" -ForegroundColor Red
    $FailedTests++
}
Write-Host ""

# Crear Editor
Write-Host "👤 Creando usuario Editor..."
$EditorBody = @{
    nombre = "Editor Test"
    email = "editor.test@example.com"
    password = "Editor123"
    perfil_id = 2
} | ConvertTo-Json

try {
    $EditorResponse = Invoke-WebRequest -Uri "$BaseUrl/auth/registro" `
        -Method POST `
        -Headers @{"Content-Type"="application/json"} `
        -Body $EditorBody `
        -UseBasicParsing
    
    $EditorData = $EditorResponse.Content | ConvertFrom-Json
    $EditorToken = $EditorData.token
    Test-Status 201 $EditorResponse.StatusCode "Crear usuario Editor"
} catch {
    Write-Host "❌ Error creando Editor: $_" -ForegroundColor Red
    $FailedTests++
}
Write-Host ""

# Crear Viewer
Write-Host "👤 Creando usuario Viewer..."
$ViewerBody = @{
    nombre = "Viewer Test"
    email = "viewer.test@example.com"
    password = "Viewer123"
} | ConvertTo-Json

try {
    $ViewerResponse = Invoke-WebRequest -Uri "$BaseUrl/auth/registro" `
        -Method POST `
        -Headers @{"Content-Type"="application/json"} `
        -Body $ViewerBody `
        -UseBasicParsing
    
    $ViewerData = $ViewerResponse.Content | ConvertFrom-Json
    $ViewerToken = $ViewerData.token
    Test-Status 201 $ViewerResponse.StatusCode "Crear usuario Viewer"
} catch {
    Write-Host "❌ Error creando Viewer: $_" -ForegroundColor Red
    $FailedTests++
}
Write-Host ""

Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Yellow
Write-Host "❌ PASO 2: Pruebas VIEWER (Debe Fallar con 403)" -ForegroundColor Yellow
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Yellow
Write-Host ""

# Viewer intenta crear categoría (debe fallar)
$CategoryBody = @{
    nombre = "Test Categoria"
    descripcion = "Viewer no debería poder crear"
} | ConvertTo-Json

try {
    $Response = Invoke-WebRequest -Uri "$BaseUrl/api/categorias" `
        -Method POST `
        -Headers @{
            "Authorization"="Bearer $ViewerToken"
            "Content-Type"="application/json"
        } `
        -Body $CategoryBody `
        -UseBasicParsing `
        -ErrorAction Stop
    
    Test-Status 403 $Response.StatusCode "Viewer NO puede crear categoría"
} catch {
    if ($_.Exception.Response.StatusCode.value__ -eq 403) {
        Test-Status 403 403 "Viewer NO puede crear categoría"
    } else {
        Write-Host "❌ Error inesperado: $($_.Exception.Response.StatusCode.value__)" -ForegroundColor Red
        $FailedTests++
    }
}
Write-Host ""

# Viewer intenta crear noticia (debe fallar)
$NewsBody = @{
    titulo = "Noticia de prueba"
    contenido = "Contenido largo de prueba"
    categoria_id = 1
} | ConvertTo-Json

try {
    $Response = Invoke-WebRequest -Uri "$BaseUrl/api/noticias" `
        -Method POST `
        -Headers @{
            "Authorization"="Bearer $ViewerToken"
            "Content-Type"="application/json"
        } `
        -Body $NewsBody `
        -UseBasicParsing `
        -ErrorAction Stop
    
    Test-Status 403 $Response.StatusCode "Viewer NO puede crear noticia"
} catch {
    if ($_.Exception.Response.StatusCode.value__ -eq 403) {
        Test-Status 403 403 "Viewer NO puede crear noticia"
    } else {
        Write-Host "❌ Error inesperado: $($_.Exception.Response.StatusCode.value__)" -ForegroundColor Red
        $FailedTests++
    }
}
Write-Host ""

Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Yellow
Write-Host "✅ PASO 3: Pruebas EDITOR (Crear/Actualizar OK)" -ForegroundColor Yellow
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Yellow
Write-Host ""

# Editor crea categoría
$CategoryBody = @{
    nombre = "Tecnología"
    descripcion = "Noticias tech"
} | ConvertTo-Json

try {
    $Response = Invoke-WebRequest -Uri "$BaseUrl/api/categorias" `
        -Method POST `
        -Headers @{
            "Authorization"="Bearer $EditorToken"
            "Content-Type"="application/json"
        } `
        -Body $CategoryBody `
        -UseBasicParsing
    
    $Data = $Response.Content | ConvertFrom-Json
    $CategoryId = $Data.id
    Test-Status 201 $Response.StatusCode "Editor puede crear categoría"
} catch {
    Write-Host "❌ Error: $_" -ForegroundColor Red
    $FailedTests++
}
Write-Host ""

Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Yellow
Write-Host "🔒 PASO 4: Pruebas ADMIN (Eliminar OK)" -ForegroundColor Yellow
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Yellow
Write-Host ""

# Admin elimina categoría
if ($CategoryId) {
    try {
        $Response = Invoke-WebRequest -Uri "$BaseUrl/api/categorias/$CategoryId" `
            -Method DELETE `
            -Headers @{"Authorization"="Bearer $AdminToken"} `
            -UseBasicParsing
        
        Test-Status 200 $Response.StatusCode "Admin puede eliminar categoría"
    } catch {
        Write-Host "❌ Error: $_" -ForegroundColor Red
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
    Write-Host "║     🎉 ¡TODOS LOS TESTS PASARON CORRECTAMENTE! 🎉            ║" -ForegroundColor Green
    Write-Host "║                                                               ║" -ForegroundColor Green
    Write-Host "╚═══════════════════════════════════════════════════════════════╝" -ForegroundColor Green
} else {
    Write-Host "⚠️  Algunos tests fallaron. Revisa la configuración." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Total de tests ejecutados: $TotalTests"
Write-Host ""

