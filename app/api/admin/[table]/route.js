import { proxyTableRequest } from '@/lib/supabase-server';

export const dynamic = 'force-dynamic';

export async function GET(request, { params }) {
  return proxyTableRequest(request, params.table, { authenticated: true });
}

export async function POST(request, { params }) {
  return proxyTableRequest(request, params.table, { authenticated: true });
}

export async function PATCH(request, { params }) {
  return proxyTableRequest(request, params.table, { authenticated: true });
}

export async function DELETE(request, { params }) {
  return proxyTableRequest(request, params.table, { authenticated: true });
}
