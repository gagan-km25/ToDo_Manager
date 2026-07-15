# TaskFlow — Task Management Application

A full-stack task management app built with **Angular** (standalone components), **Node.js / Express**, and **MongoDB**. Users can register, log in, and manage their own tasks with a live dashboard and search.

---

## Project Overview

TaskFlow lets each user register an account, log in securely, and manage a private list of tasks (create, view, update, delete). A dashboard summarizes total/completed/pending tasks, and a search bar filters tasks by title in real time. Every task is scoped to its owner — users can never see or modify another user's tasks.

---

## Features

- **Authentication** — register, login, logout, JWT-protected routes, hashed passwords (bcrypt)
- **Task CRUD** — create, read, update, delete, each task has title, description, status, and due date
- **Per-user isolation** — every task query is filtered by the authenticated user's id, both in the API and at the database query level
- **Dashboard** — total tasks, completed, pending, in-progress, with a completion-rate bar
- **Search & filter** — live search by title (debounced) + filter by status
- **Responsive UI** — works on desktop and mobile, with a collapsible nav on small screens
- **Form validation** — client-side (Angular Reactive Forms) and server-side (express-validator + Mongoose schema validation), with clear success/error messages

---

## Tech Stack

| Layer      | Technology                                              |
|------------|-----------------------------------------------------------|
| Frontend   | Angular 17 (standalone components, signals, reactive forms) |
| Backend    | Node.js, Express                                         |
| Database   | MongoDB with Mongoose                                     |
| Auth       | JSON Web Tokens (JWT), bcryptjs for password hashing       |
| Validation | express-validator (server), Angular Reactive Forms (client) |

### Project structure

```
task-manager/
├── backend/
│   ├── config/           # MongoDB connection
│   ├── controllers/      # Route handler logic (auth, tasks)
│   ├── middleware/       # JWT auth guard, central error handler
│   ├── models/           # Mongoose schemas (User, Task)
│   ├── routes/           # Express routers + validation rules
│   ├── utils/            # asyncHandler, generateToken helpers
│   └── server.js         # App entry point
└── frontend/
    └── src/app/
        ├── core/          # services, guards, interceptors, models
        ├── features/      # auth (login/register), dashboard, tasks (list + form)
        └── shared/        # navbar
```

---

## Installation Steps

### Prerequisites
- Node.js 18+ and npm
- MongoDB running locally, or a free MongoDB Atlas cluster
- Angular CLI (`npm install -g @angular/cli`) — optional, `npx` also works

### 1. Clone / unzip the project
```bash
cd task-manager
```

### 2. Backend setup
```bash
cd backend
c
cp .env.example .env
# edit .env and set MONGO_URI and JWT_SECRET
```

### 3. Frontend setup
```bash
cd ../frontend
npm install
```

---

## Running the Backend

```bash
cd backend
npm run dev      # starts with nodemon on http://localhost:5000
# or
npm start        # plain node
```

The API exposes a health check at `GET /api/health`.

## Running the Frontend

```bash
cd frontend
npm start         # ng serve, runs on http://localhost:4200
```

The dev server is configured (`proxy.conf.json`) to forward any `/api/*` request to `http://localhost:5000`, so the Angular app and Express API can run side by side with no CORS friction during development.

Open **http://localhost:4200**, register a new account, and start creating tasks.

---

## API Summary

| Method | Endpoint                | Description                    | Auth |
|--------|--------------------------|---------------------------------|------|
| POST   | /api/auth/register       | Register a new user            | No   |
| POST   | /api/auth/login          | Log in, returns a JWT          | No   |
| GET    | /api/auth/me             | Get current user profile       | Yes  |
| POST   | /api/auth/logout         | Logout (client discards token) | Yes  |
| GET    | /api/tasks               | List current user's tasks (supports `?search=` and `?status=`) | Yes |
| GET    | /api/tasks/:id           | Get one task                   | Yes  |
| POST   | /api/tasks                | Create a task                  | Yes  |
| PUT    | /api/tasks/:id           | Update a task                  | Yes  |
| DELETE | /api/tasks/:id           | Delete a task                  | Yes  |
| GET    | /api/tasks/stats/summary | Dashboard counts                | Yes  |

---

## AI Tools Used

**Claude (Anthropic)** was used as the primary AI coding assistant throughout this project.

### Where AI helped
- Scaffolding the overall project structure (backend folder layout, Angular standalone-component architecture)
- Generating boilerplate for the Express routes, Mongoose schemas, and the JWT auth middleware
- Writing the Angular services (`AuthService`, `TaskService`), the auth guard, and the HTTP interceptor that attaches the JWT and handles 401s
- Drafting the reactive forms with validation for login, register, and the task create/edit modal
- Producing the initial CSS design tokens and component styling for a clean, responsive layout
- Writing this README

### What was implemented / reviewed manually
- Reviewing and adjusting the per-user data isolation logic (every task query filters by `req.user._id`) to make sure one user can never read or modify another user's tasks
- Verifying error-handling paths (invalid tokens, expired tokens, duplicate email registration, validation failures) return sensible HTTP status codes and messages
- Tuning the responsive breakpoints and mobile navigation behavior
- Deciding on the final folder structure and naming conventions to keep the codebase easy to navigate
- Manual testing of the full auth → dashboard → task CRUD → search flow end to end

---

## Challenges Faced

- **Keeping tasks strictly per-user**: every read/update/delete had to be scoped by both `_id` and `user` in the same Mongoose query, rather than fetching by `_id` alone and checking ownership afterward — the latter is an easy but insecure shortcut.
- **Token expiry UX**: making sure an expired/invalid JWT logs the user out cleanly and redirects to `/login` instead of leaving them on a broken screen — solved with a single HTTP interceptor that watches for 401 responses.
- **Balancing simplicity with structure**: it was tempting to add more features (labels, priorities, pagination), but the goal was a clean, understandable codebase that fully covers the required features rather than a sprawling one.

---

## Future Improvements

- Pagination and sorting for large task lists
- Task priority levels and tags/labels
- Password reset via email
- Refresh tokens for longer sessions without re-login
- Unit and integration tests (Jest for backend, Karma/Jasmine or Jest for frontend)
- Dark mode
- Drag-and-drop status updates (Kanban-style board)

---

## Deployment

The app is designed to run locally out of the box (see steps above). For deployment:
- **Backend**: any Node host (Render, Railway, Fly.io, etc.) — set `MONGO_URI` and `JWT_SECRET` as environment variables.
- **Frontend**: `ng build` produces static files in `dist/task-manager-frontend` that can be hosted on Netlify, Vercel, or any static host — point its API base URL (`src/environments/environment.prod.ts`) at your deployed backend URL.
- **Database**: MongoDB Atlas free tier works well for this.

This submission ships as a local-run project; no live deployment URL is included.
