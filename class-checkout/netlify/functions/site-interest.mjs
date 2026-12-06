import { getStore } from '@netlify/blobs';
import { Resend } from 'resend';

const topics = ['ai', 'business', 'relationships', 'strategy'];
const formats = ['self-guided', 'office-hours'];
const classFormatPreferences = ['self-guided', 'live-virtual', 'both'];
const interests = ['Fractional leadership', 'Team development', 'Individual coaching', 'Classes', 'Not sure yet'];
const subjects = {
  contact: 'New MRXplorer contact message',
  waitlist: 'New MRXplorer class waitlist signup',
  'class-notify': 'New MRXplorer class interest',
};

function text(value, length) {
  return typeof value === 'string' && value.length <= length ? value.trim() : '';
}

function choices(values, allowed) {
  return Array.isArray(values) ? allowed.filter((choice) => values.includes(choice)) : [];
}

function recordFor(data) {
  const { kind, submissionId } = data;
  if (!Object.hasOwn(subjects, kind) || typeof submissionId !== 'string'
      || !/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(submissionId)) return null;
  const email = text(data.email, 320);
  const name = text(data.name, 200);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || (kind !== 'class-notify' && !name)) return null;

  const base = { kind, email, name, role: text(data.role, 200) };
  if (kind === 'contact') {
    return { ...base, organization: text(data.organization, 200),
      interests: choices(data.interests, interests), message: text(data.message, 2000) };
  }
  if (kind === 'waitlist') {
    return { ...base, topics: choices(data.topics, topics), formats: choices(data.formats, formats) };
  }
  const classSlug = text(data.classSlug, 100);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(classSlug) || !topics.includes(data.classTopic)) return null;
  const record = { ...base, classSlug, classTopic: data.classTopic };
  if (data.formatPreference === undefined) return record;
  if (!classFormatPreferences.includes(data.formatPreference)) return null;
  return { ...record, formatPreference: data.formatPreference };
}

export function createInterestHandler({ store, send, extraOrigin }) {
  const origins = new Set(['https://www.mrxplorer.com', 'https://mrxplorer.com', extraOrigin].filter(Boolean));
  return async (request) => {
    const origin = request.headers.get('Origin');
    const headers = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', Vary: 'Origin' };
    const reply = (status, body) => new Response(body ? JSON.stringify(body) : null, { status, headers });
    if (!origins.has(origin)) return reply(403, { error: 'Origin not allowed' });
    headers['Access-Control-Allow-Origin'] = origin;
    headers['Access-Control-Allow-Methods'] = 'POST, OPTIONS';
    headers['Access-Control-Allow-Headers'] = 'Content-Type';
    if (request.method === 'OPTIONS') return reply(204);
    if (request.method !== 'POST') return reply(405, { error: 'Method not allowed' });

    let data;
    try {
      if (!request.headers.get('Content-Type')?.startsWith('application/json')) return reply(415);
      const body = await request.text();
      if (body.length > 8000) return reply(413);
      data = JSON.parse(body);
      if (!data || typeof data !== 'object') return reply(400);
    } catch {
      return reply(400, { error: 'Invalid request' });
    }
    if (data.website) return reply(200, { received: true });
    const record = recordFor(data);
    if (!record) return reply(400, { error: 'Check the required fields and try again' });

    const key = data.submissionId;
    try {
      // Each signup has its own key so concurrent signups cannot overwrite one another.
      const existing = await store().get(key, { type: 'json' });
      if (existing?.notifiedAt) return reply(200, { received: true });
      const saved = existing || { ...record, createdAt: new Date().toISOString() };
      if (!existing) await store().setJSON(key, saved);
      const { createdAt, ...fields } = saved;
      const message = Object.entries(fields).map(([field, value]) => `${field}: ${value}`).join('\n');
      await send({ subject: subjects[saved.kind], text: message, replyTo: saved.email }, key);
      await store().setJSON(key, { ...saved, notifiedAt: new Date().toISOString() });
      return reply(200, { received: true });
    } catch {
      return reply(503, { error: 'Delivery unavailable' });
    }
  };
}

export default createInterestHandler({
  store: () => getStore({ name: 'site-interest', consistency: 'strong' }),
  extraOrigin: process.env.MRX_FORM_PREVIEW_ORIGIN,
  send: async (message, key) => {
    const resend = new Resend(process.env.RESEND_API_KEY);
    const { error } = await resend.emails.send({
      ...message,
      from: process.env.RESEND_FROM_EMAIL || 'updates@mrxplorer.com',
      to: 'zjohnson@mrxplorer.com',
    }, { idempotencyKey: `site-interest/${key}` });
    if (error) throw Error('Delivery failed');
  },
});
