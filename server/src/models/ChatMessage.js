import mongoose from 'mongoose';

const chatSchema = new mongoose.Schema(
  { matchId: String, userId: String, name: String, text: String },
  { timestamps: true }
);

chatSchema.index({ matchId: 1, createdAt: -1 });

export const ChatMessage = mongoose.model('ChatMessage', chatSchema);