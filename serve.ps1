# Servidor HTTP local para La Arboleda
# Ejecuta: PowerShell -ExecutionPolicy Bypass -File serve.ps1
# o doble clic en serve.bat

$port = 8765
$root = $PSScriptRoot

$mime = @{
    '.html' = 'text/html; charset=utf-8'
    '.htm'  = 'text/html; charset=utf-8'
    '.css'  = 'text/css; charset=utf-8'
    '.js'   = 'application/javascript; charset=utf-8'
    '.json' = 'application/json; charset=utf-8'
    '.png'  = 'image/png'
    '.jpg'  = 'image/jpeg'
    '.jpeg' = 'image/jpeg'
    '.gif'  = 'image/gif'
    '.svg'  = 'image/svg+xml'
    '.ico'  = 'image/x-icon'
    '.woff' = 'font/woff'
    '.woff2'= 'font/woff2'
    '.ttf'  = 'font/ttf'
    '.txt'  = 'text/plain; charset=utf-8'
    '.map'  = 'application/json'
}

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$port/")
$listener.Prefixes.Add("http://127.0.0.1:$port/")

try {
    $listener.Start()
} catch {
    Write-Host ""
    Write-Host "  ERROR: no pude abrir el puerto $port" -ForegroundColor Red
    Write-Host "  Tip: cerrá la app que lo esté usando o cambiá `$port en este archivo." -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Presioná Enter para cerrar..."
    [void][Console]::ReadLine()
    exit 1
}

Write-Host ""
Write-Host "  ============================================" -ForegroundColor Green
Write-Host "  La Arboleda - servidor local activo" -ForegroundColor Green
Write-Host "  ============================================" -ForegroundColor Green
Write-Host ""
Write-Host "  Abrí en tu navegador:" -ForegroundColor Cyan
Write-Host "  http://localhost:$port/" -ForegroundColor White
Write-Host ""
Write-Host "  Cerrá esta ventana o Ctrl+C para detener." -ForegroundColor Gray
Write-Host ""

# Abre el navegador automáticamente
Start-Process "http://localhost:$port/"

while ($listener.IsListening) {
    try {
        $context = $listener.GetContext()
        $request = $context.Request
        $response = $context.Response

        $localPath = $request.Url.LocalPath
        if ($localPath -eq '/') { $localPath = '/index.html' }
        # Soportar /especies sin .html
        if ($localPath -eq '/especies') { $localPath = '/especies.html' }

        $filePath = Join-Path $root ($localPath.TrimStart('/').Replace('/', '\'))

        if (Test-Path $filePath -PathType Leaf) {
            $ext = [System.IO.Path]::GetExtension($filePath).ToLower()
            $contentType = $mime[$ext]
            if (-not $contentType) { $contentType = 'application/octet-stream' }

            $bytes = [System.IO.File]::ReadAllBytes($filePath)
            $response.ContentType = $contentType
            $response.ContentLength64 = $bytes.Length
            $response.StatusCode = 200
            $response.OutputStream.Write($bytes, 0, $bytes.Length)
            Write-Host "  200  $localPath" -ForegroundColor DarkGray
        } else {
            $response.StatusCode = 404
            $msg = [System.Text.Encoding]::UTF8.GetBytes("404 Not Found: $localPath")
            $response.ContentType = 'text/plain; charset=utf-8'
            $response.OutputStream.Write($msg, 0, $msg.Length)
            Write-Host "  404  $localPath" -ForegroundColor Yellow
        }

        $response.OutputStream.Close()
    } catch {
        Write-Host "  Error: $_" -ForegroundColor Red
    }
}
