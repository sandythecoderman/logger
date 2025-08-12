"""
Log Analyzer Tool - Main FastAPI Application
Simple but functional implementation for Phase 1
"""

from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
import json
import asyncio
from datetime import datetime, timedelta
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="Log Analyzer Tool",
    description="Comprehensive log management and analysis platform",
    version="1.0.0"
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

security = HTTPBearer()

# In-memory storage for demo (replace with real database)
users_db = {
    "admin": {
        "id": 1,
        "username": "admin",
        "email": "admin@loganalyzer.com",
        "full_name": "Administrator",
        "password": "admin123",  # In real app, this would be hashed
        "role": "admin",
        "is_active": True
    },
    "analyst": {
        "id": 2,
        "username": "analyst", 
        "email": "analyst@loganalyzer.com",
        "full_name": "Log Analyst",
        "password": "analyst123",
        "role": "analyst",
        "is_active": True
    }
}

# Sample log data
sample_logs = []

# Generate sample logs
def generate_sample_logs():
    global sample_logs
    import random
    
    levels = ["DEBUG", "INFO", "WARN", "ERROR", "FATAL"]
    sources = ["web-server", "api-server", "database", "auth-service"]
    hosts = ["srv-01", "srv-02", "srv-03"]
    ips = ["192.168.1.100", "192.168.1.101", "10.0.0.50"]
    
    messages = {
        "DEBUG": ["Processing request", "Cache hit", "Query executed"],
        "INFO": ["User logged in", "Request completed", "Service started"],
        "WARN": ["High memory usage", "Slow query", "Rate limit approaching"],
        "ERROR": ["Database connection failed", "Authentication failed", "Timeout"],
        "FATAL": ["System out of memory", "Service crashed", "Critical error"]
    }
    
    sample_logs = []
    for i in range(1000):
        level = random.choice(levels)
        timestamp = datetime.utcnow() - timedelta(
            minutes=random.randint(0, 1440)  # Last 24 hours
        )
        
        log = {
            "id": f"log_{i+1}",
            "timestamp": timestamp.isoformat() + "Z",
            "level": level,
            "message": f"{random.choice(messages[level])} - ID:{random.randint(1000,9999)}",
            "source": random.choice(sources),
            "source_host": random.choice(hosts),
            "source_ip": random.choice(ips),
            "user_id": f"user_{random.randint(1,100)}" if level in ["INFO", "WARN"] else None
        }
        sample_logs.append(log)
    
    # Sort by timestamp (newest first)
    sample_logs.sort(key=lambda x: x["timestamp"], reverse=True)

# Generate sample data on startup
generate_sample_logs()

# Pydantic models
class LoginRequest(BaseModel):
    username: str
    password: str

class LoginResponse(BaseModel):
    user: Dict[str, Any]
    token: str
    token_type: str = "bearer"

class LogSearchRequest(BaseModel):
    query: Optional[str] = None
    level: Optional[str] = None
    start_time: Optional[str] = None
    end_time: Optional[str] = None
    size: int = 50
    from_: int = 0

# Auth endpoints
@app.post("/api/v1/auth/login", response_model=LoginResponse)
async def login(request: LoginRequest):
    """Authenticate user and return token"""
    user = users_db.get(request.username)
    
    if not user or user["password"] != request.password:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    # In real app, generate proper JWT token
    token = f"demo_token_{user['username']}"
    
    return LoginResponse(
        user={
            "id": user["id"],
            "username": user["username"],
            "email": user["email"],
            "full_name": user["full_name"],
            "role": user["role"],
            "is_active": user["is_active"]
        },
        token=token
    )

@app.get("/api/v1/auth/me")
async def get_current_user(credentials = Depends(security)):
    """Get current user info"""
    # Extract username from demo token
    token = credentials.credentials
    if not token.startswith("demo_token_"):
        raise HTTPException(status_code=401, detail="Invalid token")
    
    username = token.replace("demo_token_", "")
    user = users_db.get(username)
    
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    
    return {
        "id": user["id"],
        "username": user["username"], 
        "email": user["email"],
        "full_name": user["full_name"],
        "role": user["role"],
        "is_active": user["is_active"]
    }

