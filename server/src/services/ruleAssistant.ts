export function getRuleResponse(question: string): string {
  const text = question.toLowerCase().trim();
  if (/\b(hello|hi|hey)\b/.test(text)) return 'Hello! How can I help you?';
  if (/\b(your name|who are you)\b/.test(text)) return 'I am your Mini Assistant.';
  if (/\b(time|current time)\b/.test(text)) return `The current system time is ${new Date().toLocaleTimeString()}.`;
  if (/\b(joke|make me laugh)\b/.test(text)) return 'Why did the developer go broke? Because they used up all their cache.';
  if (/\b(how are you|how's it going)\b/.test(text)) return "I'm doing great! Thanks for asking.";
  return "I'm a simple rule-based assistant, so I don't know that one yet. Try asking for the time, a joke, or my name.";
}
