# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview
- Backend service built with Node.js and Express.
- Data storage using MongoDB via Mongoose.
- Organized into models, routes, middleware, and providers.
- Authentication handled via JWT.

## Key Directories
- `backend/src/models/` – Mongoose schemas (`User.js`, `Job.js`, `Internship.js`, `Lead.js`, `Application.js`, `Agent.js`, `AISettings.js`, `Resume.js`).
- `backend/src/routes/` – API route handlers (`auth.js`, `jobs.js`, `leads.js`, `ai.js`).
- `backend/src/middleware/` – Core middleware (`auth.js`, `errorHandler.js`).
- `backend/src/providers/` – Integration with external AI services (`openai.provider.js`, `openrouter.provider.js`, `gemini.provider.js`).

## Development Scripts
- `npm run dev`: Starts the server in development mode with nodemon (`src/server.js`).
- `npm start`: Starts the server in production mode.

## Environment
- Environment variables are defined in `backend/.env.example`. Copy this file to `backend/.env` and fill in required values before running.

## Testing
- No test suite is currently included. To add tests, create test files in a `__tests__` or `tests/` directory and execute using a test runner such as Jest or Mocha.

## Adding New Features
- Follow the existing MVC pattern: place schema in `models`, route logic in `routes`, business logic in controllers (if introduced), and any external service calls in `providers`.
- Ensure new routes are added to `backend/src/routes/index.js` for proper mounting.

## Security
- Authentication uses JWT; ensure new endpoints validate tokens via the `auth` middleware.
- Input validation uses `joi`; adhere to existing validation schemas.