# Mini AI Assistant

A full-stack React + TypeScript assistant with rule-based and Claude modes, Express API, MongoDB conversation history, and Docker support.

## Requirements

- Node.js 20.19+ or 22.12+, npm
- MongoDB running locally or a MongoDB Atlas connection string
- Anthropic API key for Claude mode (rule-based mode works without it)

## Run locally

1. Copy `server/.env.example` to `server/.env` and set `MONGODB_URI`, `ANTHROPIC_API_KEY`, and optionally `CLIENT_ORIGIN`.
2. From this folder run `npm install`, `npm install --prefix server`, and `npm install --prefix client`.
3. Run `npm run dev`.
4. Open http://localhost:5173. The API listens on http://localhost:4000.

MongoDB is optional for answering: if it is unavailable, both modes still respond and the UI reports that history could not be saved. Claude mode requires a valid Anthropic key. The model is configurable with `ANTHROPIC_MODEL` (default `claude-sonnet-4-6`).

## API

- `GET /api/health` — server and database status
- `POST /api/assistant` — `{ "question": "...", "mode": "rule" | "claude" }`
- `GET /api/assistant/conversations?limit=20` — recent saved turns
- `DELETE /api/assistant/conversations` — clear saved turns

## Docker

With Docker Desktop installed, copy `server/.env.example` to `server/.env`, add the Anthropic key if desired, then run `docker compose up --build`. Visit http://localhost:5173. Compose starts MongoDB and the API; Vite serves the frontend in development mode.

## Deployment (Vercel + Render + MongoDB Atlas)

1. Create a MongoDB Atlas database and copy its connection string. Replace `<password>` with the database user's password.
2. In Render, create a new Blueprint from this GitHub repository and use `render.yaml`. Set `MONGODB_URI`, `ANTHROPIC_API_KEY`, and `CLIENT_ORIGIN` in the service settings. `CLIENT_ORIGIN` should be the Vercel site's origin, such as `https://your-app.vercel.app` (no trailing slash). Keep the Anthropic key secret.
3. In Vercel, import the same repository and set the project root directory to `client`. Add the environment variable `VITE_API_URL` with the Render service origin, such as `https://mini-ai-assistant-api.onrender.com` (do not add `/api`). Deploy the frontend.
4. Put the deployed Vercel origin into Render's `CLIENT_ORIGIN`, then redeploy the backend. Check `https://your-render-service.onrender.com/api/health` and try the app.

The Vercel project settings are in `client/vercel.json`; the Render service definition is in `render.yaml`. Hosting requires your own Vercel, Render, and MongoDB Atlas accounts. Add API keys and database credentials in the hosting provider settings, not in GitHub.

## Security notes

Secrets belong in `server/.env` or provider secret settings, never in Vite variables. `.env` is ignored by Git. In production, set a precise `CLIENT_ORIGIN`; don't use `*` with credentials. Add authentication and per-user ownership before exposing conversation history to multiple users.

## Project layout

`client/src` contains the React interface. `server/src` contains Express routes, validation, Anthropic service, Mongoose model, and persistence. `docker-compose.yml` runs local services.
