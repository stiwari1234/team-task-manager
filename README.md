# Team Task Manager

Full-stack assignment project for project planning, task assignment, status tracking, dashboard metrics, and role-based access control.

## Features

- Signup and login with JWT authentication
- Admin and Member roles
- Admin project creation with team member assignment
- Admin task creation with assignee, priority, status, and due date
- Members can view assigned/team work and update their own task status
- Dashboard metrics for completion, overdue work, upcoming work, and status counts
- SQL persistence with Spring Data JPA, H2 for local dev, PostgreSQL-ready config for Railway

## Tech Stack

- Backend: Java 21, Spring Boot 3, Spring Security, JWT, Spring Data JPA
- Database: H2 locally, PostgreSQL on Railway
- Frontend: React 18, Vite
- Deployment: Dockerfile plus `railway.json`

## Demo Accounts

The backend seeds these accounts on first startup:

- Admin: `admin@taskmanager.dev` / `password123`
- Member: `maya@taskmanager.dev` / `password123`
- Member: `jordan@taskmanager.dev` / `password123`

## Local Run

From the project root:

```bash
npm install
npm run dev
```

That starts the React frontend. Run the backend in a second terminal:

```bash
npm run dev:backend
```

Or run each app from its own folder:

Backend:

```bash
cd backend
mvn spring-boot:run
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. Vite proxies `/api` to `http://localhost:8080`.

## API Overview

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/dashboard`
- `GET /api/team`
- `GET /api/projects`
- `POST /api/projects` Admin
- `PUT /api/projects/{projectId}/members` Admin
- `GET /api/tasks`
- `POST /api/tasks` Admin
- `PUT /api/tasks/{taskId}` Admin
- `PATCH /api/tasks/{taskId}/status` Admin or assigned member
- `DELETE /api/tasks/{taskId}` Admin
- `GET /api/health`

## PostgreSQL Local Option

```bash
cd backend
docker compose up -d
```

Then run the backend with:

```bash
SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/taskmanager \
SPRING_DATASOURCE_USERNAME=taskmanager \
SPRING_DATASOURCE_PASSWORD=taskmanager \
SPRING_DATASOURCE_DRIVER_CLASS_NAME=org.postgresql.Driver \
mvn spring-boot:run
```

## Railway Deployment

This repo is ready for a single Railway service. The root `Dockerfile` builds the React app, copies it into Spring Boot static assets, and serves the API and UI from the same Railway URL.

1. Push this repository to GitHub.
2. Create a new Railway project from the GitHub repo.
3. Add a Railway PostgreSQL database.
4. Set backend variables on the app service:

```text
SPRING_DATASOURCE_URL=jdbc:postgresql://<host>:<port>/<database>
SPRING_DATASOURCE_USERNAME=<username>
SPRING_DATASOURCE_PASSWORD=<password>
SPRING_DATASOURCE_DRIVER_CLASS_NAME=org.postgresql.Driver
APP_JWT_SECRET=<at-least-32-character-secret>
```

5. Deploy. Health check path: `/api/health`.

## Submission Checklist

- Live URL from Railway
- GitHub repository URL
- README
- 2 to 5 minute demo video covering login, Admin project/task creation, Member status update, and dashboard metrics
