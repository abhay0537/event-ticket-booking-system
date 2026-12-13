export async function api(path, { method = 'GET', body } = {}) {
  const token = localStorage.getItem('token');
  const res = await fetch(`/api${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  });
  const data = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) {
    // An expired session sends the user back to the login screen.
    if (res.status === 401 && token) window.dispatchEvent(new Event('logout'));
    throw new Error(data?.error || 'Request failed');
  }
  return data;
}
