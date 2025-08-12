#!/bin/bash

# Log Analyzer Tool Setup Script
set -e

echo "🚀 Setting up Log Analyzer Tool..."

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    exit 1
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

# Create necessary directories
echo "📁 Creating directories..."
mkdir -p logs
mkdir -p config
mkdir -p data/elasticsearch
mkdir -p data/postgres

# Set permissions
echo "🔧 Setting permissions..."
chmod 755 logs
chmod 755 config

# Start services
echo "🐳 Starting services with Docker Compose..."
docker-compose up -d

# Wait for services to be ready
echo "⏳ Waiting for services to start..."
sleep 30

# Check service health
echo "🏥 Checking service health..."

# Check Elasticsearch
if curl -f http://localhost:9200/_cluster/health &> /dev/null; then
    echo "✅ Elasticsearch is healthy"
else
    echo "❌ Elasticsearch is not responding"
fi

# Check Backend
if curl -f http://localhost:8000/health &> /dev/null; then
    echo "✅ Backend is healthy"
else
    echo "❌ Backend is not responding"
fi

# Check Frontend
if curl -f http://localhost:3000 &> /dev/null; then
    echo "✅ Frontend is healthy"
else
    echo "❌ Frontend is not responding"
fi

# Initialize database
echo "🗄️  Initializing database..."
docker-compose exec backend python -m app.utils.init_db

# Generate sample data
echo "📊 Generating sample log data..."
docker-compose exec backend python -m app.utils.sample_logs

echo ""
echo "🎉 Setup completed successfully!"
echo ""
echo "🌐 Access the application:"
echo "   Frontend:  http://localhost:3000"
echo "   Backend:   http://localhost:8000"
echo "   API Docs:  http://localhost:8000/docs"
echo ""
echo "🔑 Demo credentials:"
echo "   Username: admin"
echo "   Password: admin123"
echo ""
echo "📝 Additional users:"
echo "   analyst/analyst123 (Analyst role)"
echo "   viewer/viewer123   (Viewer role)"
echo ""
echo "🛠️  To stop the application:"
echo "   docker-compose down"
echo ""
echo "📖 For more information, see README.md"


