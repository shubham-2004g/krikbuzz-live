import { Router } from 'express';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import { MATCH_ID, ballsAfter, getMatch, simulateBall } from '../sim/match.js';

const router = Router();

router.param('id', (req, res, next, id) => {
  if (id !== MATCH_ID) return res.status(404).json({ error: 'Match not found' });
  next();
});

router.get('/', (req, res) => {
  res.json({ matches: [getMatch()] });
});

router.get('/:id/balls', (req, res) => {
  const since = Number(req.query.since ?? 0);
  if (!Number.isInteger(since)) return res.status(400).json({ error: 'since must be a number' });
  res.json({ balls: ballsAfter(since) });
});

router.post('/:id/simulate', requireAuth, requireAdmin, async (req, res) => {
  res.json({ ball: await simulateBall() });
});

export default router;