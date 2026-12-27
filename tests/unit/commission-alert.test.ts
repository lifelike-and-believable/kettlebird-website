// The Discord alert Star gets when a commission request comes in. Criteria: docs/specs/commission-request-form.md.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { alertText, discordAlert } from '../../src/lib/commissions/alert';
import { receiveRequest } from '../../src/lib/commissions/receive';

const WEBHOOK = 'https://discord.example/api/webhooks/1/secret-token';
const JPEG = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3]);
const post = (values: Record<string, string> = {}, pictures = 0) => {
  const form = new FormData();
  const answers = { name: 'Dana', email: 'dana@example.com', type: 'Bust', idea: 'My orc, laughing. @everyone', deadline: '', website: '', ...values };
  for (const [k, v] of Object.entries(answers)) form.set(k, v);
  for (let i = 0; i < pictures; i++) form.append('pictures', new File([JPEG as BlobPart], `p${i}.jpg`));
  return form;
};
const sent = { status: 200, body: { ok: true } };
const allow = () => true;

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('commission-request-form#AC-12 AC-13 the Discord alert', () => {
  it('gives the deadline and the number of pictures', () => {
    expect(alertText('2027-03-14', 2)).toBe("**New commission request!** Deadline: 14 March 2027. Reference pictures: 2. It's in your commissions email.");
    expect(alertText('', 0)).toBe("**New commission request!** Deadline: none given. Reference pictures: none. It's in your commissions email.");
  });
  it('is posted once, after the email, with nothing the client wrote', async () => {
    const order: string[] = [];
    const fetched = vi.fn(async (_url: string, _init: RequestInit) => {
      order.push('alert');
      return new Response(null, { status: 204 });
    });
    vi.stubGlobal('fetch', fetched);
    const send = async () => { order.push('email'); };
    expect(await receiveRequest(post({ deadline: '2027-03-14' }, 2), { send, allow, alert: discordAlert(WEBHOOK) })).toEqual(sent);
    expect(order).toEqual(['email', 'alert']);
    const [url, init] = fetched.mock.calls[0];
    expect(url).toBe(WEBHOOK);
    expect(init).toMatchObject({ method: 'POST', headers: { 'Content-Type': 'application/json' } });
    expect(JSON.parse(String(init.body))).toEqual({ content: alertText('2027-03-14', 2), allowed_mentions: { parse: [] } });
    expect(String(init.body)).not.toMatch(/dana|bust|orc|everyone/i);
  });
  it('is not posted for a robot, a wrong answer, too many, or a request that could not be emailed', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const alert = vi.fn(async () => undefined);
    const send = async () => undefined;
    await receiveRequest(post({ website: 'x' }), { send, allow, alert });
    await receiveRequest(post({ email: 'nope' }), { send, allow, alert });
    await receiveRequest(post(), { send, allow: () => false, alert });
    await receiveRequest(post(), { allow, alert });
    await receiveRequest(post(), { send: async () => { throw new Error('no'); }, allow, alert });
    expect(alert).not.toHaveBeenCalled();
  });
  it('is off without a webhook', async () => {
    const fetched = vi.fn();
    vi.stubGlobal('fetch', fetched);
    expect(discordAlert(undefined)).toBeUndefined();
    expect(discordAlert('')).toBeUndefined();
    expect(await receiveRequest(post(), { send: async () => undefined, allow, alert: discordAlert('') })).toEqual(sent);
    expect(fetched).not.toHaveBeenCalled();
  });
  it.each([
    ['refuses', async () => new Response('Dana secret-token', { status: 404 }), '404'],
    ['cannot be reached', async () => { throw new TypeError(`Failed to parse URL from ${WEBHOOK}`); }, 'TypeError'],
  ])('still says the request was sent when Discord %s', async (_what, answer, why) => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    vi.stubGlobal('fetch', vi.fn(answer));
    expect(await receiveRequest(post(), { send: async () => undefined, allow, alert: discordAlert(WEBHOOK) })).toEqual(sent);
    expect(log).toHaveBeenCalledTimes(1);
    const logged = JSON.stringify(log.mock.calls);
    expect(logged).toContain(why);
    expect(logged).not.toMatch(/dana|orc|secret-token/i);
  });
  it('gives up on a Discord that does not answer in 3 seconds', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const timeout = vi.spyOn(AbortSignal, 'timeout').mockImplementation(() => AbortSignal.abort(new DOMException('late', 'TimeoutError')));
    vi.stubGlobal('fetch', vi.fn(async (_url: string, init: RequestInit) => { init.signal?.throwIfAborted(); return new Response(null, { status: 204 }); }));
    expect(await receiveRequest(post(), { send: async () => undefined, allow, alert: discordAlert(WEBHOOK) })).toEqual(sent);
    expect(timeout).toHaveBeenCalledWith(3000);
    expect(JSON.stringify(log.mock.calls)).toContain('TimeoutError');
  });
});
