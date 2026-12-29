import { person } from '../src/content.mjs';

const maxBodyBytes = 40 * 1024;
const emailPattern = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/i;
const submissionIdPattern = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const sendError = 'Message sending is unavailable right now. Please try again or email me directly.';

function json(body, status, headers = {}) {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store', ...headers } });
}

async function readBody(request) {
  if (!request.body) return {};
  const reader = request.body.getReader();
  const chunks = [];
  let size = 0;
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxBodyBytes) {
      await reader.cancel();
      return undefined;
    }
    chunks.push(value);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}

function field(data, name, maxLength) {
  const value = typeof data[name] === 'string' ? data[name].trim() : '';
  return value.length <= maxLength ? value : '';
}

async function contact(request) {
  if (request.method !== 'POST') {
    return json({ error: 'Use POST to send a message.' }, 405, { Allow: 'POST' });
  }
  const fetchSite = request.headers.get('sec-fetch-site');
  if (fetchSite === 'cross-site' || fetchSite === 'same-site') {
    return json({ error: 'Please send your message from the contact page.' }, 403);
  }
  if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    return json({ error: 'The message must use JSON.' }, 415);
  }
  if (Number(request.headers.get('content-length')) > maxBodyBytes) {
    return json({ error: 'The message is too large.' }, 413);
  }

  let data;
  try {
    data = await readBody(request);
  } catch {
    return json({ error: 'The message could not be read.' }, 400);
  }
  if (data === undefined) return json({ error: 'The message is too large.' }, 413);
  if (data === null || typeof data !== 'object' || Array.isArray(data)) {
    return json({ error: 'The message could not be read.' }, 400);
  }
  if (typeof data.website === 'string' && data.website.trim()) return json({ ok: true }, 200);

  const name = field(data, 'name', 100);
  const email = field(data, 'email', 254);
  const subject = field(data, 'subject', 150);
  const message = field(data, 'message', 5000);
  if (!name || !emailPattern.test(email) || !subject || /[\r\n\0]/.test(subject) || !message) {
    return json({ error: 'Enter your name, a valid email address, a subject, and a message.' }, 400);
  }

  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    console.error('RESEND_API_KEY is not set for this deployment, so no message can be sent.');
    return json({ error: sendError }, 503);
  }

  const headers = { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' };
  const submissionId = request.headers.get('idempotency-key');
  if (submissionIdPattern.test(submissionId ?? '')) {
    headers['Idempotency-Key'] = `portfolio-contact/${submissionId}`;
  }

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers,
      signal: AbortSignal.timeout(9000),
      body: JSON.stringify({
        from: process.env.RESEND_FROM_EMAIL?.trim() || 'Portfolio <onboarding@resend.dev>',
        to: [process.env.CONTACT_TO_EMAIL?.trim() || person.email],
        reply_to: email,
        subject: `[Portfolio] ${subject}`,
        text: `From: ${name} <${email}>\n\n${message}`
      })
    });
    if (!response.ok) {
      // Resend's own reason, such as an inactive key or an address the test sender can't reach.
      const reason = await response.json().catch(() => null);
      console.error('Resend rejected a contact message:', response.status, reason?.name ?? '', reason?.message ?? '');
      return json({ error: sendError }, 502);
    }
    const result = await response.json();
    if (typeof result?.id === 'string' && result.id) return json({ ok: true }, 200);
  } catch {
    console.error('Could not complete the Resend contact request.');
  }

  return json({ error: sendError }, 502);
}

export default { fetch: contact };
