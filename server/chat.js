const SYSTEM = 'You are GreenMind, a friendly sustainability assistant. Give short, practical, honest advice and say when unsure. Reply in the user\'s language. For waste photos: name the item, its category, and how to dispose of it safely.';
const hits = new Map();

export async function chat(req, res) {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return res.status(503).json({ error: 'AI is not set up. Add ANTHROPIC_API_KEY to the server .env file.' });
  const now = Date.now(), recent = (hits.get(req.ip) || []).filter(t => now - t < 60000);
  if (recent.length >= 10) return res.status(429).json({ error: 'Too many messages. Wait a minute.' });
  hits.set(req.ip, [...recent, now]);

  const { messages, image } = req.body || {};
  const valid = Array.isArray(messages) && messages.length > 0 && messages.length <= 20 &&
    messages.every(m => ['user', 'assistant'].includes(m?.role) && typeof m.content === 'string' && m.content.trim() && m.content.length <= 4000) &&
    messages[0].role === 'user' && messages.at(-1).role === 'user' && (!image || typeof image === 'string');
  if (!valid) return res.status(400).json({ error: 'That message could not be read.' });

  const list = messages.map(({ role, content }) => ({ role, content }));
  if (image) list.at(-1).content = [
    { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: image } },
    { type: 'text', text: list.at(-1).content }
  ];
  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model: process.env.AI_MODEL || 'claude-haiku-5-5', max_tokens: 1024, system: SYSTEM, messages: list }),
      signal: AbortSignal.timeout(45000)
    });
    const data = await r.json();
    if (!r.ok) { console.error(r.status, data.error?.message); return res.status(502).json({ error: 'The AI service refused the request. Check the server log.' }); }
    const reply = data.content.filter(b => b.type === 'text').map(b => b.text).join('\n');
    if (!reply) return res.status(502).json({ error: 'The AI sent no answer. Try rephrasing.' });
    res.json({ reply });
  } catch (err) {
    console.error(err.message);
    res.status(502).json({ error: 'Could not reach the AI service. Try again.' });
  }
}
