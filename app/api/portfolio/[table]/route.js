import { proxyTableRequest } from '@/lib/supabase-server';

export const dynamic = 'force-dynamic';

export async function GET(request, { params }) {
  return proxyTableRequest(request, params.table);
}
