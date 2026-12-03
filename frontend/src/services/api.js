const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

async function parseResponse(response) {
  const rawText = await response.text();
  let data = null;

  if (rawText) {
    try {
      data = JSON.parse(rawText);
    } catch {
      if (response.status === 413) {
        throw new Error('Image payload is too large for the server. Please try a smaller image.');
      }
      if (response.status === 504) {
        throw new Error('The server timed out while analyzing the image. Please try again.');
      }
      throw new Error(`Received an invalid response from the backend server (${response.status}).`);
    }
  }

  if (!data) {
    throw new Error(`Empty response from the backend server (${response.status}).`);
  }

  if (!response.ok || data?.success === false) {
    const err = new Error(data?.error?.message || `Request failed (${response.status})`);
    err.code = data?.error?.code || 'REQUEST_FAILED';
    err.fields = data?.error?.fields || null;
    err.status = response.status;
    throw err;
  }

  return data;
}

export async function fetchHealth() {
  const res = await fetch(`${API_BASE}/health`);
  return parseResponse(res);
}

export async function classifyFruitImage(file) {
  const formData = new FormData();
  formData.append('image', file);

  const res = await fetch(`${API_BASE}/classify`, {
    method: 'POST',
    body: formData,
  });

  return parseResponse(res);
}

export async function fetchHistory({ search = '', fruit = '' } = {}) {
  const params = new URLSearchParams();
  if (search.trim()) params.set('search', search.trim());
  if (fruit.trim() && fruit !== 'all') params.set('fruit', fruit.trim());

  const queryString = params.toString();
  const res = await fetch(`${API_BASE}/history${queryString ? `?${queryString}` : ''}`);
  return parseResponse(res);
}

export async function fetchHistoryById(id) {
  const res = await fetch(`${API_BASE}/history/${encodeURIComponent(id)}`);
  return parseResponse(res);
}

export async function deleteHistoryRecord(id) {
  const res = await fetch(`${API_BASE}/history/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  return parseResponse(res);
}

export async function clearAllHistory() {
  const res = await fetch(`${API_BASE}/history`, {
    method: 'DELETE',
  });
  return parseResponse(res);
}

export async function submitContactForm(payload) {
  const res = await fetch(`${API_BASE}/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseResponse(res);
}
