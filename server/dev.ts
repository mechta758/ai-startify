/**
 * Локальный запуск LLM-прокси (то же, что Vercel Function api/llm.ts): npm run api
 * Читает ANTHROPIC_API_KEY из .env. Клиент в dev: EXPO_PUBLIC_API_BASE=http://localhost:8787
 */
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';

try {
  for (const line of readFileSync('.env', 'utf8').split('\n')) {
    const m = line.match(/^([A-Z_]+)=(.*)$/);
    if (m && m[2] && !process.env[m[1]]) process.env[m[1]] = m[2].trim();
  }
} catch {
  /* нет .env — работаем без ключа (клиент уйдёт в fallback) */
}

void (async () => {
const { default: handler } = await import('../api/llm');

createServer(async (req, res) => {
  let body = '';
  req.on('data', (c) => (body += c));
  req.on('end', async () => {
    const r = {
      status(code: number) { res.statusCode = code; return r; },
      json(v: unknown) { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(v)); return r; },
      end() { res.end(); return r; },
      setHeader(k: string, v: string) { res.setHeader(k, v); return r; },
    };
    await handler({ method: req.method, body: body ? JSON.parse(body) : undefined } as never, r as never);
  });
}).listen(8787, () => console.log(`LLM proxy on http://localhost:8787/api/llm · key: ${process.env.ANTHROPIC_API_KEY ? 'yes' : 'NO (fallback mode)'}`));
})();
