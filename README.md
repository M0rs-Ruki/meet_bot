# Meet - MERN Stack Project

A full-stack application with MongoDB, Express, React, and Node.js.

## Project Structure

```
meet/
├── backend/          # Express + TypeScript backend
├── frontend/         # React + Vite + TypeScript frontend
├── package.json      # Root package.json with workspace scripts
└── pnpm-workspace.yaml  # pnpm workspace configuration
```

## Quick Start

### Install Dependencies

Install all dependencies for both backend and frontend:

```bash
pnpm install
```

### Development

**Start both servers with a single command:**

```bash
pnpm run dev
```

This will:
- Start the backend server on `http://localhost:5000` (or PORT from .env)
- Start the frontend dev server on `http://localhost:5173` (Vite default)
- Show logs from both servers in one terminal with color-coded prefixes:
  - `[BACKEND]` - Backend logs (blue)
  - `[FRONTEND]` - Frontend logs (green)

**To stop both servers:**
Press `Ctrl+C` once - this will stop both servers simultaneously.

### Individual Server Commands

You can also run servers individually:

```bash
# Backend only
pnpm run backend:dev

# Frontend only
pnpm run frontend:dev
```

### Production

**Build both projects:**
```bash
pnpm run build
```

**Start both in production mode:**
```bash
pnpm start
```

## Available Commands

### Root Level (Run from `/meet` directory)

| Command | Description |
|---------|-------------|
| `pnpm run dev` | Start both backend and frontend in development mode |
| `pnpm run build` | Build both backend and frontend |
| `pnpm start` | Start both servers in production mode |
| `pnpm run backend:dev` | Start only backend dev server |
| `pnpm run frontend:dev` | Start only frontend dev server |
| `pnpm run backend:build` | Build only backend |
| `pnpm run frontend:build` | Build only frontend |

### Backend Commands (Run from `/meet/backend`)

| Command | Description |
|---------|-------------|
| `pnpm run dev` | Start development server with nodemon |
| `pnpm run build` | Compile TypeScript to JavaScript |
| `pnpm start` | Start production server |

### Frontend Commands (Run from `/meet/frontend`)

| Command | Description |
|---------|-------------|
| `pnpm run dev` | Start Vite dev server |
| `pnpm run build` | Build for production |
| `pnpm run preview` | Preview production build |

## MongoDB with Docker

Start a MongoDB server with Docker (from the project root):

```bash
docker compose up -d
```

This runs MongoDB 7 on `localhost:27017` and creates a `meet` database. Your backend `.env` already uses `MONGODB_URI=mongodb://localhost:27017/meet`.

- Stop: `docker compose down`
- Stop and remove data: `docker compose down -v`

## Environment Setup

### Backend

1. Copy `.env.example` to `.env` in the backend directory:
```bash
cp backend/.env.example backend/.env
```

2. Update `backend/.env` with your configuration:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/meet
JWT_SECRET=your_secret_key_here
```

### Frontend

Create `frontend/.env` if needed:
```env
VITE_API_URL=http://localhost:5000
```

## Tech Stack

### Backend
- Node.js + Express
- TypeScript
- MongoDB + Mongoose
- JWT Authentication

### Frontend
- React 19
- Vite
- TypeScript
- Tailwind CSS v4
- TanStack Query
- shadcn/ui

## Package Manager

This project uses **pnpm** with workspaces for efficient dependency management.

## Troubleshooting

### Port Already in Use

If you get a "port already in use" error:
- Backend: Change `PORT` in `backend/.env`
- Frontend: Vite will automatically try the next available port

### Both Servers Not Starting

Make sure you're running commands from the root directory (`/meet`), not from individual project folders.

### Logs Not Showing

The `pnpm run dev` command uses `concurrently` to show logs from both servers. If logs aren't appearing, check:
1. Both servers are starting correctly individually
2. No port conflicts
3. Dependencies are installed (`pnpm install`)
