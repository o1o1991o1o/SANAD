export async function handler(event) {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }
  try {
    const { prompt } = JSON.parse(event.body || '{}');
    if (!prompt) return { statusCode: 400, body: 'Missing prompt' };

    const BASE = process.env.D360_BASE_URL || 'https://apihub.document360.io/v2/ProjectVersions';
    const KEY  = process.env.D360_API_KEY;
    const VER  = process.env.D360_VERSION || '2';

    const url = `${BASE}/ask-eddy`;
    const r = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type':'application/json',
        'Authorization': `Bearer ${KEY}`
      },
      body: JSON.stringify({ prompt, version: VER })
    });

    const text = await r.text();
    let data = {};
    try { data = JSON.parse(text); } catch {}

    if (!r.ok) return { statusCode: r.status, body: text };
    return { statusCode: 200, body: JSON.stringify({ answer: data.answer || data.result || '' }) };
  } catch (e) {
    return { statusCode: 500, body: `Server error: ${e.message}` };
  }
}