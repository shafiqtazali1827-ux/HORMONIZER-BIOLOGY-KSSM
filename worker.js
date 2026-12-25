// Optional Cloudflare Worker. Set secret ANTHROPIC_API_KEY and variable ALLOW_ORIGIN.
export default {
  async fetch(req, env) {
    const cors = { 'Access-Control-Allow-Origin': env.ALLOW_ORIGIN, 'Access-Control-Allow-Headers': 'Content-Type', 'Content-Type': 'application/json' };
    const send = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: cors });
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (req.method !== 'POST' || req.headers.get('Origin') !== env.ALLOW_ORIGIN) return send({ error: 'forbidden' }, 403);
    try {
      const { question, lang, hormone, level, history = [] } = await req.json();
      const messages = history.slice(-6).map(m => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: String(m.content).slice(0, 1000) }));
      messages.push({ role: 'user', content: String(question).slice(0, 500) });
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'x-api-key': env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
        body: JSON.stringify({ model: 'claude-haiku-5-5', max_tokens: 1500, messages,
          system: `You are a KSSM Form 4/5 Biology tutor. Answer briefly in ${lang === 'bm' ? 'Bahasa Melayu' : 'English'}, in plain text. Current hormone: ${String(hormone).slice(0, 30)}, slider ${Number(level)}%.` })
      });
      if (!res.ok) return send({ error: 'upstream' }, 502);
      const data = await res.json();
      return send({ reply: data.content.filter(c => c.type === 'text').map(c => c.text).join('\n') });
    } catch {
      return send({ error: 'bad request' }, 400);
    }
  }
};
