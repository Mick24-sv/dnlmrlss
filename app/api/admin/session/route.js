import { jsonError, supabaseConfig } from '@/lib/supabase-server';

export async function POST(request) {
  const { email, password } = await request.json();
  if (!email || !password) return jsonError('Email and password are required.', 400);

  const { url, key } = supabaseConfig();
  const response = await fetch(`${url}/auth/v1/token?grant_type=password`, {
    method: 'POST',
    headers: { apikey: key, 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
    cache: 'no-store',
  });
  const result = await response.json();
  return Response.json(result, {
    status: response.status,
    headers: { 'Cache-Control': 'no-store' },
  });
}
