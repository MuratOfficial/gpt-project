const API_BASE = '/api';

export async function sendMessage(message) {
  const res = await fetch(`${API_BASE}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message }),
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const err = new Error(data.details || data.error || 'Ошибка запроса');
    err.status = res.status;
    err.code = data.error;
    throw err;
  }

  return data.reply;
}
