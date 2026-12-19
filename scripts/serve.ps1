<#
.SYNOPSIS
  Server lokal sederhana untuk melihat website (tanpa Node.js / Python).

.DESCRIPTION
  Menyajikan isi folder proyek lewat http://localhost:<port>/ memakai PowerShell bawaan Windows.
  Hanya menerima koneksi dari komputer ini. Tekan Ctrl+C di jendela ini untuk berhenti.

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File scripts\serve.ps1
  powershell -ExecutionPolicy Bypass -File scripts\serve.ps1 -Port 9000 -Open
#>
param(
  [int]$Port = 8080,
  [string]$Root = (Join-Path (Split-Path -Parent $PSScriptRoot) "frontend"),
  [switch]$Open
)

$ErrorActionPreference = 'Stop'
# Get-Item.FullName mengembalikan nama panjang. Resolve-Path mempertahankan nama pendek 8.3 (C:\Users\RUSTAM~1\...),
# padahal GetFullPath di bawah memberi nama panjang, sehingga perbandingan awalan gagal dan semua berkas ditolak 403.
$Root = (Get-Item -LiteralPath $Root).FullName.TrimEnd('\')

$mime = @{
  '.html' = 'text/html; charset=utf-8';  '.htm' = 'text/html; charset=utf-8'
  '.css'  = 'text/css; charset=utf-8';   '.js'  = 'text/javascript; charset=utf-8'
  '.json' = 'application/json; charset=utf-8'; '.webmanifest' = 'application/manifest+json; charset=utf-8'
  '.svg'  = 'image/svg+xml';             '.png' = 'image/png'
  '.jpg'  = 'image/jpeg';                '.jpeg' = 'image/jpeg'
  '.webp' = 'image/webp';                '.gif' = 'image/gif'; '.ico' = 'image/x-icon'
  '.pdf'  = 'application/pdf';           '.txt' = 'text/plain; charset=utf-8'
  '.md'   = 'text/plain; charset=utf-8'
  '.xml'  = 'application/xml; charset=utf-8'; '.woff2' = 'font/woff2'
}

# Coba port yang diminta, lalu naik satu per satu (sampai 10 port) bila sedang dipakai program lain.
# Rentang 8080-8090 diizinkan oleh API formulir (ALLOWED_ORIGINS), jadi formulir tetap bisa mengirim pesan.
$listener = $null
$prefix = $null
$lastError = $null
for ($try = $Port; $try -le ($Port + 10); $try++) {
  $l = New-Object System.Net.HttpListener
  $l.Prefixes.Add("http://localhost:$try/")
  try {
    $l.Start()
    $listener = $l
    $prefix = "http://localhost:$try/"
    if ($try -ne $Port) { Write-Host "  Port $Port sedang dipakai program lain, memakai port $try." -ForegroundColor Yellow }
    break
  } catch {
    $lastError = $_.Exception.Message
    $l.Close()
  }
}

if (-not $listener) {
  Write-Host ""
  Write-Host "Gagal memulai server (port $Port sampai $($Port + 10) semuanya terpakai)." -ForegroundColor Red
  Write-Host "Rincian: $lastError" -ForegroundColor DarkGray
  exit 1
}

Write-Host ""
Write-Host "  Website berjalan di:  $prefix" -ForegroundColor Green
Write-Host "  Folder             :  $Root"
Write-Host "  Berhenti           :  tekan Ctrl+C"
Write-Host ""

if ($Open) { Start-Process $prefix }

function Send-Text($ctx, [int]$code, [string]$text) {
  $bytes = [Text.Encoding]::UTF8.GetBytes($text)
  $ctx.Response.StatusCode = $code
  $ctx.Response.ContentType = 'text/plain; charset=utf-8'
  $ctx.Response.ContentLength64 = $bytes.Length
  $ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length)
}

try {
  while ($listener.IsListening) {
    $ctx = $listener.GetContext()
    $req = $ctx.Request
    $res = $ctx.Response
    $status = 200
    $info = ''
    try {
      if ($req.HttpMethod -ne 'GET' -and $req.HttpMethod -ne 'HEAD') {
        $status = 405
        Send-Text $ctx 405 'Method Not Allowed'
      } else {
        $rel = [Uri]::UnescapeDataString($req.Url.AbsolutePath).TrimStart('/')
        if ($rel -eq '') { $rel = 'index.html' }
        $rel = $rel -replace '/', '\'
        $full = [IO.Path]::GetFullPath((Join-Path $Root $rel))

        # Cegah akses di luar folder proyek (path traversal) dan folder alat bantu.
        $inRoot = $full.StartsWith($Root + '\', [StringComparison]::OrdinalIgnoreCase) -or $full -eq $Root
        $hidden = $full.StartsWith((Join-Path $Root 'tools') + '\', [StringComparison]::OrdinalIgnoreCase)

        if (-not $inRoot -or $hidden) {
          $status = 403
          Send-Text $ctx 403 '403 Forbidden'
        } else {
          if (Test-Path -LiteralPath $full -PathType Container) { $full = Join-Path $full 'index.html' }
          if (-not (Test-Path -LiteralPath $full -PathType Leaf)) {
            $status = 404
            $page = Join-Path $Root '404.html'
            if (Test-Path -LiteralPath $page -PathType Leaf) {
              $bytes = [IO.File]::ReadAllBytes($page)
              $res.StatusCode = 404
              $res.ContentType = 'text/html; charset=utf-8'
              $res.ContentLength64 = $bytes.Length
              $res.OutputStream.Write($bytes, 0, $bytes.Length)
            } else {
              Send-Text $ctx 404 '404 Not Found'
            }
          } else {
            $ext = [IO.Path]::GetExtension($full).ToLowerInvariant()
            $type = $mime[$ext]
            if (-not $type) { $type = 'application/octet-stream' }
            $bytes = [IO.File]::ReadAllBytes($full)
            $res.StatusCode = 200
            $res.ContentType = $type
            $res.ContentLength64 = $bytes.Length
            $res.Headers.Add('Cache-Control', 'no-cache')          # selalu ambil versi terbaru saat mengedit
            $res.Headers.Add('X-Content-Type-Options', 'nosniff')
            if ($req.HttpMethod -ne 'HEAD') { $res.OutputStream.Write($bytes, 0, $bytes.Length) }
          }
        }
      }
    } catch {
      $status = 500
      $info = $_.Exception.Message
      try { Send-Text $ctx 500 '500 Internal Server Error' } catch { }
    } finally {
      try { $res.OutputStream.Close() } catch { }
      $color = if ($status -ge 500) { 'Red' } elseif ($status -ge 400) { 'Yellow' } else { 'DarkGray' }
      Write-Host ("{0}  {1}  {2}  {3} {4}" -f (Get-Date -Format 'HH:mm:ss'), $status, $req.HttpMethod, $req.Url.AbsolutePath, $info) -ForegroundColor $color
    }
  }
} finally {
  $listener.Stop()
  $listener.Close()
  Write-Host "Server dihentikan."
}
