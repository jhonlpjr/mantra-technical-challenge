#!/bin/bash
# Quick start script for development
echo "Starting Development Environment..."
docker-compose -f docker/docker-compose.dev.yml up -d
echo "Development environment started!"
echo "Swagger: http://localhost:3000/api/docs"