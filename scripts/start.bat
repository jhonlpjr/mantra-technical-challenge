@echo off
REM Mantra WhatsApp Management System - Start Script for Windows

echo Starting Mantra WhatsApp Management System...

REM Check if .env file exists
if not exist .env (
    echo Creating .env file from config\.env.example...
    copy config\.env.example .env
    echo WARNING: Please update .env file with your actual WhatsApp API credentials
)

REM Check if Docker is running
docker info >nul 2>&1
if errorlevel 1 (
    echo ERROR: Docker is not running. Please start Docker first.
    pause
    exit /b 1
)

REM Build and start services
echo Building and starting services...
docker-compose -f docker\docker-compose.yml up --build -d

REM Wait for services to be ready
echo Waiting for services to be ready...
timeout /t 10 /nobreak >nul

REM Check service status
echo Service Status:
docker-compose -f docker\docker-compose.yml ps

echo.
echo SUCCESS: Mantra WhatsApp Management System is starting!
echo.
echo Application URLs:
echo    - API: http://localhost:3000
echo    - Swagger Docs: http://localhost:3000/api/docs
echo    - pgAdmin: http://localhost:8080
echo.
echo pgAdmin Credentials:
echo    - Email: admin@mantra.com
echo    - Password: admin123
echo.
echo To view logs: docker-compose -f docker\docker-compose.yml logs -f
echo To stop: docker-compose -f docker\docker-compose.yml down
pause