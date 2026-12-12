const baseURL = (import.meta.env.DEV ? '' : (import.meta.env.VITE_API_URL || 'http://localhost:8000')).replace(/\/$/, '');

async function request(method, path, body) {
  const response = await fetch(`${baseURL}${path.startsWith('/') ? path : `/${path}`}`, {
    method,
    credentials: 'include',
    headers: {
      Accept: 'application/json',
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(localStorage.getItem('ouyy-api-token') ? { Authorization: `Bearer ${localStorage.getItem('ouyy-api-token')}` } : {}),
      ...(getCookie('XSRF-TOKEN') ? { 'X-XSRF-TOKEN': decodeURIComponent(getCookie('XSRF-TOKEN')) } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.message || `Request failed (${response.status})`);
    error.response = { status: response.status, data };
    throw error;
  }
  return { data, status: response.status };
}

function getCookie(name) {
  return document.cookie.split('; ').find((entry) => entry.startsWith(`${name}=`))?.split('=').slice(1).join('=') || '';
}

const api = {
  baseURL,
  get: (path) => request('GET', path),
  post: (path, body) => request('POST', path, body),
  put: (path, body) => request('PUT', path, body),
  patch: (path, body) => request('PATCH', path, body),
  delete: (path) => request('DELETE', path),
  setToken: (token) => token ? localStorage.setItem('ouyy-api-token', token) : localStorage.removeItem('ouyy-api-token'),
};

export default api;
