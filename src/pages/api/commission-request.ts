// Where the Commissions page's form posts. Emails the request to Star's commissions address.
// Astro refuses posts from other sites (security.checkOrigin). Spec: docs/specs/commission-request-form.md.
export const prerender = false;

import type { APIRoute } from 'astro';
import { getSecret } from 'astro:env/server';
import nodemailer from 'nodemailer';
import { discordAlert } from '../../lib/commissions/alert';
import { receiveRequest, type OutgoingMail } from '../../lib/commissions/receive';
import { limiter } from '../../lib/commissions/request';

/** Where requests go, unless COMMISSIONS_EMAIL says otherwise (the lead, 2026-12-26: "for now"). The mailbox that
 * signs in and sends is COMMISSIONS_SMTP_USER, which may be this one or another. */
const REQUESTS_TO = 'commissions@kettlebird.com';
const allowed = limiter(5, 60 * 60 * 1000);

function mailer(): ((mail: OutgoingMail) => Promise<unknown>) | undefined {
  const user = getSecret('COMMISSIONS_SMTP_USER');
  const pass = getSecret('COMMISSIONS_SMTP_PASSWORD');
  if (!user || !pass) return undefined;
  const port = Number(getSecret('COMMISSIONS_SMTP_PORT') || 587);
  const transport = nodemailer.createTransport({
    host: getSecret('COMMISSIONS_SMTP_HOST') || 'smtp.dreamhost.com',
    port,
    secure: port === 465,
    // On 587 the connection must turn encrypted before the password is sent.
    requireTLS: port !== 465,
    auth: { user, pass },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
  });
  return (mail) =>
    transport.sendMail({
      ...mail,
      from: { name: 'Kettlebird commission form', address: user },
      to: getSecret('COMMISSIONS_EMAIL') || REQUESTS_TO,
    });
}

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

export const POST: APIRoute = async ({ request, clientAddress }) => {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return json(400, { ok: false });
  }
  const { status, body } = await receiveRequest(form, {
    send: mailer(),
    alert: discordAlert(getSecret('COMMISSIONS_DISCORD_WEBHOOK')),
    allow: () => allowed(clientAddress),
  });
  return json(status, body);
};
