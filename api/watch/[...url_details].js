const UPSTREAM_ORIGIN = 'https://bingeapi.st';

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

const BLOCKED_RESPONSE_HEADERS = new Set([
  'connection',
  'content-length',
  'content-encoding',
  'content-security-policy',
  'keep-alive',
  'proxy-authenticate',
  'proxy-authorization',
  'te',
  'trailer',
  'transfer-encoding',
  'upgrade',
]);

function getUrlDetails(request) {
  const details = request.query?.url_details;

  if (Array.isArray(details)) {
    return details.join('/');
  }

  if (typeof details === 'string' && details) {
    return details;
  }

  const requestUrl = new URL(request.url, 'http://localhost');
  const match = requestUrl.pathname.match(/^(?:\/watch|\/api\/watch)\/(.+)$/);
  return match?.[1] ?? '';
}

function forwardRequestHeaders(request) {
  const headers = new Headers();

  for (const [name, value] of Object.entries(request.headers ?? {})) {
    if (!BLOCKED_REQUEST_HEADERS.has(name.toLowerCase()) && value !== undefined) {
      headers.set(name, Array.isArray(value) ? value.join(', ') : value);
    }
  }

  headers.delete('x-forwarded-host');
  headers.delete('x-forwarded-proto');
  return headers;
}

export default async function handler(request, response) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.setHeader('Allow', 'GET, HEAD');
    return response.status(405).send('Method Not Allowed');
  }

  const details = getUrlDetails(request);
  if (!details) {
    return response.status(400).send('Missing URL details');
  }

  const upstreamUrl = new URL(`/embed/${details}`, UPSTREAM_ORIGIN);
  for (const [name, value] of Object.entries(request.query ?? {})) {
    if (name !== 'url_details') {
      upstreamUrl.searchParams.append(name, Array.isArray(value) ? value.join(',') : value);
    }
  }

  try {
    const upstream = await fetch(upstreamUrl, {
      method: request.method,
      headers: forwardRequestHeaders(request),
      redirect: 'follow',
    });

    response.status(upstream.status);
    for (const [name, value] of upstream.headers.entries()) {
      if (!BLOCKED_RESPONSE_HEADERS.has(name.toLowerCase())) {
        response.setHeader(name, value);
      }
    }

    if (request.method === 'HEAD') {
      return response.end();
    }

    const contentType = upstream.headers.get('content-type') ?? '';
    if (contentType.includes('text/html')) {
      let html = await upstream.text();
      const baseTag = '<base href="https://bingeapi.st/">';
      html = /<head\b[^>]*>/i.test(html)
        ? html.replace(/<head\b[^>]*>/i, (tag) => `${tag}${baseTag}`)
        : `${baseTag}${html}`;
      return response.send(html);
    }

    return response.send(Buffer.from(await upstream.arrayBuffer()));
  } catch (error) {
    console.error('BingeAPI proxy failed:', error);
    return response.status(502).send('Bad Gateway');
  }
}
