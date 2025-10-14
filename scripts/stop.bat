@echo off
REM Mantra WhatsApp Management System - Stop Script for Windows

echo Stopping Mantra WhatsApp Management System...

REM Stop all services
docker-compose -f docker\docker-compose.yml down

echo All services stopped successfully!
echo.
echo NOTE: Data volumes are preserved. To remove all data:
echo    docker-compose -f docker\docker-compose.yml down -v
pause