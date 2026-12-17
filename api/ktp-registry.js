// Прокси к реестрам e-ondiris.gov.kz (КТП) для Edge Function `bin-ens-tru-check`.
// Зачем: с серверов Supabase (Франкфурт) e-ondiris не отвечает; Vercel Edge стартует в другом регионе (см. config.regions).
// Доступ: заголовок `x-proxy-key` должен совпадать с переменной окружения KTP_PROXY_SECRET (без неё отвечаем 503).
// Разрешены только два GET-запроса к публичным реестрам с проверенным БИН/ИИН.

export const config = { runtime: 'edge', regions: ['bom1'] };

const BASE = 'https://e-ondiris.gov.kz/awp-api';
const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

export default async function handler(request) {
  const secret = process.env.KTP_PROXY_SECRET || '';
  if (!secret) return json({ error: 'proxy not configured' }, 503);
  if (request.headers.get('x-proxy-key') !== secret) return json({ error: 'forbidden' }, 403);

  const url = new URL(request.url);
  const kind = url.searchParams.get('kind');
  const bin = url.searchParams.get('bin') || '';
  const page = Number(url.searchParams.get('page') || '1');
  const limit = Number(url.searchParams.get('limit') || '100');
  if (!/^\d{12}$/.test(bin)) return json({ error: 'bad bin' }, 400);
  if (!Number.isInteger(page) || page < 1 || page > 50) return json({ error: 'bad page' }, 400);
  if (!Number.isInteger(limit) || limit < 1 || limit > 100) return json({ error: 'bad limit' }, 400);

  let target;
  if (kind === 'front') target = `${BASE}/registry-front?page=${page}&limit=${limit}&bin_iin=${bin}`;
  else if (kind === 'full') target = `${BASE}/ktp-registry-manufacturers?page=${page}&limit=${limit}&search=${bin}&registryType=full_kz`;
  else return json({ error: 'bad kind' }, 400);

  const started = Date.now();
  try {
    const res = await fetch(target, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(20000) });
    const text = await res.text();
    return new Response(text, {
      status: res.status,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'x-upstream-ms': String(Date.now() - started) },
    });
  } catch (e) {
    return json({ error: `upstream: ${e instanceof Error ? e.message : String(e)}`, ms: Date.now() - started }, 502);
  }
}
