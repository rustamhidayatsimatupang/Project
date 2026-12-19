<#
.SYNOPSIS
  Menyelaraskan berkas statis dengan js\variabel.js.

.DESCRIPTION
  Sebagian besar website membaca js\variabel.js langsung di browser. Tetapi beberapa berkas dibaca TANPA
  JavaScript (pratinjau tautan di WhatsApp/LinkedIn, mesin pencari, ponsel, hosting), sehingga harus berisi
  nilai yang sama. Skrip ini menulis ulang bagian itu dari js\variabel.js:

    index.html        judul, deskripsi, canonical, hreflang, og:site_name/title/description/url/image
    404.html          judul halaman (ID dan EN)
    robots.txt        alamat sitemap
    sitemap.xml       alamat halaman dan hreflang
    site.webmanifest  name, short_name, description
    assets\logo.svg   judul logo

  Skrip mengenali baris dari bentuknya (bukan dari nilai lama), jadi aman dijalankan berulang kali.
  Bila ada baris yang tidak ditemukan, skrip berhenti dengan pesan dan TIDAK mengubah berkas itu.

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File scripts\terapkan-variabel.ps1
  powershell -ExecutionPolicy Bypass -File scripts\terapkan-variabel.ps1 -Cek     (hanya memeriksa, tidak menulis)
#>
param(
  [string]$Root = (Join-Path (Split-Path -Parent $PSScriptRoot) "frontend"),
  [switch]$Cek
)

