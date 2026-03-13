# Backend API

## Setup

1. Copy `.env.example` to `.env` and update values.
2. Run `npm install`.
3. Start development server:
   - `npm run dev`

## Endpoints

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/refresh`
- `POST /api/auth/logout`
- `GET /api/moments` (JWT required)
- `GET /api/moments/:id` (JWT required)
- `POST /api/moments` (JWT required, multipart with photos)
- `PUT /api/moments/:id` (JWT required, multipart with photos)
- `DELETE /api/moments/:id` (JWT required)
