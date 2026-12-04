import { FormEvent, useEffect, useState } from 'react';

type Mode = 'rule' | 'claude';
type Turn = {
  _id?: string;
  question: string;
  answer: string;
  mode: Mode;
  createdAt?: string;
};

const apiUrl = import.meta.env.VITE_API_URL || '';

export default function App() {
  const [question, setQuestion] = useState('');
  const [mode, setMode] = useState<Mode>('rule');
  const [history, setHistory] = useState<Turn[]>([]);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function getHistory() {
      try {
        const response = await fetch(`${apiUrl}/api/assistant/conversations`);
        const data = await response.json();
        if (response.ok) setHistory(data.conversations);
      } catch {
        // History needs the backend and MongoDB. The form can still be used.
      }
    }
    void getHistory();
  }, []);

  async function submitQuestion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!question.trim()) {
      setError('Please type a question first.');
      return;
    }

    setError('');
    setMessage('');
    setLoading(true);

    try {
      const response = await fetch(`${apiUrl}/api/assistant`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, mode }),
      });
      const data = await response.json();

      if (!response.ok) throw new Error(data.error || 'Something went wrong.');

      const newTurn: Turn = {
        question: question.trim(),
        answer: data.answer,
        mode,
        createdAt: new Date().toISOString(),
      };
      setHistory((oldHistory) => [newTurn, ...oldHistory]);
      setQuestion('');

      if (!data.saved) setMessage('The answer worked, but MongoDB did not save it.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not contact the server.');
    } finally {
      setLoading(false);
    }
  }

  async function clearHistory() {
    setError('');
    setMessage('');
    try {
      const response = await fetch(`${apiUrl}/api/assistant/conversations`, {
        method: 'DELETE',
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not clear history.');
      setHistory([]);
      setMessage('History cleared.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not clear history.');
    }
  }

  return (
    <main className="page">
      <h1>Mini AI Assistant</h1>
      <p>Ask a question and choose how you want it answered.</p>

      <form onSubmit={submitQuestion}>
        <label htmlFor="mode">Assistant mode</label>
        <select
          id="mode"
          value={mode}
          onChange={(event) => setMode(event.target.value as Mode)}
        >
          <option value="rule">Quick rule-based assistant</option>
          <option value="claude">Claude AI assistant</option>
        </select>

        <label htmlFor="question">Your question</label>
        <textarea
          id="question"
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          maxLength={2000}
          rows={5}
          placeholder="Type a question..."
        />
        <button type="submit" disabled={loading}>
          {loading ? 'Please wait...' : 'Submit'}
        </button>
      </form>

      {error && <p className="error">Error: {error}</p>}
      {message && <p>{message}</p>}

      <section>
        <h2>Conversation history</h2>
        {history.length > 0 && (
          <button type="button" onClick={() => void clearHistory()}>
            Clear history
          </button>
        )}

        {history.length === 0 ? (
          <p>No conversations yet.</p>
        ) : (
          history.map((turn, index) => (
            <article className="conversation" key={turn._id || index}>
              <p><strong>You:</strong> {turn.question}</p>
              <p><strong>Assistant:</strong> {turn.answer}</p>
              <small>Mode: {turn.mode}</small>
            </article>
          ))
        )}
      </section>
    </main>
  );
}
