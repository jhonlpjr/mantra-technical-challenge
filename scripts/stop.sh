#!/bin/bash
# Mantra WhatsApp Management System - Stop Script

echo "Stopping Mantra WhatsApp Management System..."

# Stop all services
docker-compose -f docker/docker-compose.yml down

echo "All services stopped successfully!"
echo ""
echo "NOTE: Data volumes are preserved. To remove all data:"
echo "   docker-compose -f docker/docker-compose.yml down -v"