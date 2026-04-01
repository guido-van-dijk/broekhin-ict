const API = '/api';

function getHeaders() {
  const token = localStorage.getItem('token');
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  return headers;
}

export async function api(path, options = {}) {
  const res = await fetch(`${API}${path}`, {
    ...options,
    headers: { ...getHeaders(), ...options.headers },
  });
  if (res.status === 401 || res.status === 403) {
    localStorage.removeItem('token');
    if (window.location.pathname.startsWith('/admin')) {
      window.location.href = '/admin/login';
    }
  }
  if (options.raw) return res;
  return res.json();
}

export function downloadExport(path) {
  const token = localStorage.getItem('token');
  const a = document.createElement('a');
  // Use fetch to handle auth
  fetch(`${API}${path}`, { headers: { Authorization: `Bearer ${token}` } })
    .then(r => r.blob())
    .then(blob => {
      a.href = URL.createObjectURL(blob);
      const match = path.match(/filename="?([^"&]+)/);
      a.download = match ? match[1] : 'export';
      // Extract filename from content-disposition or use path
      const ext = path.includes('format=csv') ? '.csv' : '.xlsx';
      a.download = 'export' + ext;
      a.click();
      URL.revokeObjectURL(a.href);
    });
}
