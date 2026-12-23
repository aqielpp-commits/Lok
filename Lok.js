// worker.js — HTTPS proxy untuk tracker Pterodactyl
const BACKEND = 'http://node-free-sgp-6.hostkita.xyz:20907';

export default {
  async fetch(request) {
    const url = new URL(request.url);

    // Handle CORS preflight
    if (request.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
          'Access-Control-Max-Age': '86400',
        },
      });
    }

    const target = BACKEND + url.pathname + url.search;

    const headers = new Headers(request.headers);
    headers.set('X-Forwarded-Proto', 'https');
    headers.set('X-Forwarded-Host', url.host);
    headers.delete('cf-connecting-ip');
    headers.delete('cf-ray');
    headers.delete('cf-visitor');

    const init = {
      method: request.method,
      headers,
      body: ['GET', 'HEAD'].includes(request.method) ? undefined : request.body,
      redirect: 'manual',
    };

    try {
      const res = await fetch(target, init);

      const out = new Headers(res.headers);
      out.set('Access-Control-Allow-Origin', '*');
      out.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
      out.set('Access-Control-Allow-Headers', 'Content-Type');

      return new Response(res.body, {
        status: res.status,
        statusText: res.statusText,
        headers: out,
      });
    } catch (e) {
      return new Response(
        JSON.stringify({ error: 'Worker proxy error', message: e.message }),
        {
          status: 502,
          headers: {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
          },
        }
      );
    }
  },
};
