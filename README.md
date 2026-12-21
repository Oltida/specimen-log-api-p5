# Specimen Log API

## Project 5 update: login and per-user data

- Live API: https://specimen-log-api-p5.vercel.app
- Live site: https://specimen-log-web.vercel.app
- Site repo: https://github.com/Oltida/specimen-log-web

Every `/specimens` route now needs a login. The site sends `Authorization: Bearer <token>` and the API asks Supabase whose token it is before the route runs. No token or a made-up token gets a 401.

Reading is **private**: each user only sees their own specimens. Every row has a `user_id` that comes from the verified token, never from the request body. If you ask for someone else's row you get a 404 and the row doesn't change.

**Track A (Row Level Security):** RLS is on for the `specimens` table with a policy for select, insert, update and delete. The specimen routes run as the logged-in user (publishable key plus their token), so the database decides what they can touch, not just my code.

### Run it locally

1. `npm install`
2. Copy `.env.example` to `.env` and fill in the values
3. `npm run dev` (runs on http://localhost:3000)

### Environment variables (names only)

- `SUPABASE_URL`
- `SUPABASE_SECRET_KEY` (secret, never goes in the site)
- `SUPABASE_PUBLISHABLE_KEY`
- `CORS_ORIGINS` (allowed site addresses separated by commas, no slash at the end)

A REST API for managing specimen records, including plants, insects, birds, and fungi.

Built with Express, TypeScript, and Supabase. Deployed on Vercel.

**Live API:** https://specimen-log-api.vercel.app

## Technologies
- Express
- TypeScript
- Supabase
- Vercel

## Run Locally

```bash
npm install
```

Create a `.env` file with:

```env
SUPABASE_URL=your_supabase_url
SUPABASE_SECRET_KEY=your_supabase_secret_key
```

Start the server:

```bash
npm run dev
```

## API Endpoints

Base URL: `https://specimen-log-api.vercel.app`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/specimens` | Get all specimens |
| GET | `/specimens/:id` | Get one specimen |
| POST | `/specimens` | Create a specimen |
| PUT | `/specimens/:id` | Update a specimen |
| DELETE | `/specimens/:id` | Delete a specimen |

### Query Parameters

- `category` filters by category
- `rarity` filters by rarity
- `sort=date_found` sorts by date found

### POST / PUT Request Body

```json
{
  "species_name": "Blue jay",
  "category": "bird",
  "rarity": "uncommon",
  "habitat": "Woodlands",
  "date_found": "2026-11-26",
  "notes": "Spotted near the park"
}
```

Required: `species_name`, `category`.

### Example Response

```json
{
  "id": 5,
  "species_name": "Blue jay",
  "category": "bird",
  "rarity": "uncommon"
}
```

### Status Codes

- `200` Successful request
- `201` Created
- `204` Deleted
- `400` Invalid request
- `401` Missing or invalid token
- `404` Not found
- `500` Server error

## Database

Specimen records are stored in Supabase. Secret credentials are kept in environment variables and are not committed to GitHub.