import { Router } from 'express';
import { askMatch } from '../ask.js';
import { requireAuth } from '../middleware/auth.js';
import { MATCH_ID, currentMatchBalls } from '../sim/match.js';

const router = Router();

router.param('id', (req, res, next, id) => {
  if (id !== MATCH_ID) return res.status(404).json({ error: 'Match not found' });
  next();
});

router.post('/:id/ask', requireAuth, async (req, res) => {
  const question = typeof req.body?.question === 'string' ? req.body.question.trim() : '';
  if (!question || question.length > 200) {
    return res.status(400).json({ error: 'question must be 1 to 200 characters' });
  }
  res.json({ answer: await askMatch(question, currentMatchBalls()) });
});

export default router;