# WithinU

WithinU is an anonymous campus message board for TCET students.

## What it does

- checks whether the user is on campus
- gives the user an anonymous token
- lets the user claim a temporary username
- shows rooms and real-time messages

## Stack

- Frontend: React, Vite, Tailwind CSS
- Backend: Node.js, Express, Socket.IO
- Database: PostgreSQL with PostGIS
- Deployment: Docker + Docker Compose

## Run with Docker

```bash
cd backend
cp .env.example .env
docker compose up --build
```

Open:
- Frontend: http://localhost:80
- Backend: http://localhost:8080

## Main Flow

1. User opens the app.
2. Frontend asks for location.
3. Backend checks campus boundary in PostGIS.
4. If inside campus, backend returns a JWT.
5. User claims a username.
6. User joins a room.
7. Messages load through HTTP and update in real time through Socket.IO.

## API

- `POST /v1/token/geo` - verify location
- `POST /v1/token/username` - claim username
- `GET /v1/rooms` - list rooms
- `GET /v1/messages?room_id=...` - load messages
- `POST /v1/messages` - send message

## Notes

- `JWT_SECRET` is required in `backend/.env`
- messages are sanitized on the server
- rate limiting is enabled for geo checks and posting messages