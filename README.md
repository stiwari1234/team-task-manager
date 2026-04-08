# Skill Tracker Application

A modern full stack project built with Spring Boot and React.js to help users track skills, set learning goals, and visualize growth over time.

## Why This Project Is Valuable

This project goes beyond basic CRUD and targets a practical modern use case:

- Track technical and professional skills in one place
- Measure confidence, priority, and last practiced date
- Create learning goals with deadlines and progress status
- Surface dashboard insights for focused upskilling
- Provide a clean portfolio-ready product structure

## Proposed MVP

### Core features

- Dashboard with profile summary, top priorities, and insights
- Skill catalog with category, proficiency, confidence score, and trend notes
- Learning goals linked to skills
- Deadline and status tracking for learning plans
- Starter analytics such as high-priority skills and skills needing attention

### Future-ready upgrades

- JWT authentication and user-specific data
- Resume/LinkedIn skill import
- AI-generated learning recommendations
- Progress history charts
- Team mode for managers and mentors

## Project Structure

```text
backend/   Spring Boot API
frontend/  React + Vite client
```

## Backend Stack

- Java 21+ compatible structure
- Spring Boot
- Spring Web
- Spring Data JPA
- H2 database
- Validation

## Frontend Stack

- React
- Vite
- Modern CSS with a polished dashboard UI

## Run Plan

### Backend

1. Install Maven or use Maven Wrapper files if added later
2. Open the `backend` folder
3. Run `mvn spring-boot:run`

### Frontend

1. Open the `frontend` folder
2. Run `npm install`
3. Run `npm run dev`

## API Preview

- `GET /api/dashboard`
- `GET /api/skills`
- `POST /api/skills`
- `GET /api/goals`
- `POST /api/goals`

## What We Built In This Starter

- Initial Spring Boot project structure
- Seed data for skills and goals
- Dashboard aggregation endpoint
- React dashboard with cards, tables, and learning plan view
- API service layer with local fallback data for smoother development

## Suggested Next Steps

1. Add authentication
2. Add edit/delete flows on frontend
3. Add progress history charts
4. Replace H2 with PostgreSQL
5. Deploy backend and frontend separately
