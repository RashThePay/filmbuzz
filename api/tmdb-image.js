const TMDB_IMAGE_ORIGIN = 'https://image.tmdb.org';

const BLOCKED_HEADERS = new Set([
  'connection',
  'content-length',
  'keep-alive',
  'proxy-authenticate',
  'proxy-authorization',
  'te',
  'trailer',
  'transfer-encoding',
  'upgrade',
]);

export default async function handler(request, response) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.setHeader('Allow', 'GET, HEAD');
    return response.status(405).send('Method Not Allowed');
  }

  const size = typeof request.query?.size === 'string' ? request.query.size : '';
  const imagePath = typeof request.query?.path === 'string' ? request.query.path : '';

  if (!/^w\d+$|^original$/.test(size) || !/^\/[A-Za-z0-9._/-]+$/.test(imagePath)) {
    return response.status(400).send('Invalid TMDB image parameters');
  }

  const upstreamUrl = new URL(`/t/p/${size}${imagePath}`, TMDB_IMAGE_ORIGIN);
  const headers = new Headers();
  for (const [name, value] of Object.entries(request.headers ?? {})) {
    if (!BLOCKED_HEADERS.has(name.toLowerCase()) && value !== undefined) {
      headers.set(name, Array.isArray(value) ? value.join(', ') : value);
    }
  }

  try {
    const upstream = await fetch(upstreamUrl, {
      method: request.method,
      headers,
      redirect: 'follow',
    });

    response.status(upstream.status);
    for (const [name, value] of upstream.headers.entries()) {
      if (!BLOCKED_HEADERS.has(name.toLowerCase()) && name.toLowerCase() !== 'set-cookie') {
        response.setHeader(name, value);
      }
    }
    response.setHeader('cache-control', 'public, s-maxage=86400, stale-while-revalidate=604800');

    if (request.method === 'HEAD') {
      return response.end();
    }

    return response.send(Buffer.from(await upstream.arrayBuffer()));
  } catch (error) {
    console.error('TMDB image proxy failed:', error);
    return response.status(502).send('Bad Gateway');
  }
}
