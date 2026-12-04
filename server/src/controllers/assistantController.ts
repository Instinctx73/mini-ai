import { Request, Response, NextFunction } from 'express';
import { Conversation } from '../models/Conversation';
import { getRuleResponse } from '../services/ruleAssistant';
import { getClaudeResponse } from '../services/claudeAssistant';

export async function answerQuestion(req: Request, res: Response, next: NextFunction) {
  try {
    const { question, mode } = req.body as { question?: unknown; mode?: unknown };
    if (typeof question !== 'string' || !question.trim()) return res.status(400).json({ error: 'Enter a question before submitting.' });
    if (question.trim().length > 2000) return res.status(400).json({ error: 'Questions must be 2,000 characters or fewer.' });
    if (mode !== 'rule' && mode !== 'claude') return res.status(400).json({ error: 'Mode must be "rule" or "claude".' });

    const cleanQuestion = question.trim();
    const answer = mode === 'rule' ? getRuleResponse(cleanQuestion) : await getClaudeResponse(cleanQuestion);
    let saved = false;
    if (Conversation.db.readyState === 1) {
      try { await Conversation.create({ question: cleanQuestion, answer, mode }); saved = true; }
      catch (error) { console.error('Conversation save failed:', error); }
    }
    return res.json({ answer, mode, saved });
  } catch (error) { return next(error); }
}

export async function listConversations(req: Request, res: Response, next: NextFunction) {
  try {
    if (Conversation.db.readyState !== 1) return res.json({ conversations: [] });
    const parsed = Number(req.query.limit) || 20;
    const limit = Math.min(Math.max(parsed, 1), 100);
    const conversations = await Conversation.find().sort({ createdAt: -1 }).limit(limit).lean();
    return res.json({ conversations });
  } catch (error) { return next(error); }
}

export async function clearConversations(_req: Request, res: Response, next: NextFunction) {
  try {
    if (Conversation.db.readyState !== 1) return res.status(503).json({ error: 'MongoDB is unavailable; history could not be cleared.' });
    await Conversation.deleteMany({});
    return res.json({ message: 'Conversation history cleared.' });
  }
  catch (error) { return next(error); }
}
