async function responseData(response) {
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.message || result.msg || 'The request could not be completed.');
  return result;
}

export async function readRows(table, query) {
  const response = await fetch(`/api/portfolio/${encodeURIComponent(table)}?${query}`, { cache: 'no-store' });
  return responseData(response);
}

export async function signIn(email, password) {
  const response = await fetch('/api/admin/session', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
    cache: 'no-store',
  });
  return responseData(response);
}

export async function adminRequest(token, table, { method = 'GET', query = 'select=*', body } = {}) {
  const response = await fetch(`/api/admin/${encodeURIComponent(table)}?${query}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
    cache: 'no-store',
  });
  if (response.status === 204) return null;
  return responseData(response);
}

export async function uploadPortfolioFile(token, file) {
  const form = new FormData();
  form.append('file', file);
  const response = await fetch('/api/admin/upload', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: form,
    cache: 'no-store',
  });
  const result = await responseData(response);
  return result.publicUrl;
}
