@echo off
rem ===========================================================================
rem  jalankan.bat — klik dua kali untuk menjalankan website di komputer ini.
rem  Membuka http://localhost:8080/ di browser. Tutup jendela ini untuk berhenti.
rem ===========================================================================
setlocal
title Website - server lokal
cd /d "%~dp0"

set PORT=8080
if not "%~1"=="" set PORT=%~1

echo.
echo  Menjalankan website di http://localhost:%PORT%/
echo  Biarkan jendela ini tetap terbuka. Tutup jendela ini (atau tekan Ctrl+C) untuk berhenti.
echo.

powershell -NoProfile -ExecutionPolicy Bypass -File "tools\serve.ps1" -Port %PORT% -Open
if errorlevel 1 (
  echo.
  echo  Server tidak bisa dijalankan. Coba port lain, contoh:  jalankan.bat 9000
  pause
)
endlocal
