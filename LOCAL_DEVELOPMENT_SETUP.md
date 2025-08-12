# Local Development Setup Guide

## Running Full-Stack App Locally Without Docker

This guide will help you run your full-stack application (FastAPI backend, React frontend) locally without using Docker for the application code. We'll only use Docker for Elasticsearch and Kibana services.

## 1. Prerequisites

Ensure the following are installed on your local machine:

- **Node.js** (v18 or later)
- **Python** (v3.11 or later)  
- **Docker and Docker Compose** (for Elasticsearch and Kibana only)

## 2. Minimal docker-compose.yml for Services

We still need Elasticsearch and Kibana. Using Docker for just these two services is the easiest and cleanest way.

Replace the contents of your `docker-compose.yml` file with this minimal version:

```yaml
# /docker-compose.yml

version: '3.8'

services:
  elasticsearch:
    image: elasticsearch:8.9.0
    container_name: elasticsearch
    environment:
      - discovery.type=single-node
      - xpack.security.enabled=false
      - "ES_JAVA_OPTS=-Xms512m -Xmx512m"
    ports:
      - "9200:9200"
    volumes:
      - es_data:/usr/share/elasticsearch/data
    networks:
      - elk-net
    healthcheck:
      test: ["CMD-SHELL", "curl -f http://localhost:9200/_cluster/health?wait_for_status=yellow&timeout=5s"]
      interval: 10s
      timeout: 10s
      retries: 5

  kibana:
    image: kibana:8.9.0
    container_name: kibana
    ports:
      - "5601:5601"
    environment:
      - ELASTICSEARCH_HOSTS=http://elasticsearch:9200
    depends_on:
      elasticsearch:
        condition: service_healthy
    networks:
      - elk-net

volumes:
  es_data:
    driver: local

networks:
  elk-net:
    driver: bridge
```

## 3. The Execution Plan

You will need three separate terminal windows open.

### Terminal 1: Start Your Services (Elasticsearch & Kibana)

Navigate to your project's root directory (the one with `docker-compose.yml`).

Run the following command to start just the database and visualization tool:

```bash
docker-compose up
```

Let this terminal run. It will show the logs for Elasticsearch and Kibana.

### Terminal 2: Start Your Backend Server

Navigate into your `/backend` directory:

```bash
cd backend
```

Create and activate a Python virtual environment. This keeps your project's dependencies isolated.

```bash
# Create the virtual environment
python -m venv venv

# Activate it (on macOS/Linux)
source venv/bin/activate
# On Windows, use: venv\Scripts\activate
```

Install the required Python packages:

```bash
pip install -r requirements.txt
```

Start the FastAPI server using uvicorn. The `--reload` flag will automatically restart the server when you make code changes.

```bash
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

Let this terminal run. You should see a message that the application startup is complete.

### Terminal 3: Start Your Frontend Server

Navigate into your `/frontend` directory:

```bash
cd frontend
```

Install the Node.js dependencies. If you have run this before, it's good practice to delete `node_modules` first to ensure a clean install.

```bash
rm -rf node_modules
npm install
```

Start the React development server:

```bash
npm start
```

This will automatically open a new tab in your web browser with the application.

## 4. Access Points

Once everything is running:

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **Elasticsearch**: http://localhost:9200
- **Kibana**: http://localhost:5601

## 5. Benefits of This Approach

- **Faster Development**: No Docker build times for code changes
- **Hot Reloading**: Both frontend and backend will automatically reload on code changes
- **Easier Debugging**: Direct access to logs and debugging tools
- **Resource Efficient**: Only runs essential services in Docker
- **Familiar Development**: Standard development workflow without Docker complexity

## 6. Troubleshooting

### Backend Issues
- Ensure virtual environment is activated
- Check if port 8000 is available
- Verify all dependencies are installed

### Frontend Issues  
- Ensure Node.js version is 18+
- Clear browser cache if needed
- Check if port 3000 is available

### Service Issues
- Ensure Docker is running
- Check if ports 9200 and 5601 are available
- Wait for Elasticsearch health check to pass before starting other services