$ErrorActionPreference = 'Stop'
$Root = (Get-Item -LiteralPath $Root).FullName.TrimEnd('\')
$utf8 = New-Object Text.UTF8Encoding($false)

# ---------- 1. Baca js\variabel.js dengan mengevaluasi hanya objek literalnya (tanpa menjalankan JavaScript) ----------
$vf = Join-Path $Root 'js\variabel.js'
if (-not (Test-Path -LiteralPath $vf)) { Write-Host "js\variabel.js tidak ditemukan di $Root" -ForegroundColor Red; exit 1 }
$src = [IO.File]::ReadAllText($vf, $utf8)
$V = @{}
# Nilai teks: nama: "isi",   (hanya yang berbentuk satu baris dan bertipe teks)
foreach ($m in [regex]::Matches($src, '(?m)^\s*([A-Za-z]\w*)\s*:\s*"((?:[^"\\]|\\.)*)"\s*,?\s*(?://.*)?$')) {
  $V[$m.Groups[1].Value] = [regex]::Replace($m.Groups[2].Value, '\\(.)', '$1')
}
# Angka: year: 2009,
foreach ($m in [regex]::Matches($src, '(?m)^\s*([A-Za-z]\w*)\s*:\s*(\d+)\s*,?\s*(?://.*)?$')) { $V[$m.Groups[1].Value] = $m.Groups[2].Value }

# Nilai benar/salah: autoLogoColor: true,
foreach ($m in [regex]::Matches($src, '(?m)^[ \t]*([A-Za-z]\w*)[ \t]*:[ \t]*(true|false)[ \t]*,?[ \t]*(?://[^\r\n]*)?\r?$')) { $V[$m.Groups[1].Value] = $m.Groups[2].Value }

$wajib = 'name', 'brand', 'short', 'year', 'city', 'sloganId', 'sloganAccentId', 'sloganEn', 'sloganAccentEn', 'descId', 'descEn', 'website'
$kurang = @($wajib | Where-Object { -not $V.ContainsKey($_) -or [string]::IsNullOrWhiteSpace($V[$_]) })
if ($kurang.Count -gt 0) { Write-Host ("Variabel wajib kosong atau tidak terbaca di js\variabel.js: " + ($kurang -join ', ')) -ForegroundColor Red; exit 1 }
if ($V['website'] -notmatch '^https?://[^\s"<>]+/$') { Write-Host "website harus diawali http:// atau https:// dan diakhiri /  (sekarang: $($V['website']))" -ForegroundColor Red; exit 1 }
if ($V['year'] -notmatch '^\d{4}$') { Write-Host "year harus 4 digit (sekarang: $($V['year']))" -ForegroundColor Red; exit 1 }

# ----- Warna merek: harus #rrggbb, dan pasangan teks/latar harus terbaca (WCAG AA) -----
$warnaWajib = 'colorPrimary', 'colorPrimaryDeep', 'colorPrimaryMid', 'colorPrimarySoft', 'colorAccent', 'colorAccentDark', 'colorAccentPale', 'colorAccentInk', 'colorPrimaryGlow', 'colorPrimaryDim', 'colorPrimaryBright', 'colorAccentLight', 'colorAccentBorder', 'colorAccentDeep', 'colorSky', 'colorSkyFar', 'colorWindow', 'colorText', 'colorMuted', 'colorLine', 'colorSurfaceAlt', 'colorFocus', 'colorDanger', 'colorDangerBg', 'colorDangerBorder', 'colorSuccess', 'colorSuccessBg', 'colorSuccessBorder', 'colorWhatsapp', 'colorWhatsappDark'
foreach ($k in $warnaWajib) {
  if (-not $V.ContainsKey($k)) { Write-Host "Variabel warna '$k' tidak ditemukan di js\variabel.js" -ForegroundColor Red; exit 1 }
  if ($V[$k] -notmatch '^#[0-9a-fA-F]{6}$') { Write-Host "$k harus berbentuk #rrggbb (6 digit), sekarang: '$($V[$k])'" -ForegroundColor Red; exit 1 }
  $V[$k] = $V[$k].ToLower()
}
function Rgb([string]$h) { @([Convert]::ToInt32($h.Substring(1, 2), 16), [Convert]::ToInt32($h.Substring(3, 2), 16), [Convert]::ToInt32($h.Substring(5, 2), 16)) }
function Lum([string]$h) { $c = Rgb $h | ForEach-Object { $v = $_ / 255.0; if ($v -le 0.03928) { $v / 12.92 } else { [Math]::Pow(($v + 0.055) / 1.055, 2.4) } }; 0.2126 * $c[0] + 0.7152 * $c[1] + 0.0722 * $c[2] }
function Kontras([string]$a, [string]$b) { $l1 = Lum $a; $l2 = Lum $b; ([Math]::Max($l1, $l2) + 0.05) / ([Math]::Min($l1, $l2) + 0.05) }
$pasangan = @(
  @{ n = 'colorAccentInk (teks aksen) di atas putih';              a = $V['colorAccentInk']; b = '#ffffff';             min = 4.5 },
  @{ n = 'colorAccentInk (teks aksen) di atas abu muda #f3f6fb';   a = $V['colorAccentInk']; b = '#f3f6fb';             min = 4.5 },
  @{ n = 'colorPrimary (teks) di atas colorAccent (tombol)';       a = $V['colorPrimary'];   b = $V['colorAccent'];     min = 4.5 },
  @{ n = 'colorPrimary (teks) di atas colorAccentDark (tombol disorot)'; a = $V['colorPrimary']; b = $V['colorAccentDark']; min = 4.5 },
  @{ n = 'colorAccent (teks/ikon) di atas colorPrimary';           a = $V['colorAccent'];    b = $V['colorPrimary'];    min = 4.5 },
  @{ n = 'colorAccent di atas colorPrimaryDeep';                   a = $V['colorAccent'];    b = $V['colorPrimaryDeep']; min = 4.5 },
  @{ n = 'putih di atas colorPrimary (footer, bagian gelap)';      a = '#ffffff';            b = $V['colorPrimary'];    min = 4.5 },
  @{ n = 'putih di atas colorPrimaryMid (inisial tim)';            a = '#ffffff';            b = $V['colorPrimaryMid']; min = 4.5 },
  @{ n = 'colorPrimary (teks) di atas putih';                      a = $V['colorPrimary'];   b = '#ffffff';             min = 4.5 },
  @{ n = 'colorAccentDeep (teks pita contoh) di atas colorAccentPale'; a = $V['colorAccentDeep']; b = $V['colorAccentPale']; min = 4.5 },
  @{ n = 'putih di atas colorPrimaryBright (inisial tim)';        a = '#ffffff';            b = $V['colorPrimaryBright']; min = 4.5 },
  @{ n = 'colorAccentLight (garis fokus) di atas colorPrimary';  a = $V['colorAccentLight']; b = $V['colorPrimary']; min = 3.0 },
  @{ n = 'colorText (teks isi) di atas putih';                     a = $V['colorText'];      b = '#ffffff';             min = 4.5 },
  @{ n = 'colorText (teks isi) di atas colorSurfaceAlt';           a = $V['colorText'];      b = $V['colorSurfaceAlt']; min = 4.5 },
  @{ n = 'colorMuted (teks pelengkap) di atas putih';              a = $V['colorMuted'];     b = '#ffffff';             min = 4.5 },
  @{ n = 'colorMuted (teks pelengkap) di atas colorSurfaceAlt';    a = $V['colorMuted'];     b = $V['colorSurfaceAlt']; min = 4.5 },
  @{ n = 'colorPrimary (judul) di atas colorSurfaceAlt';           a = $V['colorPrimary'];   b = $V['colorSurfaceAlt']; min = 4.5 },
  @{ n = 'colorAccentInk (teks aksen) di atas colorSurfaceAlt';    a = $V['colorAccentInk']; b = $V['colorSurfaceAlt']; min = 4.5 },
  @{ n = 'colorDanger (teks galat) di atas putih';                 a = $V['colorDanger'];    b = '#ffffff';             min = 4.5 },
  @{ n = 'colorDanger (pesan gagal) di atas colorDangerBg';        a = $V['colorDanger'];    b = $V['colorDangerBg'];   min = 4.5 },
  @{ n = 'colorSuccess (pesan berhasil) di atas colorSuccessBg';   a = $V['colorSuccess'];   b = $V['colorSuccessBg'];  min = 4.5 },
  @{ n = 'colorFocus (garis fokus) di atas putih';                 a = $V['colorFocus'];     b = '#ffffff';             min = 3.0 },
  @{ n = 'putih di atas colorWhatsapp (tombol WhatsApp)';          a = '#ffffff';            b = $V['colorWhatsapp'];   min = 4.5 },
  @{ n = 'putih di atas colorWhatsappDark (tombol disorot)';       a = '#ffffff';            b = $V['colorWhatsappDark']; min = 4.5 }
)
$buruk = @()
foreach ($p in $pasangan) { $r = Kontras $p.a $p.b; if ($r -lt $p.min) { $buruk += ('  {0}: {1:N2} banding 1 (minimal {2})' -f $p.n, $r, $p.min) } }
if ($buruk.Count -gt 0) {
  Write-Host "Warna ditolak karena teks menjadi sulit dibaca (standar WCAG AA):" -ForegroundColor Red
  $buruk | ForEach-Object { Write-Host $_ -ForegroundColor Red }
  Write-Host "Ubah warna di js\variabel.js. Tidak ada berkas yang diubah." -ForegroundColor Yellow
  exit 1
}

# ----- Tampilan dan data umum: dicek bentuknya supaya salah ketik tidak merusak CSS atau berkas lain -----
foreach ($k in 'fontFamily', 'radius', 'countryCode', 'schemaType', 'ogImage') {
  if (-not $V.ContainsKey($k) -or [string]::IsNullOrWhiteSpace($V[$k])) { Write-Host "Variabel '$k' tidak ditemukan atau kosong di js\variabel.js" -ForegroundColor Red; exit 1 }
}
if ($V['radius'] -notmatch '^\d{1,3}(\.\d+)?(px|rem|em)$') { Write-Host "radius harus berbentuk angka+satuan, mis. 16px atau 1rem (sekarang: '$($V['radius'])')" -ForegroundColor Red; exit 1 }
if ($V['fontFamily'] -match '[;{}<>"\\\r\n]|/\*|\*/') { Write-Host "fontFamily tidak boleh memuat ; { } < > tanda kutip ganda, garis miring terbalik, atau komentar. Nama font berspasi ditulis dengan kutip tunggal '...'  (sekarang: '$($V['fontFamily'])')" -ForegroundColor Red; exit 1 }
if ($V['countryCode'] -cnotmatch '^[A-Z]{2}$') { Write-Host "countryCode harus 2 huruf besar, mis. ID, MY, SG (sekarang: '$($V['countryCode'])')" -ForegroundColor Red; exit 1 }
if ($V['schemaType'] -notmatch '^[A-Za-z]+$') { Write-Host "schemaType harus berupa kata tanpa spasi, mis. Organization (sekarang: '$($V['schemaType'])')" -ForegroundColor Red; exit 1 }
if ($V['ogImage'] -notmatch '^[\w./-]+$' -or $V['ogImage'].StartsWith('/') -or $V['ogImage'].Contains('..')) { Write-Host "ogImage harus alamat relatif seperti assets/og-image.png, tanpa spasi, tanpa awalan / dan tanpa .. (sekarang: '$($V['ogImage'])')" -ForegroundColor Red; exit 1 }
if (-not (Test-Path -LiteralPath (Join-Path $Root ($V['ogImage'] -replace '/', '\')))) { Write-Host "Peringatan: berkas ogImage '$($V['ogImage'])' belum ada di folder website (pratinjau tautan tidak akan bergambar)." -ForegroundColor Yellow }
foreach ($k in 'containerWidth', 'headerHeight') {
  if (-not $V.ContainsKey($k) -or $V[$k] -notmatch '^\d{2,4}px$') { Write-Host "$k harus berbentuk angka+px, mis. 1160px (sekarang: '$($V[$k])')" -ForegroundColor Red; exit 1 }
}
if ([int]($V['containerWidth'] -replace 'px', '') -lt 600 -or [int]($V['containerWidth'] -replace 'px', '') -gt 2000) { Write-Host "containerWidth harus antara 600px dan 2000px (sekarang: '$($V['containerWidth'])')" -ForegroundColor Red; exit 1 }
if ([int]($V['headerHeight'] -replace 'px', '') -lt 48 -or [int]($V['headerHeight'] -replace 'px', '') -gt 120) { Write-Host "headerHeight harus antara 48px dan 120px (sekarang: '$($V['headerHeight'])')" -ForegroundColor Red; exit 1 }
if ($V.ContainsKey('formMessageMinLength') -and ([int]$V['formMessageMinLength'] -lt 0 -or [int]$V['formMessageMinLength'] -gt 200)) { Write-Host "formMessageMinLength harus antara 0 dan 200 (sekarang: '$($V['formMessageMinLength'])')" -ForegroundColor Red; exit 1 }
foreach ($k in 'logoFile', 'faviconFile') {
  if (-not $V.ContainsKey($k) -or $V[$k] -notmatch '^[\w./-]+\.(svg|png|ico|jpg|jpeg|webp)$' -or $V[$k].StartsWith('/') -or $V[$k].Contains('..')) { Write-Host "$k harus alamat relatif berekstensi svg/png/ico/jpg/webp, tanpa spasi, tanpa awalan / dan tanpa .. (sekarang: '$($V[$k])')" -ForegroundColor Red; exit 1 }
  if (-not (Test-Path -LiteralPath (Join-Path $Root ($V[$k] -replace '/', '\')))) { Write-Host "Berkas $k '$($V[$k])' tidak ada di folder website." -ForegroundColor Red; exit 1 }
}
if ($V['sitemapChangefreq'] -cnotin 'always', 'hourly', 'daily', 'weekly', 'monthly', 'yearly', 'never') { Write-Host "sitemapChangefreq harus salah satu dari always, hourly, daily, weekly, monthly, yearly, never (sekarang: '$($V['sitemapChangefreq'])')" -ForegroundColor Red; exit 1 }
if ($V['sitemapPriority'] -notmatch '^(0(\.\d)?|1(\.0)?)$') { Write-Host "sitemapPriority harus antara 0.0 dan 1.0 (sekarang: '$($V['sitemapPriority'])')" -ForegroundColor Red; exit 1 }
foreach ($k in 'localeId', 'localeEn') { if ($V.ContainsKey($k) -and $V[$k] -cnotmatch '^[a-z]{2,3}(-[A-Za-z0-9]{2,8})*$') { Write-Host "$k harus berbentuk kode bahasa seperti id-ID atau en-GB (sekarang: '$($V[$k])')" -ForegroundColor Red; exit 1 } }
foreach ($k in 'ogLocaleId', 'ogLocaleEn') { if ($V.ContainsKey($k) -and $V[$k] -cnotmatch '^[a-z]{2,3}_[A-Z]{2}$') { Write-Host "$k harus berbentuk seperti id_ID atau en_US, dengan garis bawah (sekarang: '$($V[$k])')" -ForegroundColor Red; exit 1 } }
$ogLocaleId = if ($V.ContainsKey('ogLocaleId')) { $V['ogLocaleId'] } else { 'id_ID' }
$autoLogo = -not ($V.ContainsKey('autoLogoColor') -and $V['autoLogoColor'] -eq 'false')

# Penanda {name} {city} {year} {short} {brand} di dalam deskripsi
function Expand([string]$s) { [regex]::Replace($s, '\{(\w+)\}', { param($m) $k = $m.Groups[1].Value; if ($V.ContainsKey($k)) { $V[$k] } else { $m.Value } }) }
# Tanda pisah (em dash) ditulis lewat kode karakter. Windows PowerShell 5.1 membaca berkas tanpa BOM sebagai
# ANSI, sehingga "—" yang diketik langsung merusak sintaks skrip ini.
$dash = [string][char]0x2014
$title = (Expand $V['name']) + " $dash " + (Expand $V['sloganId']) + ' ' + (Expand $V['sloganAccentId'])
$descId = Expand $V['descId']
$web = $V['website']

function HtmlAttr([string]$s) { $s.Replace('&', '&amp;').Replace('"', '&quot;').Replace('<', '&lt;').Replace('>', '&gt;') }
function HtmlText([string]$s) { $s.Replace('&', '&amp;').Replace('<', '&lt;').Replace('>', '&gt;') }
function XmlText([string]$s) { HtmlText $s }
function JsonStr([string]$s) { $s.Replace('\', '\\').Replace('"', '\"') }

function JsStr([string]$s) { $s.Replace('\', '\\').Replace("'", "\'") }
function FaviconMime([string]$p) {
  switch -Regex ($p) { '\.svg$' { 'image/svg+xml' } '\.png$' { 'image/png' } '\.ico$' { 'image/x-icon' } '\.(jpe?g)$' { 'image/jpeg' } '\.webp$' { 'image/webp' } default { 'image/png' } }
}
$allowIndex = -not ($V.ContainsKey('allowIndexing') -and $V['allowIndexing'] -eq 'false')
# Isi blok warna merek untuk css/style.css ("css") dan 404.html ("404"), diambil dari js\variabel.js.
function RgbCsv([string]$h) { (Rgb $h) -join ', ' }
# Font ditulis dengan kutip tunggal di variabel.js; di CSS dipakai kutip ganda (sama seperti aslinya).
function FontCss([string]$s) { $s.Replace("'", '"') }
function BlokMerek([string]$jenis) {
  if ($jenis -eq '404') {
    $pad = '      '
    $baris = @("--navy-800: $($V['colorPrimary']);", "--navy-750: $($V['colorPrimaryGlow']);", "--amber-500: $($V['colorAccent']);",
               "--amber-600: $($V['colorAccentDark']);", "--amber-300: $($V['colorAccentLight']);", "--amber-500-rgb: $(RgbCsv $V['colorAccent']);",
               "--f-family: $(FontCss $V['fontFamily']);")
  } else {
    $pad = '  '
    $baris = @(
      "--navy-900: $($V['colorPrimaryDeep']);", "--navy-800: $($V['colorPrimary']);", "--navy-700: $($V['colorPrimaryMid']);", "--navy-600: $($V['colorPrimarySoft']);",
      "--amber-500: $($V['colorAccent']);", "--amber-600: $($V['colorAccentDark']);", "--amber-100: $($V['colorAccentPale']);", "--accent-ink: $($V['colorAccentInk']);",
      "--amber-300: $($V['colorAccentLight']);", "--amber-200: $($V['colorAccentBorder']);", "--amber-900: $($V['colorAccentDeep']);",
      "--navy-750: $($V['colorPrimaryGlow']);", "--navy-850: $($V['colorPrimaryDim']);", "--navy-650: $($V['colorPrimaryBright']);",
      "--art-sky: $($V['colorSky']);", "--art-far: $($V['colorSkyFar']);", "--art-window: $($V['colorWindow']);",
      "--navy-800-rgb: $(RgbCsv $V['colorPrimary']);", "--amber-500-rgb: $(RgbCsv $V['colorAccent']);", "--navy-600-rgb: $(RgbCsv $V['colorPrimarySoft']);",
      "--c-text: $($V['colorText']);", "--c-muted: $($V['colorMuted']);", "--c-line: $($V['colorLine']);", "--c-surface-alt: $($V['colorSurfaceAlt']);",
      "--r-card: $($V['radius']);", "--f-family: $(FontCss $V['fontFamily']);",
      "--c-focus: $($V['colorFocus']);", "--c-focus-rgb: $(RgbCsv $V['colorFocus']);",
      "--c-danger: $($V['colorDanger']);", "--c-danger-bg: $($V['colorDangerBg']);", "--c-danger-border: $($V['colorDangerBorder']);",
      "--c-success: $($V['colorSuccess']);", "--c-success-bg: $($V['colorSuccessBg']);", "--c-success-border: $($V['colorSuccessBorder']);",
      "--c-wa: $($V['colorWhatsapp']);", "--c-wa-dark: $($V['colorWhatsappDark']);",
      "--l-container: $($V['containerWidth']);", "--l-header: $($V['headerHeight']);"
    )
  }
  ($baris | ForEach-Object { $pad + $_ }) -join "`n"
}
# ---------- 2. Aturan penulisan ulang: (berkas, pola baris, pengganti) ----------
$aturan = @(
  # index.html
  @{ f = 'index.html'; label = '<title>';            re = '(?m)^([ \t]*)<title>.*</title>[ \t]*$';                                   to = { param($m) $m.Groups[1].Value + '<title>' + (HtmlText $title) + '</title>' } },
  @{ f = 'index.html'; label = 'meta description';   re = '(?m)^([ \t]*)<meta name="description" content=".*">[ \t]*$';               to = { param($m) $m.Groups[1].Value + '<meta name="description" content="' + (HtmlAttr $descId) + '">' } },
  @{ f = 'index.html'; label = 'canonical';          re = '(?m)^([ \t]*)<link rel="canonical" href=".*">[ \t]*$';                     to = { param($m) $m.Groups[1].Value + '<link rel="canonical" href="' + (HtmlAttr $web) + '">' } },
  @{ f = 'index.html'; label = 'hreflang id';        re = '(?m)^([ \t]*)<link rel="alternate" hreflang="id" href=".*">[ \t]*$';       to = { param($m) $m.Groups[1].Value + '<link rel="alternate" hreflang="id" href="' + (HtmlAttr ($web + '?lang=id')) + '">' } },
  @{ f = 'index.html'; label = 'hreflang en';        re = '(?m)^([ \t]*)<link rel="alternate" hreflang="en" href=".*">[ \t]*$';       to = { param($m) $m.Groups[1].Value + '<link rel="alternate" hreflang="en" href="' + (HtmlAttr ($web + '?lang=en')) + '">' } },
  @{ f = 'index.html'; label = 'hreflang x-default'; re = '(?m)^([ \t]*)<link rel="alternate" hreflang="x-default" href=".*">[ \t]*$'; to = { param($m) $m.Groups[1].Value + '<link rel="alternate" hreflang="x-default" href="' + (HtmlAttr $web) + '">' } },
  @{ f = 'index.html'; label = 'og:locale';          re = '(?m)^([ \t]*)<meta property="og:locale" content=".*">[ \t]*$';              to = { param($m) $m.Groups[1].Value + '<meta property="og:locale" content="' + (HtmlAttr $ogLocaleId) + '">' } },
  @{ f = 'index.html'; label = 'og:site_name';       re = '(?m)^([ \t]*)<meta property="og:site_name" content=".*">[ \t]*$';          to = { param($m) $m.Groups[1].Value + '<meta property="og:site_name" content="' + (HtmlAttr $V['name']) + '">' } },
  @{ f = 'index.html'; label = 'og:title';           re = '(?m)^([ \t]*)<meta property="og:title" content=".*">[ \t]*$';              to = { param($m) $m.Groups[1].Value + '<meta property="og:title" content="' + (HtmlAttr $title) + '">' } },
  @{ f = 'index.html'; label = 'og:description';     re = '(?m)^([ \t]*)<meta property="og:description" content=".*">[ \t]*$';        to = { param($m) $m.Groups[1].Value + '<meta property="og:description" content="' + (HtmlAttr $descId) + '">' } },
  @{ f = 'index.html'; label = 'og:url';             re = '(?m)^([ \t]*)<meta property="og:url" content=".*">[ \t]*$';                to = { param($m) $m.Groups[1].Value + '<meta property="og:url" content="' + (HtmlAttr $web) + '">' } },
  @{ f = 'index.html'; label = 'og:image';           re = '(?m)^([ \t]*)<meta property="og:image" content=".*">[ \t]*$';              to = { param($m) $m.Groups[1].Value + '<meta property="og:image" content="' + (HtmlAttr ($web + $V['ogImage'])) + '">' } },
  # 404.html
  @{ f = '404.html'; label = '<title> (ID)';  re = '(?m)^([ \t]*)<title>.*</title>[ \t]*$';                       to = { param($m) $m.Groups[1].Value + "<title>404 $dash Halaman tidak ditemukan | " + (HtmlText $V['name']) + '</title>' } },
  @{ f = '404.html'; label = 'document.title (EN)'; re = "(?m)^([ \t]*)document\.title = '404 [^\r\n]*';[ \t]*$"; to = { param($m) $m.Groups[1].Value + "document.title = '404 $dash Page not found | " + $V['name'].Replace('\', '\\').Replace("'", "\'") + "';" } },
  # robots.txt
  @{ f = 'robots.txt'; label = 'Sitemap'; re = '(?m)^Sitemap:.*$'; to = { param($m) 'Sitemap: ' + $web + 'sitemap.xml' } },
  # sitemap.xml
  @{ f = 'sitemap.xml'; label = '<loc>';          re = '(?m)^([ \t]*)<loc>.*</loc>[ \t]*$';                                         to = { param($m) $m.Groups[1].Value + '<loc>' + (XmlText $web) + '</loc>' } },
  @{ f = 'sitemap.xml'; label = 'hreflang id';    re = '(?m)^([ \t]*)<xhtml:link rel="alternate" hreflang="id" href=".*"/>[ \t]*$'; to = { param($m) $m.Groups[1].Value + '<xhtml:link rel="alternate" hreflang="id" href="' + (HtmlAttr ($web + '?lang=id')) + '"/>' } },
  @{ f = 'sitemap.xml'; label = 'hreflang en';    re = '(?m)^([ \t]*)<xhtml:link rel="alternate" hreflang="en" href=".*"/>[ \t]*$'; to = { param($m) $m.Groups[1].Value + '<xhtml:link rel="alternate" hreflang="en" href="' + (HtmlAttr ($web + '?lang=en')) + '"/>' } },
  @{ f = 'sitemap.xml'; label = 'hreflang x-default'; re = '(?m)^([ \t]*)<xhtml:link rel="alternate" hreflang="x-default" href=".*"/>[ \t]*$'; to = { param($m) $m.Groups[1].Value + '<xhtml:link rel="alternate" hreflang="x-default" href="' + (HtmlAttr $web) + '"/>' } },
  # site.webmanifest
  @{ f = 'site.webmanifest'; label = 'name';        re = '(?m)^([ \t]*)"name":.*$';        to = { param($m) $m.Groups[1].Value + '"name": "' + (JsonStr $V['name']) + '",' } },
  @{ f = 'site.webmanifest'; label = 'short_name';  re = '(?m)^([ \t]*)"short_name":.*$';  to = { param($m) $m.Groups[1].Value + '"short_name": "' + (JsonStr $V['short']) + '",' } },
  @{ f = 'site.webmanifest'; label = 'description'; re = '(?m)^([ \t]*)"description":.*$'; to = { param($m) $m.Groups[1].Value + '"description": "' + (JsonStr $descId) + '",' } },
  # warna merek
  @{ f = 'css\style.css';  label = 'blok warna merek'; re = '(?s)/\*MEREK-MULAI\*/.*?/\*MEREK-SELESAI\*/'; to = { param($m) '/*MEREK-MULAI*/' + "`n" + (BlokMerek 'css') + "`n  /*MEREK-SELESAI*/" } },
  @{ f = '404.html';       label = 'blok warna merek'; re = '(?s)/\*MEREK-MULAI\*/.*?/\*MEREK-SELESAI\*/'; to = { param($m) '/*MEREK-MULAI*/' + "`n" + (BlokMerek '404') + "`n      /*MEREK-SELESAI*/" } },
  @{ f = 'index.html';     label = 'theme-color';      re = '(?m)^([ \t]*)<meta name="theme-color" content=".*">[ \t]*$'; to = { param($m) $m.Groups[1].Value + '<meta name="theme-color" content="' + $V['colorPrimary'] + '">' } },
  @{ f = '404.html';         label = 'theme-color';      re = '(?m)^([ \t]*)<meta name="theme-color" content=".*">[ \t]*$'; to = { param($m) $m.Groups[1].Value + '<meta name="theme-color" content="' + $V['colorPrimary'] + '">' } },
  @{ f = 'site.webmanifest'; label = 'background_color'; re = '(?m)^([ \t]*)"background_color":.*$'; to = { param($m) $m.Groups[1].Value + '"background_color": "' + $V['colorPrimary'] + '",' } },
  @{ f = 'site.webmanifest'; label = 'theme_color';      re = '(?m)^([ \t]*)"theme_color":.*$';      to = { param($m) $m.Groups[1].Value + '"theme_color": "' + $V['colorPrimary'] + '",' } },
  @{ f = 'assets\logo.svg';    label = 'warna logo';    re = '(?m)^([ \t]*<(?:rect|path|circle)\b[^>\r\n]*?\b(?:fill|stroke)=")#(?!ffffff")[0-9a-fA-F]{6}(")'; to = { param($m) $m.Groups[1].Value + $(if ($m.Groups[1].Value -match '<rect\b') { $V['colorPrimary'] } else { $V['colorAccent'] }) + $m.Groups[2].Value }; harus = 2 },
  @{ f = 'assets\logo.svg';    label = 'warna sinar logo'; re = '(?m)^([ \t]*<g\b[^>\r\n]*?\bstroke=")#(?!ffffff")[0-9a-fA-F]{6}(")'; to = { param($m) $m.Groups[1].Value + $V['colorAccent'] + $m.Groups[2].Value } },
  @{ f = 'assets\favicon.svg'; label = 'warna favicon'; re = '(?m)^([ \t]*<(?:rect|path|circle)\b[^>\r\n]*?\b(?:fill|stroke)=")#(?!ffffff")[0-9a-fA-F]{6}(")'; to = { param($m) $m.Groups[1].Value + $(if ($m.Groups[1].Value -match '<rect\b') { $V['colorPrimary'] } else { $V['colorAccent'] }) + $m.Groups[2].Value }; harus = 2 },
  # teks 404, noscript, logo, favicon, indeks mesin pencari, sitemap
  @{ f = '404.html'; label = 'judul 404 (h1)';        re = '(?m)^([ \t]*)<h1 id="t">.*</h1>[ \t]*$';  to = { param($m) $m.Groups[1].Value + '<h1 id="t">' + (HtmlText $V['notFoundTitleId']) + '</h1>' } },
  @{ f = '404.html'; label = 'teks 404 (ID)';         re = '(?m)^([ \t]*)<p id="d">.*</p>[ \t]*$';    to = { param($m) $m.Groups[1].Value + '<p id="d">' + (HtmlText $V['notFoundTextId']) + '</p>' } },
  @{ f = '404.html'; label = 'teks 404 (EN)';         re = '(?m)^([ \t]*)<p id="d2" lang="en" style="font-size:\.95rem">.*</p>[ \t]*$'; to = { param($m) $m.Groups[1].Value + '<p id="d2" lang="en" style="font-size:.95rem">' + (HtmlText $V['notFoundTextEn']) + '</p>' } },
  @{ f = '404.html'; label = 'tombol beranda';        re = '(?m)^([ \t]*)<a class="btn" href="/" id="home">.*</a>[ \t]*$'; to = { param($m) $m.Groups[1].Value + '<a class="btn" href="/" id="home">' + (HtmlText $V['notFoundHomeId']) + '</a>' } },
  @{ f = '404.html'; label = 'tombol kontak';         re = '(?m)^([ \t]*)<a class="btn ghost" href="/#contact" id="contact">.*</a>[ \t]*$'; to = { param($m) $m.Groups[1].Value + '<a class="btn ghost" href="/#contact" id="contact">' + (HtmlText $V['notFoundContactId']) + '</a>' } },
  @{ f = '404.html'; label = 'judul 404 (EN, skrip)';  re = "(?m)^([ \t]*)document\.getElementById\('t'\)\.textContent = '.*';[ \t]*$"; to = { param($m) $m.Groups[1].Value + "document.getElementById('t').textContent = '" + (JsStr $V['notFoundTitleEn']) + "';" } },
  @{ f = '404.html'; label = 'teks 404 (EN, skrip)';   re = "(?m)^([ \t]*)document\.getElementById\('d'\)\.textContent = '.*';[ \t]*$"; to = { param($m) $m.Groups[1].Value + "document.getElementById('d').textContent = '" + (JsStr $V['notFoundTextEn']) + "';" } },
  @{ f = '404.html'; label = 'tombol beranda (EN, skrip)'; re = "(?m)^([ \t]*)document\.getElementById\('home'\)\.textContent = '.*';[ \t]*$"; to = { param($m) $m.Groups[1].Value + "document.getElementById('home').textContent = '" + (JsStr $V['notFoundHomeEn']) + "';" } },
  @{ f = '404.html'; label = 'tombol kontak (EN, skrip)';  re = "(?m)^([ \t]*)document\.getElementById\('contact'\)\.textContent = '.*';[ \t]*$"; to = { param($m) $m.Groups[1].Value + "document.getElementById('contact').textContent = '" + (JsStr $V['notFoundContactEn']) + "';" } },
  @{ f = '404.html'; label = 'logo 404';              re = '(?m)^([ \t]*)<img src="/[^"]*" alt="" width="72" height="72">[ \t]*$'; to = { param($m) $m.Groups[1].Value + '<img src="/' + (HtmlAttr $V['logoFile']) + '" alt="" width="72" height="72">' } },
  @{ f = '404.html'; label = 'favicon 404';           re = '(?m)^([ \t]*)<link rel="icon" href="/[^"]*" type="[^"]*">[ \t]*$'; to = { param($m) $m.Groups[1].Value + '<link rel="icon" href="/' + (HtmlAttr $V['faviconFile']) + '" type="' + (FaviconMime $V['faviconFile']) + '">' } },
  @{ f = 'index.html'; label = 'favicon';             re = '(?m)^([ \t]*)<link rel="icon" href="[^"]*" type="[^"]*">[ \t]*$'; to = { param($m) $m.Groups[1].Value + '<link rel="icon" href="' + (HtmlAttr $V['faviconFile']) + '" type="' + (FaviconMime $V['faviconFile']) + '">' } },
  @{ f = 'index.html'; label = 'logo header dan footer'; re = '(?m)^([ \t]*)<img class="brand-logo" src="[^"]*" alt="" width="40" height="40">[ \t]*$'; to = { param($m) $m.Groups[1].Value + '<img class="brand-logo" src="' + (HtmlAttr $V['logoFile']) + '" alt="" width="40" height="40">' }; harus = 2 },
  @{ f = 'index.html'; label = 'noscript (ID)'; re = '(?m)^([ \t]*)Halaman ini membutuhkan JavaScript\..*<br>[ \t]*$'; to = { param($m) $m.Groups[1].Value + (HtmlText $V['noscriptId']) + '<br>' } },
  @{ f = 'index.html'; label = 'noscript (EN)'; re = '(?m)^([ \t]*)This page requires JavaScript\..*$'; to = { param($m) $m.Groups[1].Value + (HtmlText $V['noscriptEn']) } },
  @{ f = 'index.html'; label = 'meta robots'; re = '(?m)^([ \t]*)<meta name="robots" content="[^"]*">[ \t]*$'; to = { param($m) $m.Groups[1].Value + '<meta name="robots" content="' + $(if ($allowIndex) { 'index, follow' } else { 'noindex, nofollow' }) + '">' } },
  @{ f = 'robots.txt'; label = 'Allow/Disallow'; re = '(?m)^(?:Allow|Disallow):.*$'; to = { param($m) $(if ($allowIndex) { 'Allow: /' } else { 'Disallow: /' }) } },
  @{ f = 'sitemap.xml'; label = 'changefreq'; re = '(?m)^([ \t]*)<changefreq>.*</changefreq>[ \t]*$'; to = { param($m) $m.Groups[1].Value + '<changefreq>' + $V['sitemapChangefreq'] + '</changefreq>' } },
  @{ f = 'sitemap.xml'; label = 'priority';   re = '(?m)^([ \t]*)<priority>.*</priority>[ \t]*$';   to = { param($m) $m.Groups[1].Value + '<priority>' + $V['sitemapPriority'] + '</priority>' } },
  # logo.svg
  @{ f = 'assets\logo.svg'; label = 'judul logo'; re = '(?m)^([ \t]*)<title id="logo-title">.*</title>[ \t]*$'; to = { param($m) $m.Groups[1].Value + '<title id="logo-title">' + (HtmlText $V['brand']) + '</title>' } }
)

# Aturan pewarnaan logo/favicon mengikuti nama berkas di logoFile dan faviconFile (bukan nama tetap).
# Berkas bukan .svg (png, ico, dst.) tidak bisa diwarnai lewat teks, jadi dilewati. Bila autoLogoColor = false,
# logo dan favicon buatan pemakai tidak disentuh sama sekali.
$logoPath = $V['logoFile'] -replace '/', '\'
$favPath = $V['faviconFile'] -replace '/', '\'
$aturan = @($aturan | ForEach-Object {
  if ($_.f -eq 'assets\logo.svg') { $_.f = $logoPath } elseif ($_.f -eq 'assets\favicon.svg') { $_.f = $favPath }
  $_
})
$aturan = @($aturan | Where-Object {
  $f = $_.f
  $warnaLogo = ($f -eq $logoPath -or $f -eq $favPath) -and ($_.label -like 'warna*' -or $_.label -eq 'judul logo')
  if (-not $warnaLogo) { $true } elseif (-not $autoLogo) { $false } elseif ($f -notmatch '\.svg$') { $false } else { $true }
})

# ---------- 3. Terapkan ----------
$perBerkas = [ordered]@{}
foreach ($a in $aturan) { if (-not $perBerkas.Contains($a.f)) { $perBerkas[$a.f] = @() }; $perBerkas[$a.f] += $a }

$gagal = 0; $berubah = 0; $laporan = @()
foreach ($f in $perBerkas.Keys) {
  $path = Join-Path $Root $f
  if (-not (Test-Path -LiteralPath $path)) { Write-Host "TIDAK ADA: $f" -ForegroundColor Red; $gagal++; continue }
  $raw = [IO.File]::ReadAllText($path, $utf8)
  $txt = $raw
  $fileOk = $true
  foreach ($a in $perBerkas[$f]) {
    $cnt = [regex]::Matches($txt, $a.re).Count
    $harus = if ($a.ContainsKey('harus')) { [int]$a.harus } else { 1 }
    if ($cnt -ne $harus) { Write-Host ("  {0}: baris '{1}' ditemukan {2} kali (harus {3}). Berkas ini TIDAK diubah." -f $f, $a.label, $cnt, $harus) -ForegroundColor Red; $fileOk = $false; $gagal++; continue }
    $txt = [regex]::Replace($txt, $a.re, $a.to)
  }
  if (-not $fileOk) { continue }
  if ($txt -ne $raw) {
    $berubah++; $laporan += "  diperbarui : $f"
    if (-not $Cek) { [IO.File]::WriteAllText($path, $txt, $utf8) }
  } else { $laporan += "  sudah sesuai: $f" }
}

Write-Host ""
$laporan | ForEach-Object { Write-Host $_ }
Write-Host ""
if ($gagal -gt 0) { Write-Host "Selesai dengan $gagal masalah. Periksa pesan merah di atas." -ForegroundColor Red; exit 1 }
if ($Cek) {
  if ($berubah -gt 0) { Write-Host "$berubah berkas BELUM sesuai dengan js\variabel.js. Jalankan tanpa -Cek untuk menyelaraskan." -ForegroundColor Yellow; exit 2 }
  Write-Host "Semua berkas sudah sesuai dengan js\variabel.js." -ForegroundColor Green
} else {
  if ($berubah -gt 0) { Write-Host "$berubah berkas diselaraskan dengan js\variabel.js." -ForegroundColor Green } else { Write-Host "Semua berkas sudah sesuai. Tidak ada yang perlu diubah." -ForegroundColor Green }
  Write-Host "Muat ulang halaman di browser untuk melihat hasilnya."
}