# Log endpoints
@app.get("/api/v1/logs/search")
async def search_logs(
    query: Optional[str] = None,
    level: Optional[str] = None,
    size: int = 50,
    from_: int = 0,
    credentials = Depends(security)
):
    """Search logs with filters"""
    filtered_logs = sample_logs
    
    # Apply filters
    if level:
        filtered_logs = [log for log in filtered_logs if log.get("level") == level.upper()]
    
    if query:
        filtered_logs = [
            log for log in filtered_logs 
            if query.lower() in log.get("message", "").lower()
        ]
    
    # Pagination
    total = len(filtered_logs)
    start = from_
    end = start + size
    results = filtered_logs[start:end]
    
    return {
        "hits": {
            "total": {"value": total},
            "hits": [{"_id": log["id"], "_source": log} for log in results]
        },
        "took": 10
    }

@app.get("/api/v1/logs/stats")
async def get_log_stats(credentials = Depends(security)):
    """Get log statistics"""
    from collections import Counter
    
    # Calculate stats
    level_counts = Counter(log.get("level") for log in sample_logs)
    source_counts = Counter(log.get("source") for log in sample_logs)
    
    # Recent activity (last 24 hours grouped by hour)
    recent_activity = []
    now = datetime.utcnow()
    for i in range(24):
        hour_start = now - timedelta(hours=i+1)
        hour_end = now - timedelta(hours=i)
        
        count = len([
            log for log in sample_logs
            if hour_start.isoformat() <= log["timestamp"] < hour_end.isoformat()
        ])
        
        recent_activity.append({
            "timestamp": hour_start.isoformat() + "Z",
            "count": count
        })
    
    return {
        "total_logs": len(sample_logs),
        "logs_by_level": dict(level_counts),
        "logs_by_source": dict(source_counts),
        "recent_activity": recent_activity
    }

# Dashboard endpoints
@app.get("/api/v1/dashboard/overview")
async def get_dashboard_overview(
    hours: int = 24,
    credentials = Depends(security)
):
    """Get dashboard overview data"""
    from collections import Counter
    
    # Filter logs by time range
    cutoff_time = datetime.utcnow() - timedelta(hours=hours)
    recent_logs = [
        log for log in sample_logs
        if datetime.fromisoformat(log["timestamp"].replace("Z", "")) >= cutoff_time
    ]
    
    # Calculate metrics
    total_logs = len(recent_logs)
    error_logs = [log for log in recent_logs if log.get("level") in ["ERROR", "FATAL"]]
    error_count = len(error_logs)
    error_rate = (error_count / total_logs * 100) if total_logs > 0 else 0
    
    level_dist = Counter(log.get("level") for log in recent_logs)
    source_dist = Counter(log.get("source") for log in recent_logs)
    host_dist = Counter(log.get("source_host") for log in recent_logs)
    
    # Timeline data
    timeline = []
    for i in range(min(hours, 24)):
        hour_start = datetime.utcnow() - timedelta(hours=i+1)
        hour_end = datetime.utcnow() - timedelta(hours=i)
        
        count = len([
            log for log in recent_logs
            if hour_start <= datetime.fromisoformat(log["timestamp"].replace("Z", "")) < hour_end
        ])
        
        timeline.append({
            "timestamp": hour_start.isoformat() + "Z",
            "count": count
        })
    
    timeline.reverse()  # Chronological order
    
    # Top errors
    error_messages = Counter(log.get("message") for log in error_logs)
    top_errors = [
        {"message": msg[:50] + "..." if len(msg) > 50 else msg, "count": count}
        for msg, count in error_messages.most_common(5)
    ]
    
    # Top source IPs
    ip_counts = Counter(log.get("source_ip") for log in recent_logs)
    top_sources = [
        {"source_ip": ip, "count": count}
        for ip, count in ip_counts.most_common(5)
    ]
    
    return {
        "summary": {
            "total_logs": total_logs,
            "error_count": error_count,
            "error_rate": round(error_rate, 2),
            "time_range_hours": hours,
            "unique_sources": len(source_dist),
            "unique_hosts": len(host_dist)
        },
        "timeline": timeline,
        "level_distribution": dict(level_dist),
        "source_distribution": dict(source_dist.most_common(10)),
        "host_distribution": dict(host_dist.most_common(10)),
        "top_errors": top_errors,
        "top_sources": top_sources
    }

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "services": {
            "api": "healthy",
            "sample_data": "loaded"
        },
        "version": "1.0.0"
    }

@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "message": "Log Analyzer Tool API",
        "version": "1.0.0",
        "docs": "/docs",
        "health": "/health"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)