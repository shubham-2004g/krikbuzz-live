import express from 'express';
import { connectDB } from './db.js';
import authRoutes from './routes/auth.js';
import chatRoutes from './routes/chat.js';
import matchRoutes from './routes/matches.js';
import predictionRoutes from './routes/predictions.js';
import { startScoring } from './predictions.js';
import { seedAdmin } from './seedAdmin.js';
import { startSimulator } from './sim/match.js';
import { attachWebSocket } from './ws.js';

const app = express();
const PORT = process.env.PORT || 4000;

app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/auth', authRoutes);
app.use('/api/matches', matchRoutes);
app.use('/api/matches', predictionRoutes);
app.use('/api/matches', chatRoutes);

await connectDB();
await seedAdmin();
startScoring();
await startSimulator();

const server = app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

attachWebSocket(server);