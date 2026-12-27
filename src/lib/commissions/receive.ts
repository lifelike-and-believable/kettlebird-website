// What the site does with a posted commission request: check it, then email it to Star. Nothing is kept.
// The mail server is passed in, so tests can stand in for it. Spec: docs/specs/commission-request-form.md.
import { checkRequest, isJpeg, LIMITS, PROBLEMS, readRequest, requestEmail, type Problems } from './request';

export interface OutgoingMail {
  subject: string;
  text: string;
  replyTo: { name: string; address: string };
  attachments: { filename: string; content: Buffer; contentType: string }[];
}
export interface ReceiveOptions {
  /** Sends the email, or undefined when the site has no mailbox to send from. */
  send?: (mail: OutgoingMail) => Promise<unknown>;
  /** Tells Star on Discord once the email has gone, or undefined when that isn't set up. It must not fail. */
  alert?: (deadline: string, pictures: number) => Promise<void>;
  /** Whether this visitor may send another now. */
  allow: () => boolean;
}
export type Outcome =
  | { status: 200; body: { ok: true } }
  | { status: 400; body: { ok: false; problems: Problems } }
  | { status: 429 | 502 | 503; body: { ok: false } };

export async function receiveRequest(form: FormData, { send, alert, allow }: ReceiveOptions): Promise<Outcome> {
  // A field people can't see. A filled one is a robot, which is told all is well.
  if (form.get('website')) return { status: 200, body: { ok: true } };

  const request = readRequest((field) => form.get(field));
  const problems = checkRequest(request);
  const files = form.getAll('pictures').filter((f): f is File => typeof f !== 'string' && f.size > 0);
  const contents = files.length > LIMITS.pictures ? [] : await Promise.all(files.map(async (f) => Buffer.from(await f.arrayBuffer())));
  if (files.length > LIMITS.pictures) problems.pictures = PROBLEMS.picturesMany;
  else if (contents.some((c) => c.length > LIMITS.pictureBytes || !isJpeg(c))) problems.pictures = PROBLEMS.pictureBad;
  if (Object.keys(problems).length) return { status: 400, body: { ok: false, problems } };

  if (!send) {
    console.error('[commissions] A request could not be sent: COMMISSIONS_SMTP_USER and COMMISSIONS_SMTP_PASSWORD must both be set.');
    return { status: 503, body: { ok: false } };
  }
  if (!allow()) return { status: 429, body: { ok: false } };
  try {
    await send({
      ...requestEmail(request, contents.length),
      attachments: contents.map((content, i) => ({ filename: `reference-${i + 1}.jpg`, content, contentType: 'image/jpeg' })),
    });
  } catch (e) {
    // The error, never the request: what a client wrote stays out of the logs.
    console.error('[commissions] The mail server refused a request:', (e as { code?: string }).code ?? '', (e as { responseCode?: number }).responseCode ?? '');
    return { status: 502, body: { ok: false } };
  }
  await alert?.(request.deadline, contents.length);
  return { status: 200, body: { ok: true } };
}
