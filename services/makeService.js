export async function postToMakeWebhook(url, payload) {
  if (!url) throw new Error('Missing Make webhook URL');

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const text = await res.text().catch(() => '');

  if (!res.ok) {
    throw new Error(`Make webhook failed (${res.status}): ${text}`);
  }

  return { ok: true, status: res.status, responseText: text };
}
