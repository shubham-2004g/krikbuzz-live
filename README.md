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

## Environment
Copy `server/.env.example` to `server/.env` and fill in the values.

## Test logins (live site)
| Role | Email | Password |
|---|---|---|
| Fan | fan1@example.com | Test@12345 |
| Admin | admin@example.com | Krik@Admin2026 |

## Feature status
| Feature | Status |
|---|---|
| M1 Auth and roles | Done |
| M2 Ball storage and scoreboard | Done |
| M3 WebSocket fan-out and replay | Done |
| M4 Predictions and leaderboard | Done |
| M5 Chat, rate limit, moderation | Done |
| M6 AI commentary and Ask | Done |
| M7 Responsive UI and states | Done |
| G1 Redis multi-instance | Not done |
| G2 AI innings summary | Not done |
| Bonus (push, PWA, voice) | Not done |

A 50-client check against the live link (`server/test/load.js`, run from one machine) showed a 22 ms spread between first and last client.

## AI usage log
- Claude (AI assistant) wrote the application code, tests and documentation, and guided setup and debugging.
- I created the project files, set up MongoDB Atlas, GitHub, Render and UptimeRobot, ran the tests and checked the features.
- Inside the app, Gemini writes commentary, classifies questions and moderates chat.