#!/bin/bash
# Mantra WhatsApp Management System - Start Script

echo "Starting Mantra WhatsApp Management System..."

# Check if .env file exists
if [ ! -f .env ]; then
    echo "Creating .env file from config/.env.example..."
    cp config/.env.example .env
    echo "WARNING: Please update .env file with your actual WhatsApp API credentials"
fi

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "ERROR: Docker is not running. Please start Docker first."
    exit 1
fi

# Build and start services
echo "Building and starting services..."
docker-compose -f docker/docker-compose.yml up --build -d

# Wait for services to be healthy
echo "Waiting for services to be ready..."
sleep 10

# Check service status
echo "Service Status:"
docker-compose -f docker/docker-compose.yml ps

echo ""
echo "SUCCESS: Mantra WhatsApp Management System is starting!"
echo ""
echo "Application URLs:"
echo "   - API: http://localhost:3000"
echo "   - Swagger Docs: http://localhost:3000/api/docs"
echo "   - pgAdmin: http://localhost:8080"
echo ""
echo "pgAdmin Credentials:"
echo "   - Email: admin@mantra.com"
echo "   - Password: admin123"
echo ""
echo "To view logs: docker-compose -f docker/docker-compose.yml logs -f"
echo "To stop: docker-compose -f docker/docker-compose.yml down"