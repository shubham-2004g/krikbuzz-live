import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { Prediction } from '../models/Prediction.js';
import { BUCKETS, upcomingOver } from '../predictions.js';
import { MATCH_ID } from '../sim/match.js';

const router = Router();

router.param('id', (req, res, next, id) => {
  if (id !== MATCH_ID) return res.status(404).json({ error: 'Match not found' });
  next();
});

router.get('/:id/predictions/next', (req, res) => {
  const { innings, over } = upcomingOver();
  res.json({ innings, over });
});

router.post('/:id/predictions', requireAuth, async (req, res) => {
  const { innings, over, bucket } = req.body ?? {};
  if (!Number.isInteger(innings) || !Number.isInteger(over) || !BUCKETS.includes(bucket)) {
    return res.status(400).json({ error: 'innings, over and bucket (0-5, 6-10, 11+) required' });
  }

  const isOpen = (target) => target.innings === innings && target.over === over;
  const target = upcomingOver();
  if (!isOpen(target)) {
    return res.status(409).json({ error: 'Predictions are open only for the next over' });
  }

  let prediction;
  try {
    prediction = await Prediction.create({
      userId: req.user.id,
      name: req.user.name,
      matchId: MATCH_ID,
      ...target,
      bucket,
    });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ error: 'You already predicted this over' });
    throw err;
  }

  if (!isOpen(upcomingOver())) {
    await prediction.deleteOne();
    return res.status(409).json({ error: 'Over already started' });
  }
  res.status(201).json({ prediction: { innings, over, bucket } });
});

router.get('/:id/leaderboard', async (req, res) => {
  const rows = await Prediction.aggregate([
    { $match: { matchId: MATCH_ID, points: { $ne: null } } },
    { $group: { _id: '$userId', name: { $first: '$name' }, points: { $sum: '$points' } } },
    { $sort: { points: -1, _id: 1 } },
    { $limit: 20 },
  ]);
  res.json({
    leaderboard: rows.map((r, i) => ({ rank: i + 1, userId: r._id, name: r.name, points: r.points })),
  });
});

export default router;