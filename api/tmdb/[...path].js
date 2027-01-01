const TMDB_ORIGIN = 'https://api.themoviedb.org/3';

const BLOCKED_REQUEST_HEADERS = new Set([
  'connection',
  'content-length',
  'host',
  'keep-alive',
  'proxy-authenticate',
  'proxy-authorization',
  'te',
  'trailer',
  'transfer-encoding',
  'upgrade',
]);

function getPath(request) {
  const path = request.query?.path;
  const parts = Array.isArray(path) ? path : typeof path === 'string' ? [path] : [];
  const queryPath = parts.filter(Boolean).join('/');
  if (queryPath) return queryPath;

  const requestUrl = new URL(request.url, 'http://localhost');
  const match = requestUrl.pathname.match(/^\/api\/tmdb\/(.+)$/);
  return match?.[1] ?? '';
}

function getCredentials() {
  return {
    token: process.env.TMDB_ACCESS_TOKEN || process.env.VITE_TMDB_ACCESS_TOKEN || '',
    key: process.env.TMDB_API_KEY || process.env.VITE_TMDB_API_KEY || '',
  };
}

export default async function handler(request, response) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.setHeader('Allow', 'GET, HEAD');
    return response.status(405).json({ status_message: 'Method Not Allowed' });
  }

  const path = getPath(request);
  if (!path) {
    return response.status(400).json({ status_message: 'Missing TMDB API path' });
  }

  const { token, key } = getCredentials();
  if (!token && !key) {
    return response.status(500).json({
      status_message: 'TMDB credentials are not configured on the server.',
    });
  }

  const upstreamUrl = new URL(`/${path}`, TMDB_ORIGIN);
  for (const [name, value] of Object.entries(request.query ?? {})) {
    if (name === 'path') continue;
    const values = Array.isArray(value) ? value : [value];
    for (const item of values) {
      upstreamUrl.searchParams.append(name, item);
    }
  }

  if (!token && key) {
    upstreamUrl.searchParams.set('api_key', key);
  }

  const headers = new Headers({ accept: 'application/json' });
  for (const [name, value] of Object.entries(request.headers ?? {})) {
    if (!BLOCKED_REQUEST_HEADERS.has(name.toLowerCase()) && value !== undefined) {
      headers.set(name, Array.isArray(value) ? value.join(', ') : value);
    }
  }
  if (token) {
    headers.set('authorization', `Bearer ${token}`);
  }

  try {
    const upstream = await fetch(upstreamUrl, {
      method: request.method,
      headers,
      redirect: 'follow',
    });

    response.status(upstream.status);
    const contentType = upstream.headers.get('content-type') ?? '';
    response.setHeader('content-type', contentType || 'application/json');
    response.setHeader('cache-control', 'public, s-maxage=300, stale-while-revalidate=86400');

    if (request.method === 'HEAD') {
      return response.end();
    }

    return response.send(Buffer.from(await upstream.arrayBuffer()));
  } catch (error) {
    console.error('TMDB proxy failed:', error);
    return response.status(502).json({ status_message: 'Bad Gateway' });
  }
}
