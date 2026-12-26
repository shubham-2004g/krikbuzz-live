import mongoose from 'mongoose';

const predictionSchema = new mongoose.Schema({
  userId: String,
  name: String,
  matchId: String,
  matchNo: Number,
  innings: Number,
  over: Number,
  bucket: String,
  points: { type: Number, default: null },
});

predictionSchema.index({ userId: 1, matchId: 1, matchNo: 1, innings: 1, over: 1 }, { unique: true });

export const Prediction = mongoose.model('Prediction', predictionSchema);