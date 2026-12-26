const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_PUBLISHABLE_KEY = process.env.SUPABASE_PUBLISHABLE_KEY;

export function supabaseConfig() {
  if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY) {
    throw new Error('Supabase server environment variables are missing.');
  }
  return { url: SUPABASE_URL.replace(/\/$/, ''), key: SUPABASE_PUBLISHABLE_KEY };
}

export function allowedTable(table) {
  return ['achievements', 'portfolio_projects', 'portfolio_profile', 'portfolio_capabilities'].includes(table);
}

export function jsonError(message, status = 400) {
  return Response.json({ message }, { status, headers: { 'Cache-Control': 'no-store' } });
}

export async function proxyTableRequest(request, table, { authenticated = false } = {}) {
  if (!allowedTable(table)) return jsonError('Unknown portfolio table.', 404);
  if (!['GET', 'POST', 'PATCH', 'DELETE'].includes(request.method)) {
    return jsonError('Method not allowed.', 405);
  }

  const { url, key } = supabaseConfig();
  const auth = request.headers.get('authorization');
  if (authenticated && !auth?.startsWith('Bearer ')) return jsonError('Sign in to manage portfolio content.', 401);

  const query = new URL(request.url).search;
  const headers = {
    apikey: key,
    Authorization: auth || `Bearer ${key}`,
    Prefer: 'return=representation',
  };
  if (request.method === 'POST' || request.method === 'PATCH') {
    headers['Content-Type'] = request.headers.get('content-type') || 'application/json';
  }

  const body = ['POST', 'PATCH'].includes(request.method) ? await request.text() : undefined;
  const response = await fetch(`${url}/rest/v1/${table}${query}`, {
    method: request.method,
    headers,
    ...(body ? { body } : {}),
    cache: 'no-store',
  });
  return new Response(response.body, {
    status: response.status,
    headers: {
      'Content-Type': response.headers.get('content-type') || 'application/json',
      'Cache-Control': 'no-store',
    },
  });
}
