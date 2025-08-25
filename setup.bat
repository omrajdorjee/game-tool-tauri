@echo off
REM Game Tool Pro Setup Script for Windows
REM This script automates the setup process for new users

echo.
echo 🎮 Game Tool Pro Setup Script
echo ================================

REM Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Node.js is not installed
    echo Please install Node.js from https://nodejs.org/
    echo Recommended version: 18 or higher
    pause
    exit /b 1
)

echo ✅ Node.js found
node --version

REM Check if Rust is installed
where rustc >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Rust is not installed
    echo.
    echo Installing Rust via winget...
    winget install Rustlang.Rustup
    
    if %ERRORLEVEL% NEQ 0 (
        echo ⚠️  Please install Rust manually from https://rustup.rs/
        pause
        exit /b 1
    )
)

echo ✅ Rust found
rustc --version

REM Install Node.js dependencies
echo.
echo 📦 Installing Node.js dependencies...
call npm install

if %ERRORLEVEL% NEQ 0 (
    echo ❌ Failed to install dependencies
    pause
    exit /b 1
)

echo ✅ Dependencies installed successfully

echo.
echo 🎉 Setup complete!
echo.
echo To start the application:
echo   npm run tauri dev
echo.
echo To build for production:
echo   npm run tauri build
echo.
echo Happy gaming! 🚀
echo.
pause
