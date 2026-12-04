import mongoose, { Schema } from 'mongoose';

export interface ConversationDocument extends mongoose.Document {
  question: string;
  answer: string;
  mode: 'rule' | 'claude';
  createdAt: Date;
}

const conversationSchema = new Schema<ConversationDocument>({
  question: { type: String, required: true, trim: true, maxlength: 2000 },
  answer: { type: String, required: true },
  mode: { type: String, enum: ['rule', 'claude'], required: true },
}, { timestamps: { createdAt: true, updatedAt: false } });

conversationSchema.index({ createdAt: -1 });
export const Conversation = mongoose.model<ConversationDocument>('Conversation', conversationSchema);
