import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { ChatMessage } from '../models/ChatMessage.js';
import { isAbusive } from '../moderation.js';
import { MATCH_ID } from '../sim/match.js';
import { broadcast } from '../ws.js';

const router = Router();
const LIMIT = 5;
const WINDOW_MS = 10_000;
const recent = new Map();

function rateLimited(userId) {
  const now = Date.now();
  const times = (recent.get(userId) ?? []).filter((t) => now - t < WINDOW_MS);
  const limited = times.length >= LIMIT;
  if (!limited) times.push(now);
  recent.set(userId, times);
  return limited;
}

const toPublic = (m) => ({ id: String(m._id), name: m.name, text: m.text, createdAt: m.createdAt });

router.param('id', (req, res, next, id) => {
  if (id !== MATCH_ID) return res.status(404).json({ error: 'Match not found' });
  next();
});

router.get('/:id/chat', async (req, res) => {
  const messages = await ChatMessage.find({ matchId: MATCH_ID }).sort({ createdAt: -1 }).limit(50).lean();
  res.json({ messages: messages.reverse().map(toPublic) });
});

router.post('/:id/chat', requireAuth, async (req, res) => {
  const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
  if (!text || text.length > 200) {
    return res.status(400).json({ error: 'text must be 1 to 200 characters' });
  }
  if (rateLimited(req.user.id)) {
    return res.status(429).json({ error: 'Slow down: 5 messages per 10 seconds' });
  }
  if (await isAbusive(text)) {
    return res.status(422).json({ error: 'Message blocked by moderation' });
  }

  const saved = await ChatMessage.create({ matchId: MATCH_ID, userId: req.user.id, name: req.user.name, text });
  const message = toPublic(saved);
  broadcast({ type: 'chat', ...message });
  res.status(201).json({ message });
});

export default router;