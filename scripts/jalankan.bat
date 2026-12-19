@echo off
rem ===========================================================================
rem  jalankan.bat - klik dua kali untuk menjalankan website di komputer ini.
rem  Port bawaan 8081. Bila terpakai, otomatis mencari port kosong berikutnya
rem  (sampai 8091). Alamat yang dipakai ditampilkan di jendela ini dan browser
rem  dibuka otomatis. Tutup jendela ini untuk berhenti.
rem ===========================================================================
setlocal
title Website - server lokal
cd /d "%~dp0.."

set PORT=8081
if not "%~1"=="" set PORT=%~1

echo.
echo  Menyiapkan server website (port awal %PORT%)...
echo  Biarkan jendela ini tetap terbuka. Tutup jendela ini (atau tekan Ctrl+C) untuk berhenti.

powershell -NoProfile -ExecutionPolicy Bypass -File "scripts\serve.ps1" -Port %PORT% -Open
if errorlevel 1 (
  echo.
  echo  Server tidak bisa dijalankan. Coba port awal lain, contoh:  jalankan.bat 8085
  pause
)
endlocal
