# EduMate Project

This is a comprehensive educational platform consisting of three main components:
1. Frontend (React/Vite)
2. Backend (Spring Boot)
3. RAG (Python Flask)

## Quick Start Guide (Windows) / non Docker Users

These instructions are specifically for Windows operating system. If you're using a different OS, some commands and procedures may need to be adjusted.

### Prerequisites

- Node.js (for Frontend)
- Java 17 (for Backend)
- Python 3.12 (for RAG)
- PostgreSQL (for Backend)
- Poetry (for RAG)

- PostgreSQL database server (version 17 recommended)
> Note: For local setup check `eduguard-backend/src/main/resources/application.yaml` and ensure correct database settings.
   - Database URL : jdbc:postgresql://127.0.0.1:5432/eduguard
   - Default port: 5432
   - Username: user
   - Password: user

- Database Configuration:
   1. Install PostgreSQL
   2. Create database: `CREATE DATABASE eduguard;`
   3. Verify connection: `psql -d eduguard`
   

### Running the Project

The easiest way to run the project on Windows is using the provided batch files:

1. Simply double-click `start-project.bat` in the root directory
   - This will start all three components automatically
   - Each service will open in its own command window
   - Services start with a 5-second delay to prevent conflicts

### Available Batch Files

The project includes batch files for easy startup:

1. `start-project.bat` - Starts all services (recommended)
2. `start-frontend.bat` - Starts only the Frontend service
3. `start-backend.bat` - Starts only the Backend service
4. `start-rag.bat` - Starts only the RAG service

To run the entire project:
1. Double-click `start-project.bat` or run it from the command line
2. Three separate windows will open for each service
3. Services will start in sequence with short delays to prevent conflicts
4. Wait for all services to initialize

The services will be available at:
- Frontend: http://localhost:4500
- Backend: http://localhost:8080
- RAG Service: http://localhost:5000

### Manual Setup (Alternative)

If you prefer to run services manually, follow these instructions for each component:

### 1. Frontend (eduguard-Frontend)

The frontend is built with React, Vite, and TypeScript.

```powershell
cd eduguard-Frontend
pnpm install
pnpm dev
```

### 2. Backend (eduguard-backend)

The backend is built with Spring Boot 3.2.1 and requires Java 17.

```powershell
cd eduguard-backend
./mvnw clean install
./mvnw spring-boot:run
```

### 3. RAG Service (RAG)

The RAG service is built with Python using Flask and requires Python 3.12.

```powershell
cd RAG
pip install poetry
poetry install
cd backend
poetry run python init_db.py
poetry run python app.py
```

## Project Structure

```
eduguard/
├── eduguard-Frontend/    # React/Vite frontend application
├── eduguard-backend/     # Spring Boot backend service
└── RAG/                  # Python Flask RAG service
```

## Environment Setup

### Frontend
Create a `.env` file in the `eduguard-Frontend` directory based on `example.env`.

### Backend
Configure your PostgreSQL database connection in `eduguard-backend/src/main/resources/application.yaml`.

### RAG Service
Copy `config.ini.sample` to `config.ini` in the RAG directory and update the configuration settings.

## Additional Information

- Frontend uses pnpm for package management and includes Husky for commit hooks
- Backend uses Maven for dependency management and build automation
- RAG service uses Poetry for dependency management

## Development Notes

- Each service needs to be running simultaneously for the full application to work
- Make sure all environment variables are properly configured before starting the services
- The frontend development server includes hot-reloading
- Backend includes Spring Dev Tools for development convenience
- RAG service includes support for multiple LLM providers

## Batch Files Guide

### Main Batch File
`start-project.bat` - One-click solution to start the entire project
- Automatically starts all three services in the correct order
- Opens separate command windows for easy monitoring
- Includes 5-second delays between services to prevent conflicts
- Shows all service URLs when ready

### Individual Service Batch Files
If you need to run services separately:
- `start-frontend.bat` - Runs the React frontend (port 4500)
- `start-backend.bat` - Runs the Spring Boot backend (port 8080)
- `start-rag.bat` - Runs the RAG service (port 5000)

### Using the Batch Files
1. First Time Setup:
   - Make sure all prerequisites are installed
   - Configure environment files as needed
   - Run `start-project.bat` for full setup

2. Daily Development:
   - Just double-click `start-project.bat`
   - Wait for all windows to open and initialize
   - Check each window for any error messages

3. Stopping the Services:
   - Close each command window to stop the services
   - Or press Ctrl+C in each window to stop individually


## Docker Setup

The project includes Docker support for all services. You can run the entire application stack using Docker Compose.

### Prerequisites for Docker Setup

1. Docker Desktop (latest version)
2. Docker Compose V2

### Docker Configuration

Each service has its own Dockerfile for containerization:

#### Frontend (Node.js 20)
- Base image: node:20-alpine
- Exposed port: 4500
- Uses PNPM for package management
- Timezone configured to Asia/Colombo

#### Backend (Java 17)
- Base image: bellsoft/liberica-openjdk-alpine:17 (build)
- Runtime image: bellsoft/liberica-opjre-alpine:17
- Exposed port: 8080
- Multi-stage build for optimized image size
- Timezone configured to Asia/Colombo

#### RAG Service (Python 3.12)
- Base image: python:3.12.10-bookworm
- Uses Poetry for dependency management
- Contains ML/AI capabilities for RAG functionality

#### Database (PostgreSQL)
- Image: postgres:17
- Includes initial database setup script
- Persistent volume for data storage

### Running with Docker Compose

1. Make sure Docker Desktop is running
2. Navigate to the project root directory
3. Run the following command:
   ```bash
   docker compose up -d --remove-orphans
   ```

This will:
- Build all service images
- Create a PostgreSQL database with initial data
- Start all services in the correct order
- Set up networking between containers
- Configure persistent volume for database

### Docker Environment Variables

1. PostgreSQL Configuration:
   - Username: user
   - Password: user
   - Database: eduguard
   - Data directory: /var/lib/postgresql/data

### Accessing Dockerized Services

The services will be available at the same ports as the local setup:
- Frontend: http://localhost:4500
- Backend: http://localhost:8080
- RAG Service: http://localhost:5000
- PostgreSQL: localhost:5432

### Docker Volume Management

A persistent volume 'postgres_data' is created for the database to ensure data persists between container restarts.

### Troubleshooting Docker Setup

1. If services fail to start:
   - Check Docker logs: `docker compose logs [service_name]`
   - Ensure all required ports are available
   - Verify Docker Desktop is running with sufficient resources

2. To rebuild specific service:
   ```bash
   docker compose up --build [service_name]
   ```

3. To reset everything:
   ```bash
   docker compose down -v
   docker compose up --build
   ```

# Test User Credentials
## Admin
   - Username : admin@gmail.com
   - Password : 123

## Lecturer
   - Username : rex@gmail.com
   - Password : 123

## Student 
   - Username : john@gmail.com
   - Password : 123