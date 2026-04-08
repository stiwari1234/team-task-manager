# Skill Tracker Application

Full stack `Skill Tracker Application` built with `Spring Boot`, `Spring Security`, `JWT`, `JPA`, `React`, and `PostgreSQL-ready` configuration.

## What This Is Now

This is no longer a static dashboard starter. The project now behaves like a real application:

- user registration and login with JWT authentication
- user-owned skills, goals, assessments, and training resources
- database persistence with PostgreSQL support and H2 fallback for local development
- dashboard insights based on real skill and assessment data
- skill assessments that update confidence and proficiency
- training resources that help users improve after weak scores

## Modern Product Scope

This version is designed to look relevant in the current market because it mixes:

- personal skill tracking
- measurable self-assessment
- guided training
- secure account-based experience
- backend architecture that reflects production patterns

That makes it much stronger than a normal CRUD portfolio project.

## Tech Stack

### Backend

- Java 21
- Spring Boot 3
- Spring Security
- JWT authentication
- Spring Data JPA
- PostgreSQL
- H2 for quick local fallback

### Frontend

- React
- Vite
- modern responsive dashboard UI
- authenticated API integration

## Main Features

- Register and log in securely
- Track skills with category, current confidence, target score, and priority
- Create learning goals tied to specific skills
- Take skill assessments
- Update skill confidence based on test performance
- Review training resources for focused improvement
- See dashboard insights generated from goals, assessments, and skill gaps

## Demo User

The backend seeds a demo account on startup:

- Email: `demo@skilltracker.dev`
- Password: `password123`

## Project Structure

```text
backend/   Spring Boot API
frontend/  React client
```

## Important Backend API Groups

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/dashboard`
- `GET /api/skills`
- `POST /api/skills`
- `GET /api/goals`
- `POST /api/goals`
- `GET /api/assessments`
- `POST /api/assessments/{id}/submit`
- `GET /api/training`

## Database Setup

The backend is configured to work in two ways:

### Option 1: Quick local development

Uses in-memory H2 by default with no external database required.

### Option 2: PostgreSQL

A Docker Compose setup is included in [backend/docker-compose.yml](/Users/sumit/Documents/New%20project/backend/docker-compose.yml).

Run PostgreSQL:

```bash
cd backend
docker compose up -d
```

Then start the backend with environment variables:

```bash
SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/skilltracker \
SPRING_DATASOURCE_USERNAME=skilltracker \
SPRING_DATASOURCE_PASSWORD=skilltracker \
SPRING_DATASOURCE_DRIVER_CLASS_NAME=org.postgresql.Driver
```

## Run Instructions

### Frontend

```bash
cd frontend
npm install
npm run dev
```

### Backend

Maven is required to run the backend. If Maven is installed:

```bash
cd backend
mvn spring-boot:run
```

## What Was Verified

- React dependencies installed successfully
- Frontend production build passed with `npm run build`

## What Could Not Be Verified Here

- Backend compile/run was not executed in this environment because `mvn` is not installed locally

## Best Next Steps

1. Add update and delete flows for skills and goals
2. Add role support such as mentor/admin
3. Add richer question banks and generated quizzes
4. Add progress charts and score history
5. Add refresh tokens and stronger auth lifecycle handling
6. Add tests for auth, dashboard, and assessment scoring
