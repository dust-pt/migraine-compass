// Cloudflare Pages Function: POST /api/summary
// Turns aggregated counts (never raw notes) into a short doctor-friendly summary using Gemini.
// Set GEMINI_API_KEY as an encrypted environment variable in the Pages project. Never commit it.

const hits = new Map(); // best-effort per-isolate rate limit

export async function onRequestPost({ request, env }) {
  const origin = request.headers.get('Origin');
  const host = new URL(request.url).origin;
  if (origin && origin !== host) return json({ error: 'forbidden' }, 403);
  const apiKey = env.GEMINI_API_KEY || env['Gemini API Key'];
  if (!apiKey) return json({ error: 'not_configured' }, 503);

  const ip = request.headers.get('CF-Connecting-IP') || 'x';
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter(t => now - t < 60_000);
  if (recent.length >= 5) return json({ error: 'rate_limited' }, 429);
  hits.set(ip, [...recent, now]);

  let stats, lang;
  try { ({ stats, lang } = await request.json()); } catch { return json({ error: 'bad_request' }, 400); }
  if (!stats || typeof stats !== 'object' || JSON.stringify(stats).length > 4000) return json({ error: 'bad_request' }, 400);

  const prompt =
    'You help a patient prepare for a doctor visit. From these migraine statistics, write three short sections in plain ' +
    (lang === 'pt' ? 'European Portuguese (pt-PT, not Brazilian Portuguese), ' : 'English, ') + 'one sentence each, no diagnosis, no advice, no invented facts, and keep every number exactly as given. ' +
    'Return JSON with keys "frequency" (how many and how recent), "intensity" (usual intensity range out of 10 and, if given, ' +
    'duration in hours), and "alongside" (the most logged factors with their counts, e.g. "Slept under 6 h (6×)", keeping the factor names as given). Statistics:\n' +
    JSON.stringify(stats);

  const body = JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { temperature: 0.2, maxOutputTokens: 400, responseMimeType: 'application/json' } });
  const { data, last } = await callGemini(env, apiKey, body, 25000);
  if (!data) return json({ error: 'upstream', status: last.status, detail: last.detail }, 502);
  const text = data?.candidates?.[0]?.content?.parts?.map(p => p.text).join('').trim();
  if (!text) return json({ error: 'empty' }, 502);
  let sections;
  try { sections = JSON.parse(text); } catch { return json({ error: 'bad_json' }, 502); }
  const clean = v => typeof v === 'string' ? v.trim().slice(0, 300) : '';
  return json({ sections: { frequency: clean(sections.frequency), intensity: clean(sections.intensity), alongside: clean(sections.alongside) } });
}

const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

// Gemini can answer 503 ("high demand") or 429 for a while: try again once, then fall back to other models (stable model first).
const FALLBACKS = ['gemini-2.5-flash-lite', 'gemini-flash-lite-latest', 'gemini-2.5-flash', 'gemini-flash-latest'];
async function callGemini(env, apiKey, body, timeoutMs) {
  const models = [...new Set([env.GEMINI_MODEL, ...FALLBACKS].filter(Boolean))];
  let last = { status: 0, detail: '' };
  const t0 = Date.now();
  for (const [i, model] of models.entries()) {
    for (let attempt = 0; attempt < (i === 0 ? 2 : 1); attempt++) {
      const left = timeoutMs - (Date.now() - t0);
      if (left < 3000) return { last };
      let r;
      try {
        r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
          method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey }, body,
          signal: AbortSignal.timeout(left)
        });
      } catch { last = { status: 504, detail: 'timeout' }; continue; }
      if (r.ok) return { data: await r.json(), model };
      let detail = '';
      try { detail = (await r.json())?.error?.message || ''; } catch { /* ignore */ }
      last = { status: r.status, detail: detail.slice(0, 200) };
      if (![429, 500, 503, 404].includes(r.status)) return { last };
      if (r.status === 404) break; // model not available: next one
      if (attempt === 0 && i === 0) await new Promise(res => setTimeout(res, 1500));
    }
  }
  return { last };
}
