import mongoose from 'mongoose';

const commentarySchema = new mongoose.Schema({
  key: { type: String, unique: true },
  line: String,
});

export const Commentary = mongoose.model('Commentary', commentarySchema);