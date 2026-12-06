$ErrorActionPreference = 'Stop'
$port = 5173
$root = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot 'www'))
$docsUrl = "http://localhost:$port/3d-docs/"
$types = @{
    '.html' = 'text/html; charset=utf-8'
    '.js' = 'text/javascript; charset=utf-8'
    '.mjs' = 'text/javascript; charset=utf-8'
    '.css' = 'text/css; charset=utf-8'
    '.json' = 'application/json; charset=utf-8'
    '.txt' = 'text/plain; charset=utf-8'
    '.xml' = 'application/xml; charset=utf-8'
    '.svg' = 'image/svg+xml'
    '.png' = 'image/png'
    '.jpg' = 'image/jpeg'
    '.gif' = 'image/gif'
    '.ico' = 'image/x-icon'
    '.woff' = 'font/woff'
    '.woff2' = 'font/woff2'
    '.ttf' = 'font/ttf'
}

function Find-File([string] $path) {
    $full = [IO.Path]::GetFullPath((Join-Path $root $path.TrimStart('/')))
    if (-not $full.StartsWith($root + '\', [StringComparison]::OrdinalIgnoreCase)) { return $null }
    foreach ($candidate in $full, "$full.html", (Join-Path $full 'index.html')) {
        if (Test-Path -LiteralPath $candidate -PathType Leaf) { return $candidate }
    }
    return $null
}

$busy = $false
try {
    [Net.Sockets.TcpClient]::new('localhost', $port).Close()
    $busy = $true
} catch {}
if ($busy) {
    Write-Host "포트 $port 에 이미 서버가 떠 있어 브라우저만 엽니다. 다른 프로그램이 쓰고 있다면 그 프로그램을 끄고 다시 실행하세요."
    Start-Process $docsUrl
    return
}

$listener = [Net.HttpListener]::new()
$listener.Prefixes.Add("http://localhost:$port/")
$listener.Start()
Write-Host "3d-docs 문서: $docsUrl"
Write-Host "Javadoc: http://localhost:$port/javadoc/"
Write-Host '끄려면 이 창을 닫으세요.'
Start-Process $docsUrl
try {
    while ($true) {
        $task = $listener.GetContextAsync()
        while (-not $task.Wait(500)) {}
        $raw = $task.Result.Request.Url.AbsolutePath
        $response = $task.Result.Response
        try {
            $path = [Uri]::UnescapeDataString($raw)
            $file = Find-File $path
            if ($path -eq '/') {
                $response.Redirect($docsUrl)
            } elseif ($file -and $file.EndsWith('\index.html') -and -not $path.EndsWith('/') -and -not $path.EndsWith('.html')) {
                $response.Redirect("$raw/")
            } else {
                if (-not $file) {
                    $response.StatusCode = 404
                    $file = Find-File '/3d-docs/404.html'
                }
                if ($file) {
                    $bytes = [IO.File]::ReadAllBytes($file)
                    $type = $types[[IO.Path]::GetExtension($file)]
                    $response.ContentType = if ($type) { $type } else { 'application/octet-stream' }
                    $response.AddHeader('Cache-Control', 'no-cache')
                    $response.ContentLength64 = $bytes.Length
                    $response.OutputStream.Write($bytes, 0, $bytes.Length)
                }
            }
        } catch {}
        try { $response.Close() } catch {}
    }
} finally {
    $listener.Stop()
}
