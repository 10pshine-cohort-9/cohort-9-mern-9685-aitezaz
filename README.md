# Notes Workspace: Full-Stack MERN Application

A production-grade, highly structured full-stack Notes web application built with the MERN stack (Node.js, Express, MongoDB with Mongoose, React.js, and Tailwind CSS). The application incorporates structured application logging with Pino, global exception handling middleware, comprehensive unit testing (Mocha and Chai for backend, Jest and React Testing Library for frontend), SonarQube code quality configuration, relational SQL database schema compatibility, and a distinct warm editorial design system.

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Technology Stack](#technology-stack)
3. [Architecture and Design Principles](#architecture-and-design-principles)
4. [Key Features](#key-features)
5. [Database Architecture](#database-architecture)
   - [MongoDB Document Schemas](#mongodb-document-schemas)
   - [Relational SQL Schema (MySQL / PostgreSQL)](#relational-sql-schema-mysql--postgresql)
6. [Application Logging (Pino)](#application-logging-pino)
7. [Exception Handling Strategy](#exception-handling-strategy)
8. [Backend API Reference](#backend-api-reference)
9. [Frontend Application Architecture](#frontend-application-architecture)
10. [Testing Suite](#testing-suite)
    - [Backend Unit and Integration Tests (Mocha and Chai)](#backend-unit-and-integration-tests-mocha-and-chai)
    - [Frontend Component Tests (Jest and RTL)](#frontend-component-tests-jest-and-rtl)
11. [SonarQube Integration](#sonarqube-integration)
12. [Installation and Local Setup](#installation-and-local-setup)
13. [Project Directory Structure](#project-directory-structure)

---

## Project Overview

The Notes Workspace is designed to provide authenticated users with a secure, private, and distraction-free environment for note taking, rich text formatting, task organization, and data export. Each user's notes and workspace data are strictly isolated. The application includes real-time synchronization capabilities, automated reading metrics calculation, advanced search indexing, soft deletion with restoration capabilities, and multi-format exports.

---

## Technology Stack

### Backend
- Runtime: Node.js (v18+)
- Web Framework: Express.js (v4.21+)
- Database Adapter: Mongoose (v8.12+)
- Real-Time Communication: Socket.IO (v4.8+)
- Structured Logging: Pino (v9.6+), Pino-HTTP (v10.4+), Pino-Pretty (v13.0+)
- Security and Optimization: Helmet, CORS, Compression, Express-Rate-Limit
- Authentication and Validation: JSON Web Tokens (jsonwebtoken), bcryptjs, Joi
- Testing: Mocha (v11+), Chai (v4.5+), Supertest (v7+), MongoMemoryServer (v10+)
- Package Manager: pnpm

### Frontend
- Core Library: React.js (v18.3+)
- Build Tool: Vite (v6.1+)
- Styling: Tailwind CSS (v3.4+) with custom design tokens
- Icons: Lucide React (v0.475+)
- HTTP and WebSocket Clients: Axios (v1.7+), Socket.IO Client (v4.8+)
- Testing: Jest (v29.7+), React Testing Library (v16.2+), Babel-Jest

### Code Quality and Analysis
- SonarQube Scanner configuration (`sonar-project.properties`)
- LCOV code coverage reporting (c8 for backend, Jest coverage for frontend)

---

## Architecture and Design Principles

The application adheres to a clean layered architecture:
1. Controllers Layer: Handles incoming HTTP requests, input validation parsing, and status responses.
2. Services Layer: Contains business domain logic, data aggregations, and export transformations.
3. Data Access / Models Layer: Defines schemas, validation constraints, compound indexes, and lifecycle hooks.
4. Middleware Layer: Encapsulates cross-cutting concerns including authentication, structured request logging, rate limiting, and centralized error handling.
5. Sockets Layer: Manages real-time event broadcasting and user room management.

---

## Key Features

### 1. User Authentication and Account Management
- User registration with name, email, password, and custom avatar color.
- Secure login generating signed JWT bearer tokens.
- Password hashing using bcrypt with 10 salt rounds.
- User profile retrieval with dynamic workspace statistics calculation.
- Display name update, avatar color update, and password change endpoints.

### 2. Note Management Lifecycle
- Create, read, update, and delete notes.
- Rich text editing toolbar supporting headings (H1, H2, H3), bold, italic, underline, strikethrough, bullet lists, numbered lists, blockquotes, code blocks, and text highlights.
- Categorization through folders and custom tag taxonomy.
- Pin to top functionality ensuring priority notes stay at the top of lists.
- Favorite marking for rapid access.
- Soft delete (Trash Bin) enabling item restoration or permanent purge.
- Empty Trash feature to delete all trashed notes in bulk.
- Note duplication with automated naming.
- Live word count and estimated reading time calculation.

### 3. Search, Filtering, and Sorting
- Debounced keyword search across titles, note content, and tags.
- Tag filter chips and folder/category filtering.
- Multi-criteria sorting by update time, creation time, alphabetical title, and note length.
- Grid view and List view toggles.

### 4. Data Export and Import
- Export notes to JSON (complete backup), Markdown (.md), Plain Text (.txt), and standalone styled HTML (.html).
- Import notes from uploaded JSON/Markdown files or raw pasted text.

### 5. Real-Time Synchronization
- Socket.IO connection authenticated via JWT handshake.
- Real-time event broadcasting for note creation, modification, trashing, restoration, and deletion across concurrent client sessions.

### 6. Design System
- Custom palette centered on Warm Terracotta (`#C85A32`), Forest Sage (`#2E473B`), Ochre Amber (`#D9822B`), and Warm Canvas surfaces (`#FBF9F5` in light mode, `#181716` in dark mode).
- Complete light and dark mode support with persistent user preferences.

---

## Database Architecture

### MongoDB Document Schemas

#### User Schema (`backend/models/User.js`)
- `name` (String, required, minlength: 2, maxlength: 60)
- `email` (String, required, unique, lowercase, indexed)
- `password` (String, required, minlength: 6, select: false)
- `avatarColor` (String, default: `#C85A32`)
- `themePreference` (String, enum: `['light', 'dark']`, default: `'light'`)
- `isActive` (Boolean, default: true)
- `lastLoginAt` (Date)
- `timestamps` (createdAt, updatedAt)

#### Note Schema (`backend/models/Note.js`)
- `user` (ObjectId, ref: `'User'`, required, indexed)
- `title` (String, default: `'Untitled Note'`, maxlength: 250)
- `content` (String, plain text representation)
- `richContent` (String, HTML/rich format)
- `tags` (Array of Strings, indexed)
- `category` (String, default: `'General'`)
- `color` (String, enum: `['warm-stone', 'terracotta', 'forest-sage', 'ochre-amber', 'olive-slate', 'warm-sand', 'espresso']`)
- `isPinned` (Boolean, default: false, indexed)
- `isFavorite` (Boolean, default: false, indexed)
- `isArchived` (Boolean, default: false, indexed)
- `isTrashed` (Boolean, default: false, indexed)
- `trashedAt` (Date, default: null)
- `wordCount` (Number, auto-computed)
- `readingTime` (Number, auto-computed in minutes)
- `version` (Number, incremented on content edit)
- Indexes:
  - `{ user: 1, isTrashed: 1, isArchived: 1, isPinned: -1, updatedAt: -1 }`
  - `{ user: 1, tags: 1 }`
  - Full-text index: `{ title: 'text', content: 'text', tags: 'text' }`

---

### Relational SQL Schema (MySQL / PostgreSQL)

For relational database deployments, the schema is provided in `sql/schema.sql`:

- `users` table: id (UUID), name, email (UNIQUE), password_hash, avatar_color, theme_preference, is_active, last_login_at, created_at, updated_at.
- `notes` table: id (UUID), user_id (FK), title, content, rich_content, category, color, is_pinned, is_favorite, is_archived, is_trashed, trashed_at, word_count, reading_time_min, version, timestamps, FULLTEXT index on (title, content).
- `tags` table: id (UUID), user_id (FK), name, created_at, UNIQUE constraint on (user_id, name).
- `note_tags` table: note_id (FK), tag_id (FK), PRIMARY KEY (note_id, tag_id).
- `note_revisions` table: id (UUID), note_id (FK), user_id (FK), title, content, version, created_at.

---

## Application Logging (Pino)

The backend implements structured JSON logging using Pino:
- Request correlation: Every incoming request receives a unique identifier (`x-request-id`) via UUIDv4.
- HTTP Request Logger (`pino-http`): Automatically records request method, path, remote IP, user-agent, response status code, and latency in milliseconds.
- Sensitive Data Redaction: Passwords, authorization tokens, and credentials are redacted from log outputs automatically.
- Log Formatting: In development, `pino-pretty` formats log lines for readability. In production, raw single-line JSON logs are emitted for log aggregators (e.g. Datadog, CloudWatch, ELK).

---

## Exception Handling Strategy

The application employs a centralized exception handling architecture:
- `AppError` base class: Captures operational status codes and error details.
- Derived Error Classes: `BadRequestError` (400), `UnauthorizedError` (401), `ForbiddenError` (403), `NotFoundError` (404), `ConflictError` (409), `ValidationError` (422).
- Global Error Middleware (`backend/middleware/errorHandler.js`):
  - Catches Mongoose `CastError` (invalid ObjectId) and transforms it into a 400 Bad Request.
  - Catches Mongoose duplicate key errors (code 11000) and formats a 409 Conflict.
  - Catches Mongoose and Joi validation errors and maps them to standard 422 Unprocessable Entity structures with field-level details.
  - Catches JWT validation/expiration errors and maps them to 401 Unauthorized.
  - Emits structured error logs through Pino with full stack traces.
  - Sanitizes client responses in production by suppressing internal stack traces.

---

## Backend API Reference

Base URL: `/api/v1`

### Authentication Endpoints (`/auth`)

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/register` | Register a new user account | No |
| `POST` | `/auth/login` | Authenticate user and issue JWT | No |
| `POST` | `/auth/logout` | Client sign out | No |
| `GET` | `/auth/profile` | Fetch user profile and workspace stats | Yes (Bearer) |
| `PUT` | `/auth/profile` | Update user display name and avatar | Yes (Bearer) |
| `PUT` | `/auth/change-password` | Update account password | Yes (Bearer) |

### Note Endpoints (`/notes`)

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/notes` | List notes (supports `view`, `search`, `tag`, `category`, `sortBy`, `order`, `page`, `limit`) | Yes (Bearer) |
| `POST` | `/notes` | Create a new note | Yes (Bearer) |
| `GET` | `/notes/:id` | Get note by ID | Yes (Bearer) |
| `PUT` | `/notes/:id` | Update note details | Yes (Bearer) |
| `DELETE` | `/notes/:id` | Move note to Trash (soft delete) | Yes (Bearer) |
| `DELETE` | `/notes/:id/permanent` | Permanently delete note | Yes (Bearer) |
| `PATCH` | `/notes/:id/restore` | Restore note from Trash | Yes (Bearer) |
| `DELETE` | `/notes/trash/empty` | Empty all notes in Trash | Yes (Bearer) |
| `PATCH` | `/notes/:id/pin` | Toggle note pinned status | Yes (Bearer) |
| `PATCH` | `/notes/:id/favorite` | Toggle note favorite status | Yes (Bearer) |
| `PATCH` | `/notes/:id/archive` | Toggle note archive status | Yes (Bearer) |
| `POST` | `/notes/:id/duplicate` | Duplicate an existing note | Yes (Bearer) |

### Metadata Endpoints (`/meta`)

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/meta/tags` | Retrieve distinct tags and note counts | Yes (Bearer) |
| `GET` | `/meta/categories` | Retrieve distinct folders and note counts | Yes (Bearer) |

### Export and Import Endpoints (`/data`)

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/data/export` | Export notes (`format=json\|markdown\|text\|html`) | Yes (Bearer) |
| `POST` | `/data/import` | Batch import notes from JSON or text | Yes (Bearer) |

### Health Check

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/health` | Server status, uptime, and timestamp | No |

---

## Frontend Application Architecture

### State Management and Contexts
- `AuthContext`: Manages authenticated user state, JWT storage, profile updates, and triggers WebSocket connection initialization.
- `NoteContext`: Controls the active notes array, active view mode, tag and category filters, search input state, sorting parameters, and listens for real-time WebSocket events.
- `ThemeContext`: Toggles between light mode and dark mode, syncing with `document.documentElement` and localStorage.

### Core Component Structure
- `components/auth/`: Contains `LoginForm`, `RegisterForm`, and `AuthPage` (split showcase view).
- `components/notes/`: Contains `NoteCard`, `NoteGrid`, `NoteEditor` (rich text toolbar with formatting commands, tag input, color picker), `SearchBar`, and `TagFilter`.
- `components/profile/`: Contains `UserProfileModal` showing workspace analytics and password management.
- `components/export/`: Contains `ExportImportModal` for file download and upload workflows.
- `components/common/`: Contains `Navbar`, `Sidebar`, `Modal`, and `Toast`.

---

## Testing Suite

### Backend Unit and Integration Tests (Mocha and Chai)

The backend test suite uses Mocha, Chai, Supertest, and MongoMemoryServer for isolated database execution.

Test files located in `backend/test/`:
- `setup.js`: Manages in-memory MongoDB instance lifecycle.
- `auth.test.js`: Tests registration, duplicate email handling, validation failures, login authentication, and profile queries.
- `note.test.js`: Tests note creation, text search, pagination, pin toggles, soft deletion, restoration, and tenant isolation between distinct users.
- `export.test.js`: Tests JSON and Markdown exports, and batch note imports.
- `errorHandler.test.js`: Tests 404 route handling and unauthorized token rejection.

Command to run backend tests:
```bash
cd backend
pnpm test
```

Command to run with coverage report:
```bash
cd backend
pnpm test:coverage
```

### Frontend Component Tests (Jest and RTL)

The frontend test suite uses Jest, Babel, and React Testing Library with JSDOM.

Test files located in `frontend/src/test/`:
- `setup.js`: Polyfills window matchMedia and document execCommand.
- `AuthForm.test.jsx`: Tests LoginForm and RegisterForm rendering and validation.
- `NoteCard.test.jsx`: Tests note metadata rendering, pin toggle clicks, and editor opening.
- `NoteEditor.test.jsx`: Tests editor inputs, rich text area, and note creation triggers.
- `SearchBar.test.jsx`: Tests search input and view mode changes.
- `Dashboard.test.jsx`: Tests integration of navbar, sidebar, and note views.

Command to run frontend tests:
```bash
cd frontend
pnpm test
```

Command to run with coverage report:
```bash
cd frontend
pnpm test:coverage
```

---

## SonarQube Integration

SonarQube scanner configuration is defined in `sonar-project.properties`:
- Sources monitored: `backend`, `frontend/src`
- Test inclusions: `backend/test`, `frontend/src/test`
- Coverage reporting paths: `backend/coverage/lcov.info`, `frontend/coverage/lcov.info`
- Exclusions configured for build directories, vendor files, and environment files.

To run a scan with SonarQube Scanner CLI:
```bash
sonar-scanner
```

---

## Installation and Local Setup

### Prerequisites
- Node.js (v18 or higher)
- pnpm package manager (`npm install -g pnpm`)
- MongoDB (local instance or MongoDB Atlas connection string)

### 1. Clone Repository
```bash
git clone https://github.com/zazcodesdev/cohort-9-mern-9685-aitezaz.git
cd cohort-9-mern-9685-aitezaz
```

### 2. Backend Setup
```bash
cd backend

# Install dependencies
pnpm install

# Setup environment variables
cp .env.example .env

# Run development server
pnpm dev
```
The backend API server will run at `http://localhost:5000`.

### 3. Frontend Setup
```bash
cd ../frontend

# Install dependencies
pnpm install

# Run frontend development server
pnpm dev
```
The frontend application will be accessible at `http://localhost:3000`.

---

## Project Directory Structure

```
cohort-9-mern-9685-aitezaz/
├── backend/
│   ├── config/
│   │   ├── database.js          # Mongoose connection and health checks
│   │   ├── env.js               # Environment variables configuration
│   │   └── logger.js            # Pino structured logger configuration
│   ├── controllers/
│   │   ├── authController.js    # Authentication and profile controllers
│   │   ├── exportController.js  # Export and import controllers
│   │   ├── noteController.js    # Note CRUD, pin, archive, trash controllers
│   │   └── tagController.js     # Tag and category metadata controllers
│   ├── middleware/
│   │   ├── auth.js              # JWT Bearer token verification
│   │   ├── errorHandler.js      # Global error and 404 handler
│   │   ├── rateLimiter.js       # Rate limiting configuration
│   │   ├── requestLogger.js     # Pino HTTP request logging
│   │   └── validate.js          # Joi schema validation middleware
│   ├── models/
│   │   ├── Note.js              # Note Mongoose schema and indexes
│   │   └── User.js              # User Mongoose schema with bcrypt hashing
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── exportRoutes.js
│   │   ├── index.js
│   │   ├── noteRoutes.js
│   │   └── tagRoutes.js
│   ├── services/
│   │   ├── authService.js
│   │   ├── exportService.js
│   │   └── noteService.js
│   ├── sockets/
│   │   └── noteSocket.js        # Socket.IO event handler
│   ├── test/
│   │   ├── auth.test.js
│   │   ├── errorHandler.test.js
│   │   ├── export.test.js
│   │   ├── note.test.js
│   │   └── setup.js
│   ├── app.js                   # Express application setup
│   ├── server.js                # HTTP server and shutdown lifecycle
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── auth/            # LoginForm, RegisterForm, AuthPage
│   │   │   ├── common/          # Navbar, Sidebar, Modal, Toast
│   │   │   ├── dashboard/       # Dashboard view
│   │   │   ├── export/          # ExportImportModal
│   │   │   ├── notes/           # NoteCard, NoteGrid, NoteEditor, SearchBar, TagFilter
│   │   │   └── profile/         # UserProfileModal
│   │   ├── context/
│   │   │   ├── AuthContext.jsx  # Authentication state and tokens
│   │   │   ├── NoteContext.jsx  # Notes state, filters, search, socket events
│   │   │   └── ThemeContext.jsx # Light and dark theme state
│   │   ├── hooks/
│   │   │   └── useDebounce.js   # Debounce hook for search input
│   │   ├── services/
│   │   │   ├── api.js           # Axios instance with interceptors
│   │   │   ├── authApi.js
│   │   │   ├── notesApi.js
│   │   │   └── socket.js        # Socket.IO client setup
│   │   ├── test/
│   │   │   ├── AuthForm.test.jsx
│   │   │   ├── Dashboard.test.jsx
│   │   │   ├── NoteCard.test.jsx
│   │   │   ├── NoteEditor.test.jsx
│   │   │   ├── SearchBar.test.jsx
│   │   │   └── setup.js
│   │   ├── App.jsx
│   │   ├── index.css            # Tailwind and theme CSS definitions
│   │   └── main.jsx
│   ├── index.html
│   ├── jest.config.cjs
│   ├── babel.config.cjs
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── package.json
├── sql/
│   └── schema.sql               # Relational database DDL schema
├── sonar-project.properties     # SonarQube quality analysis configuration
├── .gitignore
└── README.md
```
