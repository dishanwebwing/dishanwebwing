import { NextResponse } from 'next/server';
import { contactOptions } from '@/data/services';
import { site } from '@/data/site';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type Payload = {
  name?: unknown;
  email?: unknown;
  phone?: unknown;
  website?: unknown;
  message?: unknown;
  services?: unknown;
  company?: unknown; // honeypot
};

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export async function POST(req: Request) {
  let body: Payload;
  try {
    body = (await req.json()) as Payload;
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }

  // Bots fill the hidden field; pretend success.
  if (str(body.company, 200)) return NextResponse.json({ ok: true });

  const name = str(body.name, 120);
  const email = str(body.email, 200);
  const phone = str(body.phone, 40);
  const website = str(body.website, 200);
  const message = str(body.message, 4000);
  const services = Array.isArray(body.services)
    ? body.services.filter((s): s is string => typeof s === 'string' && (contactOptions as readonly string[]).includes(s))
    : [];

  if (!name || !email || !message) {
    return NextResponse.json({ error: 'Please add your name, email and a short message.' }, { status: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL || site.email;
  const from = process.env.CONTACT_FROM_EMAIL || `${site.name} <onboarding@resend.dev>`;

  if (!apiKey) {
    console.warn('[contact] RESEND_API_KEY is not set; enquiry not sent.', { name, email, services });
    return NextResponse.json(
      { error: 'Our online form is not connected yet.' },
      { status: 503 },
    );
  }

  const rows: [string, string][] = [
    ['Name', name],
    ['Email', email],
    ['Phone / WhatsApp', phone || '—'],
    ['Website', website || '—'],
    ['Interested in', services.join(', ') || '—'],
  ];
  const text = `${rows.map(([k, v]) => `${k}: ${v}`).join('\n')}\n\n${message}`;
  const html = `<h2 style="font-family:Arial,sans-serif">New enquiry from ${escapeHtml(name)}</h2>
<table style="font-family:Arial,sans-serif;font-size:14px;border-collapse:collapse">${rows
    .map(
      ([k, v]) =>
        `<tr><td style="padding:4px 16px 4px 0;color:#6B7280">${escapeHtml(k)}</td><td style="padding:4px 0">${escapeHtml(v)}</td></tr>`,
    )
    .join('')}</table>
<p style="font-family:Arial,sans-serif;font-size:14px;white-space:pre-wrap">${escapeHtml(message)}</p>`;

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: email,
        subject: `New enquiry: ${services.join(', ') || 'General'} — ${name}`,
        text,
        html,
      }),
    });
    if (!res.ok) {
      console.error('[contact] Resend error', res.status, await res.text());
      return NextResponse.json({ error: 'We could not send your enquiry.' }, { status: 502 });
    }
  } catch (err) {
    console.error('[contact] Network error', err);
    return NextResponse.json({ error: 'We could not send your enquiry.' }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}
