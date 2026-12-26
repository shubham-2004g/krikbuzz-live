import mongoose from 'mongoose';

const ballSchema = new mongoose.Schema({
  matchId: String,
  seq: Number,
  matchNo: Number,
  innings: Number,
  n: Number,
  over: Number,
  ball: Number,
  batter: String,
  bowler: String,
  batRuns: Number,
  runs: Number,
  extra: { type: String, default: null },
  wicket: Boolean,
  legal: Boolean,
  commentary: String,
  score: Object,
  state: Object,
});

ballSchema.index({ matchId: 1, seq: 1 }, { unique: true });

export const Ball = mongoose.model('Ball', ballSchema);