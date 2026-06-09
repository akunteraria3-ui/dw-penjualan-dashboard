@echo off
echo.
echo ================================================
echo  DW Penjualan - Laporan Pengambilan Keputusan
echo ================================================
echo.

REM Check if Node.js is installed
echo Checking Node.js installation...
node --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Node.js is not installed!
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo ✓ Node.js is installed
echo.

REM Check if npm is installed
echo Checking npm installation...
npm --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: npm is not installed!
    pause
    exit /b 1
)

echo ✓ npm is installed
echo.

REM Install dependencies
echo Installing dependencies...
echo.
call npm install

if errorlevel 1 (
    echo ERROR: Failed to install dependencies!
    pause
    exit /b 1
)

echo.
echo ✓ Dependencies installed successfully
echo.

REM Start the server
echo ================================================
echo  Starting DW Penjualan Server...
echo ================================================
echo.
echo Server will run on: http://localhost:3000
echo.
echo Press Ctrl+C to stop the server
echo.

call npm start
