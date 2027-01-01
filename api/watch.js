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

  return typeof details === 'string' ? details : '';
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

function forwardRequestBody(request) {
  if (request.method === 'GET' || request.method === 'HEAD' || request.body == null) {
    return undefined;
  }

  if (typeof request.body === 'string' || Buffer.isBuffer(request.body)) {
    return request.body;
  }

  const contentType = request.headers['content-type'] ?? '';
  if (contentType.includes('application/x-www-form-urlencoded')) {
    const params = new URLSearchParams();

    for (const [name, value] of Object.entries(request.body)) {
      if (Array.isArray(value)) {
        for (const item of value) {
          params.append(name, String(item));
        }
      } else {
        params.append(name, String(value));
      }
    }

    return params.toString();
  }

  return JSON.stringify(request.body);
}

function getSetCookies(headers) {
  if (typeof headers.getSetCookie === 'function') {
    return headers.getSetCookie();
  }

  const setCookie = headers.get('set-cookie');
  return setCookie ? [setCookie] : [];
}

function proxySetCookies(headers) {
  return getSetCookies(headers).map((cookie) =>
    cookie.replace(/;\s*Domain=[^;]+/gi, ''),
  );
}

function proxyLocation(location, upstreamOrigin) {
  if (!location) {
    return null;
  }

  try {
    const url = new URL(location, upstreamOrigin);
    const match = url.pathname.match(/^\/embed\/(.+)$/);
    if (url.origin === upstreamOrigin && match) {
      return `/api/watch?url_details=${encodeURIComponent(match[1])}`;
    }
  } catch {
    return location;
  }

  return location;
}

export default async function handler(request, response) {
  if (request.method !== 'GET' && request.method !== 'HEAD' && request.method !== 'POST') {
    response.setHeader('Allow', 'GET, POST, HEAD');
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
      body: forwardRequestBody(request),
      headers: forwardRequestHeaders(request),
      redirect: 'manual',
    });

    response.status(upstream.status);
    for (const [name, value] of upstream.headers.entries()) {
      if (!BLOCKED_RESPONSE_HEADERS.has(name.toLowerCase()) && name.toLowerCase() !== 'set-cookie') {
        response.setHeader(name, value);
      }
    }

    const setCookies = proxySetCookies(upstream.headers);
    if (setCookies.length) {
      response.setHeader('set-cookie', setCookies);
    }

    const location = proxyLocation(upstream.headers.get('location'), UPSTREAM_ORIGIN);
    if (location) {
      response.setHeader('location', location);
    }

    if (request.method === 'HEAD') {
      return response.end();
    }

    if (upstream.status >= 300 && upstream.status < 400) {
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
