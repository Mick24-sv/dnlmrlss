import { jsonError, supabaseConfig } from '@/lib/supabase-server';

export const runtime = 'nodejs';

export async function POST(request) {
  const authorization = request.headers.get('authorization');
  if (!authorization?.startsWith('Bearer ')) return jsonError('Sign in to upload files.', 401);

  const form = await request.formData();
  const file = form.get('file');
  if (!file || typeof file.arrayBuffer !== 'function') return jsonError('Choose a file to upload.', 400);
  if (!file.type.startsWith('image/') && file.type !== 'application/pdf') {
    return jsonError('Upload an image or PDF file.', 415);
  }
  if (file.size > 10 * 1024 * 1024) return jsonError('Files must be 10 MB or smaller.', 413);

  const { url, key } = supabaseConfig();
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-');
  const objectPath = `portfolio/${crypto.randomUUID()}-${safeName}`;
  const encodedPath = objectPath.split('/').map(encodeURIComponent).join('/');
  const upload = await fetch(`${url}/storage/v1/object/achievement-certificates/${encodedPath}`, {
    method: 'POST',
    headers: {
      apikey: key,
      Authorization: authorization,
      'Content-Type': file.type || 'application/octet-stream',
      'x-upsert': 'false',
    },
    body: await file.arrayBuffer(),
    cache: 'no-store',
  });
  if (!upload.ok) return new Response(await upload.text(), { status: upload.status });

  return Response.json({
    publicUrl: `${url}/storage/v1/object/public/achievement-certificates/${encodedPath}`,
  }, { headers: { 'Cache-Control': 'no-store' } });
}
