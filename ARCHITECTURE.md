# Architecture

```
React app --HTTP--> Express API --> MongoDB
    ^                   |
    +----WebSocket------+
Ball simulator --> save ball --> broadcast
Gemini: commentary, question classification, moderation
```

One Node service serves the API, the WebSocket and the built React app.

## Ball flow
The simulator creates a delivery every 2.5 seconds. Each ball gets the next `seq`, is saved to MongoDB, added to an in-memory list and only then broadcast. A unique index on `(matchId, seq)` prevents duplicates. Balls are created through a single queue, so the timer and the admin endpoint cannot collide. The last 3 matches are kept.

## How a reconnecting fan gets missed balls
The client remembers the last `seq` it received and reconnects with `since=<seq>`. The server sends every later ball from memory inside the connection handler, synchronously. No new ball can be broadcast in the middle of that loop, so there are no gaps and the order is kept. The client also ignores any `seq` it has already seen.

## How the AI is stopped from inventing stats
- **Ask:** the model only picks an intent and a player name. Code calculates every number from stored balls. Unknown intents are refused. If the model fails, keyword matching is used.
- **Commentary:** the model sees only bowler, batter and event. Lines containing digits or dismissal types are rejected. Lines are generated in the background and cached, so the feed never waits. A template line is used until then.
- **Moderation:** a blocklist runs first, then the model. If the model is unavailable, only the blocklist applies.

## Predictions
A fan can predict only the next over. The server checks this before and after saving, so a prediction cannot slip in once the over has started. When an over ends, points are written to each prediction and the leaderboard adds them up.

## What breaks first at 100,000 fans
1. **One process** holds every WebSocket and sends each ball in a loop. CPU, memory and bandwidth run out first.
2. **Leaderboard polling:** every client on the Predict tab calls the API every 4 seconds, and each call aggregates predictions.
3. **State in memory** (balls, rate limits, connections) stops us from simply adding servers.

Fixes: run several WebSocket servers behind a load balancer with Redis pub/sub, run the simulator in one place only, cache the leaderboard and push it over WebSocket, and move rate limits to Redis.

## Known limits
- Runs as a single instance.
- Free hosting sleeps when idle.
- The free LLM quota is small, so commentary is cached and reused.

## Data model
| Collection | Main fields | Unique index |
|---|---|---|
| users | name, email, passwordHash, role | email |
| balls | matchId, seq, matchNo, innings, over, ball, runs, wicket, score | matchId + seq |
| predictions | userId, matchNo, innings, over, bucket, points | one per user per over |
| chatmessages | matchId, userId, name, text, createdAt | none |
| commentaries | key, line | key |

## Trade-offs
- **Balls cached in memory:** fast, gap-free replay, but only one instance can run.
- **Raw WebSocket, not Socket.IO:** matches the required JSON contract; reconnect is handled by the client.
- **Moderation fails open:** chat keeps working if the model is down, with only the blocklist.
- **Cached commentary:** saves LLM quota, but lines repeat.