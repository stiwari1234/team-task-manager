# newSkillTracker

`newSkillTracker` is a full-stack skill tracking application built with `Spring Boot`, `React`, and `PostgreSQL`.
It was adapted from your original Node/Express skill tracker and now includes:

- JWT-based authentication
- skill tracking and goal management
- assessments and training recommendations
- personalized roadmap generation with progress tracking
- PostgreSQL configuration for `SkillTrackerDB`

## Project Structure

```text
newSkillTracker/
  backend/   Spring Boot 3 API
  frontend/  React + Vite client
```

## Backend Stack

- Java 21
- Spring Boot 3
- Spring Security + JWT
- Spring Data JPA
- PostgreSQL

## Frontend Stack

- React 18
- Vite
- Fetch-based API integration

## PostgreSQL Configuration

The backend is already configured for your database details in
[application.yml](/Users/sumit/Documents/New%20project/newSkillTracker/backend/src/main/resources/application.yml).

- Database: `SkillTrackerDB`
- Username: blank
- Password: blank
- URL: `jdbc:postgresql://localhost:5432/SkillTrackerDB`

This matches the setup you described for DBeaver.

## Main API Endpoints

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/dashboard`
- `GET /api/skills`
- `POST /api/skills`
- `GET /api/goals`
- `POST /api/goals`
- `GET /api/roadmaps`
- `POST /api/roadmaps`
- `PATCH /api/roadmaps/{roadmapId}/steps/{stepId}/toggle`
- `GET /api/assessments`
- `POST /api/assessments/{id}/submit`
- `GET /api/training`

## Run the Project

### Backend

```bash
cd backend
mvn spring-boot:run
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

## Notes

- The backend seeds a demo user:
  - Email: `demo@skilltracker.dev`
  - Password: `password123`
- Roadmaps are now persisted in PostgreSQL instead of Firebase/Mongo-style storage.
- If PostgreSQL is not running locally, the backend will not start successfully until `SkillTrackerDB` is available.
