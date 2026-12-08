// Tarayıcıdan yapılan tüm ağ isteklerinin (fetch) tek noktası. Firestore çağrıları guestbook.js/admin.js'tedir.

async function request(url, init) {
  const res = await fetch(url, init);
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${url}`);
  return res;
}

export async function getJson(url) {
  return (await request(url)).json();
}

export async function getBlob(url) {
  return (await request(url)).blob();
}

/** Cevabı beklenmeyen bildirimler için: sayfa kapanırken de gönderilir (keepalive). */
export function postJson(url, body) {
  return request(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    keepalive: true,
  });
}
