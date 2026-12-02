# Campus Event Management System

A responsive full-stack campus event management application built with React, Vite, Express, and MongoDB.

## Features

- Modern homepage with featured and upcoming events
- Student dashboard with registration and event statistics
- Create, read, update, and delete events
- Search events by title, description, or location
- Filter events by category and status
- Register for events and cancel registrations
- Capacity limits and duplicate registration prevention
- Responsive desktop and mobile layouts
- Server-side validation and centralized API error handling

## Project Structure

```text
student-manage/
├── src/                 # React frontend
├── server/
│   └── src/
│       ├── models/      # Mongoose models
│       ├── routes/      # REST API routes
│       ├── index.js     # Express server
│       └── seed.js      # MongoDB seed script
├── package.json         # Frontend and development scripts
└── vite.config.js       # Vite and API proxy configuration
```

## Prerequisites

- Node.js 20 or newer
- npm
- MongoDB Community Server running locally, or a MongoDB Atlas connection string

## Setup

Install frontend dependencies:

```powershell
npm install
```

Install API dependencies:

```powershell
npm install --prefix server
```

Create the API environment file:

```powershell
Copy-Item server/.env.example server/.env
```

Edit `server/.env` if needed:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/campus-events
```

Start MongoDB, then seed the database:

```powershell
npm run seed
```

## Run the Application

Start the React app and Express API together:

```powershell
npm run dev
```

Open `http://localhost:5173`.

The API health endpoint is available at `http://localhost:5000/api/health`.

## REST API

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/events` | List and filter events |
| GET | `/api/events/stats` | Dashboard statistics |
| GET | `/api/events/:id` | Get one event |
| POST | `/api/events` | Create an event |
| PUT | `/api/events/:id` | Update an event |
| DELETE | `/api/events/:id` | Delete an event |
| POST | `/api/events/:id/register` | Register a student |
| DELETE | `/api/events/:id/register` | Cancel registration |

## Validation

Build the frontend:

```powershell
npm run build
```

Run the frontend linter:

```powershell
npm run lint
```
