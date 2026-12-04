import Anthropic from '@anthropic-ai/sdk';
import { config } from '../config';

export async function getClaudeResponse(question: string): Promise<string> {
  if (!config.anthropicApiKey) {
    const error = new Error('Claude mode is not configured. Add ANTHROPIC_API_KEY to server/.env.');
    (error as Error & { status?: number }).status = 503;
    throw error;
  }
  const client = new Anthropic({ apiKey: config.anthropicApiKey });
  const message = await client.messages.create({
    model: config.anthropicModel,
    max_tokens: 1024,
    messages: [{ role: 'user', content: question }],
  });
  return message.content.filter((block) => block.type === 'text').map((block) => block.text).join('\n').trim() || 'Claude returned an empty response.';
}
