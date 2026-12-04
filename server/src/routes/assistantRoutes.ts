import { Router } from 'express';
import { answerQuestion, clearConversations, listConversations } from '../controllers/assistantController';

export const assistantRouter = Router();
assistantRouter.post('/', answerQuestion);
assistantRouter.get('/conversations', listConversations);
assistantRouter.delete('/conversations', clearConversations);
