<#
.SYNOPSIS
  Membuat paket ZIP berisi website, siap diunggah ke hosting.

.DESCRIPTION
  Hanya berkas yang dibutuhkan pengunjung yang dimasukkan (index.html, 404.html, css, js, assets,
  robots.txt, sitemap.xml, site.webmanifest). Dokumen, alat bantu, dan berkas uji TIDAK ikut.
  Hasil: dist\website-<tanggal>.zip

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File scripts\buat-paket.ps1
#>
param(
  [string]$Root = (Join-Path (Split-Path -Parent $PSScriptRoot) "frontend")
)

$ErrorActionPreference = 'Stop'
$Root = (Resolve-Path -LiteralPath $Root).Path.TrimEnd('\')
$dist = Join-Path (Split-Path -Parent $Root) 'dist'
$stamp = Get-Date -Format 'yyyyMMdd-HHmm'
$stage = Join-Path $env:TEMP "paket-$stamp"
$zip = Join-Path $dist "website-$stamp.zip"

$files = @('index.html', '404.html', 'robots.txt', 'sitemap.xml', 'site.webmanifest')
$dirs  = @('css', 'js', 'assets')

# Pemeriksaan: semua berkas wajib ada.
$missing = @()
foreach ($f in $files) { if (-not (Test-Path -LiteralPath (Join-Path $Root $f))) { $missing += $f } }
foreach ($d in $dirs)  { if (-not (Test-Path -LiteralPath (Join-Path $Root $d)))  { $missing += "$d\" } }
if ($missing.Count -gt 0) {
  Write-Host "Berkas wajib tidak ditemukan: $($missing -join ', ')" -ForegroundColor Red
  exit 1
}

# Berkas yang dibaca tanpa JavaScript (pratinjau tautan, sitemap, manifest, dll.) harus sudah sesuai dengan
# js\variabel.js. Bila belum, paket tidak dibuat supaya nama atau alamat lama tidak ikut terpublikasi.
$sync = Join-Path $PSScriptRoot 'terapkan-variabel.ps1'
if (Test-Path -LiteralPath $sync) {
  $hasil = & powershell -NoProfile -ExecutionPolicy Bypass -File $sync -Root $Root -Cek 2>&1 | Out-String
  if ($LASTEXITCODE -ne 0) {
    Write-Host "Paket tidak dibuat: berkas statis belum sesuai dengan js\variabel.js." -ForegroundColor Red
    Write-Host $hasil.Trim()
    Write-Host "Jalankan dulu:  powershell -ExecutionPolicy Bypass -File scripts\terapkan-variabel.ps1" -ForegroundColor Yellow
    exit 1
  }
}

if (Test-Path $stage) { Remove-Item -Recurse -Force $stage }
New-Item -ItemType Directory -Path $stage | Out-Null
New-Item -ItemType Directory -Path $dist -Force | Out-Null

foreach ($f in $files) { Copy-Item -LiteralPath (Join-Path $Root $f) -Destination $stage }
foreach ($d in $dirs)  { Copy-Item -LiteralPath (Join-Path $Root $d) -Destination $stage -Recurse }

# Berkas sementara atau tak perlu tidak boleh ikut.
Get-ChildItem -Path $stage -Recurse -Force -Include '*.bak', '*.tmp', 'Thumbs.db', '.DS_Store', '_*' -File |
  Remove-Item -Force -ErrorAction SilentlyContinue

if (Test-Path $zip) { Remove-Item -Force $zip }

# ZIP dibuat berkas demi berkas dengan nama entri berpemisah "/" (standar ZIP). Compress-Archive di
# Windows PowerShell 5.1 menulis "\" sehingga di hosting Linux css\style.css dibaca sebagai satu nama
# berkas di folder utama, bukan css/style.css, dan website tampil tanpa gaya.
# Entri folder kosong (misalnya assets/img/) tidak dibuat; hanya berkas.
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
# Jalur relatif dihitung dari pohon berkasnya sendiri (bukan memotong string awalan): $env:TEMP bisa berupa
# nama pendek 8.3 (RUSTAM~1) sedangkan Get-ChildItem mengembalikan nama panjang, sehingga panjang awalannya beda.
$stageUri = New-Object Uri(((Get-Item -LiteralPath $stage).FullName.TrimEnd('\') + '\'))
$out = [IO.File]::Open($zip, [IO.FileMode]::CreateNew)
try {
  $arc = New-Object IO.Compression.ZipArchive($out, [IO.Compression.ZipArchiveMode]::Create)
  try {
    Get-ChildItem -LiteralPath $stage -Recurse -File | Sort-Object FullName | ForEach-Object {
      $name = [Uri]::UnescapeDataString($stageUri.MakeRelativeUri((New-Object Uri($_.FullName))).ToString())
      [void][IO.Compression.ZipFileExtensions]::CreateEntryFromFile($arc, $_.FullName, $name, [IO.Compression.CompressionLevel]::Optimal)
    }
  } finally { $arc.Dispose() }
} finally { $out.Dispose() }
Remove-Item -Recurse -Force $stage

$size = [math]::Round((Get-Item $zip).Length / 1KB, 1)
Write-Host ""
Write-Host "Paket dibuat:" -ForegroundColor Green
Write-Host "  $zip  ($size KB)"
Write-Host ""
Write-Host "Isi paket (nama persis seperti tersimpan di ZIP):"
$chk = [IO.Compression.ZipFile]::OpenRead($zip)
try {
  $inZip = @($chk.Entries | ForEach-Object { $_.FullName })
  $inZip | ForEach-Object { '  ' + $_ }
} finally { $chk.Dispose() }

# Pemeriksaan: setiap berkas sumber harus ada di ZIP dengan nama relatif yang sama persis (tanpa awalan
# asing, tanpa "\"), dan tidak boleh ada entri lain.
$expected = @()
foreach ($f in $files) { $expected += $f }
foreach ($d in $dirs) {
  $base = (Get-Item -LiteralPath (Join-Path $Root $d)).FullName.TrimEnd('\') + '\'
  Get-ChildItem -LiteralPath (Join-Path $Root $d) -Recurse -File -Force |
    Where-Object { $_.Name -notmatch '^(_.*|Thumbs\.db|\.DS_Store|.*\.(bak|tmp))$' } |
    ForEach-Object { $expected += ($d + '/' + $_.FullName.Substring($base.Length).Replace('\', '/')) }
}
$salah = @($inZip | Where-Object { $expected -cnotcontains $_ }) + @($expected | Where-Object { $inZip -cnotcontains $_ })
if ($salah.Count -gt 0) {
  Write-Host ""
  Write-Host "GAGAL: isi ZIP tidak sama dengan berkas sumber. Paket ini TIDAK boleh dipakai." -ForegroundColor Red
  $salah | ForEach-Object { Write-Host "  tidak cocok: $_" -ForegroundColor Red }
  # Paket yang salah dihapus agar tidak terunggah tanpa sengaja.
  Remove-Item -LiteralPath $zip -Force -ErrorAction SilentlyContinue
  Write-Host "Paket yang salah sudah dihapus. Jalankan ulang setelah masalahnya diperbaiki." -ForegroundColor Red
  exit 1
}
Write-Host ""
Write-Host "Langkah berikutnya: unggah ISI paket ini ke hosting (lihat README.md bagian 'Cara mempublikasikan')." -ForegroundColor Yellow
