/**
 * Vercel Serverless Function — POST /api/send-email
 *
 * Environment variables (set in Vercel dashboard → Settings → Environment Variables):
 *   RESEND_API_KEY   → re_xxxxxxxxx  (required)
 *   RESEND_TO_EMAIL  → rrnavarro.fib@gmail.com  (optional, has default)
 *   RESEND_FROM      → onboarding@resend.dev    (optional)
 *   RESEND_FROM_NAME → Moon's Coffee             (optional)
 */
module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin',  '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST')   return res.status(405).json({ error: 'Method not allowed' });

  const apiKey   = process.env.RESEND_API_KEY;
  const toEmail  = process.env.RESEND_TO_EMAIL  || 'rrnavarro.fib@gmail.com';
  const fromAddr = process.env.RESEND_FROM       || 'onboarding@resend.dev';
  const fromName = process.env.RESEND_FROM_NAME  || "Moon's Coffee";

  if (!apiKey || apiKey === 're_xxxxxxxxx') {
    return res.status(500).json({
      error: 'RESEND_API_KEY not set. Add it in Vercel → Settings → Environment Variables.'
    });
  }

  const body = req.body || {};

  /* eGift sends to recipient directly; checkout sends to business email */
  const toList = body.recipientOverride ? [body.recipientOverride] : [toEmail];

  const payload = {
    from:    `${fromName} <${fromAddr}>`,
    to:      toList,
    subject: body.subject || 'Nueva orden',
    html:    body.html    || '<p>Sin contenido</p>',
  };
  if (body.replyTo) payload.reply_to = body.replyTo;

  try {
    const r = await fetch('https://api.resend.com/emails', {
      method:  'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type':  'application/json',
      },
      body: JSON.stringify(payload),
    });

    const data = await r.json();
    if (!r.ok) {
      console.error('[Resend]', r.status, data);
      return res.status(r.status).json({ error: data.message || data.name || 'Resend error' });
    }
    return res.status(200).json(data);
  } catch (err) {
    console.error('[send-email error]', err);
    return res.status(502).json({ error: err.message });
  }
};
