# Krikbuzz Live

Real-time cricket match centre: live scoreboard, ball-by-ball feed with AI commentary, over predictions with a leaderboard, moderated fan chat and "Ask the match".

**Live:** https://krikbuzz-live-vl88.onrender.com
(Free hosting: the first request after a quiet period can take about a minute.)

## Stack
React + Vite, Node.js + Express, WebSocket (`ws`), MongoDB + Mongoose, JWT, bcrypt, Gemini API.

## Run locally
Needs Node 22+ and a MongoDB connection string.

Create `server/.env`:

```
MONGODB_URI=your-mongodb-uri
JWT_SECRET=a-long-random-string
GEMINI_API_KEY=your-key
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=choose-a-password
```

Start the API (port 4000):

```
cd server
npm install
npm run dev
```

Start the web app (port 5173) in another terminal:

```
cd client
npm install
npm run dev
```

## Tests
```
cd server
npm test                 # unit tests, no database needed
npm run test:contract    # needs a running server; creates test data
```

## API
| Method | Path | Auth |
|---|---|---|
| GET | /api/health | no |
| POST | /api/auth/signup, /api/auth/login | no |
| GET | /api/matches | no |
| GET | /api/matches/:id/balls?since=seq | no |
| GET | /api/matches/:id/leaderboard | no |
| GET | /api/matches/:id/predictions/next | no |
| GET | /api/matches/:id/chat | no |
| POST | /api/matches/:id/predictions | fan |
| POST | /api/matches/:id/chat | fan |
| POST | /api/matches/:id/ask | fan |
| POST | /api/matches/:id/simulate | admin |
| WS | /ws?matchId=demo&since=seq | no |

## Rules and assumptions
- A match is 10 overs per side. The demo match loops forever.
- Predictions are open only for the next over, one per fan per over.
- 10 points for the right range, 3 for the range next to it.
- Chat: 5 messages per 10 seconds, 200 characters each.
- The admin account is created from the environment variables at startup.