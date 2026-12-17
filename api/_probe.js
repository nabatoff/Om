// ВРЕМЕННО: проверка, из каких регионов Vercel отвечает e-ondiris.gov.kz. Удалить после выбора региона.
export default async function handler(request) {
  const started = Date.now();
  try {
    const res = await fetch('https://e-ondiris.gov.kz/awp-api/registry-front?page=1&limit=1&bin_iin=931240000032', {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(12000),
    });
    const t = await res.text();
    return Response.json({ region: new URL(request.url).pathname, status: res.status, bytes: t.length, ms: Date.now() - started });
  } catch (e) {
    return Response.json({ region: new URL(request.url).pathname, error: String(e), ms: Date.now() - started });
  }
}
