// A commission request: what's checked, the email Star gets, and what the site does with a post.
// Criteria: docs/specs/commission-request-form.md.
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { afterEach, describe, expect, it, vi } from 'vitest';
import CommissionsContent from '../../src/components/settings/CommissionsContent.astro';
import { receiveRequest, type OutgoingMail } from '../../src/lib/commissions/receive';
import { checkRequest, isJpeg, limiter, LIMITS, longDate, NOT_SURE, PROBLEMS, readRequest, requestEmail, type CommissionRequest } from '../../src/lib/commissions/request';
import { readSettings } from '../../src/lib/site-settings';

const GOOD: CommissionRequest = { name: 'Dana', email: 'dana@example.com', type: 'Bust', idea: 'My orc, laughing.', deadline: '' };
const JPEG = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3]);

afterEach(() => vi.restoreAllMocks());

describe('commission-request-form#AC-1 AC-2 on the page', () => {
  const render = async (status: 'open' | 'closed', types: { name: string; priceRange?: string; images: [] }[]) =>
    (await AstroContainer.create()).renderToString(CommissionsContent, {
      props: { settings: readSettings({ commissionSettings: { status }, contactSettings: { email: 'star@example.com', links: [] } }), types },
    });

  it('offers each commission type with its price, then the last choice', async () => {
    const html = await render('open', [{ name: 'Bust', priceRange: '$20–50', images: [] }, { name: 'Icon', images: [] }]);
    const options = [...html.matchAll(/<option value="([^"]*)"[^>]*>([^<]*)</g)].map((m) => [m[1], m[2]]);
    expect(options).toEqual([['', 'Choose one'], ['Bust', 'Bust ($20–50)'], ['Icon', 'Icon'], [NOT_SURE, NOT_SURE]]);
  });
  it('takes a few words instead when there are no types', async () => {
    const html = await render('open', []);
    expect(html).toContain('Request a commission');
    expect(html).toMatch(/<input id="request-type" name="type" type="text"/);
    expect(html).not.toContain('<select');
  });
  it('has no form while commissions are closed', async () => {
    const html = await render('closed', [{ name: 'Bust', images: [] }]);
    expect(html).not.toContain('Request a commission');
    expect(html).not.toContain('<form');
  });
});

describe('commission-request-form#AC-3 what is checked', () => {
  it('passes a complete request', () => {
    expect(checkRequest(GOOD, '2026-12-26')).toEqual({});
  });
  it('names each missing answer', () => {
    expect(checkRequest({ name: '', email: '', type: '', idea: '', deadline: '' })).toEqual({
      name: PROBLEMS.name, email: PROBLEMS.email, type: PROBLEMS.type, idea: PROBLEMS.idea,
    });
  });
  it.each(['dana', 'dana@', '@example.com', 'dana@example', 'a b@example.com', 'a@b.co, c@d.co', 'Dana <a@b.co>', `${'a'.repeat(LIMITS.email)}@b.co`])('refuses the address %s', (email) => {
    expect(checkRequest({ ...GOOD, email })).toEqual({ email: PROBLEMS.emailBad });
  });
  it('allows the longest answers and no longer', () => {
    expect(checkRequest({ ...GOOD, name: 'a'.repeat(LIMITS.name), idea: 'a'.repeat(LIMITS.idea) })).toEqual({});
    expect(checkRequest({ ...GOOD, name: 'a'.repeat(LIMITS.name + 1), idea: 'a'.repeat(LIMITS.idea + 1) })).toEqual({ name: PROBLEMS.nameLong, idea: PROBLEMS.ideaLong });
  });
  it('takes today or later as a deadline, and only real dates', () => {
    const today = '2026-12-26';
    expect(checkRequest({ ...GOOD, deadline: today }, today)).toEqual({});
    expect(checkRequest({ ...GOOD, deadline: '2026-12-25' }, today)).toEqual({ deadline: PROBLEMS.deadlinePast });
    for (const deadline of ['2027-02-30', '2027-13-01', 'soon', '01/02/2027']) expect(checkRequest({ ...GOOD, deadline }, today)).toEqual({ deadline: PROBLEMS.deadlineBad });
  });
  it('reads answers trimmed, with single-line answers on one line', () => {
    const typed: Record<string, string> = { name: ' Dana\r\nBcc: x@y.co ', email: ' dana@example.com ', type: 'T'.repeat(500), idea: ' one\r\ntwo ', deadline: '' };
    expect(readRequest((f) => typed[f])).toEqual({ name: 'Dana Bcc: x@y.co', email: 'dana@example.com', type: 'T'.repeat(LIMITS.type), idea: 'one\ntwo', deadline: '' });
    expect(readRequest(() => null)).toEqual({ name: '', email: '', type: '', idea: '', deadline: '' });
  });
});

describe('commission-request-form#AC-4 the email', () => {
  it('says who, what, when and the idea, and replies go to the client', () => {
    const mail = requestEmail({ ...GOOD, deadline: '2027-03-14' }, 2);
    expect(mail.subject).toBe('Commission request from Dana: Bust');
    expect(mail.replyTo).toEqual({ name: 'Dana', address: 'dana@example.com' });
    expect(mail.text).toBe(
      ['From: Dana (dana@example.com)', 'Would like: Bust', 'Deadline: 14 March 2027', 'Reference pictures: 2, attached', '', 'Their idea:', '', 'My orc, laughing.', '', '--', 'Sent from the form on your Commissions page. Reply to this email to write to Dana.'].join('\n'),
    );
  });
  it('says when there is no deadline and no pictures', () => {
    expect(requestEmail(GOOD, 0).text).toContain('Deadline: none given\nReference pictures: none');
  });
  it('writes the month in words', () => expect(longDate('2027-01-02')).toBe('2 January 2027'));
});

describe('commission-request-form#AC-5 AC-6 AC-8 receiving a request', () => {
  const post = (values: Partial<Record<string, string>> = {}, pictures: Uint8Array[] = []) => {
    const form = new FormData();
    for (const [k, v] of Object.entries({ ...GOOD, website: '', ...values })) form.set(k, v ?? '');
    pictures.forEach((p, i) => form.append('pictures', new File([p as BlobPart], `p${i}.jpg`)));
    return form;
  };
  const allow = () => true;

  it('emails the request with its pictures', async () => {
    const send = vi.fn(async (_: OutgoingMail) => undefined);
    expect(await receiveRequest(post({}, [JPEG, JPEG]), { send, allow })).toEqual({ status: 200, body: { ok: true } });
    const mail = send.mock.calls[0][0];
    expect(mail.subject).toBe('Commission request from Dana: Bust');
    expect(mail.text).toContain('Reference pictures: 2, attached');
    expect(mail.attachments.map((a) => [a.filename, a.contentType, a.content.length])).toEqual([['reference-1.jpg', 'image/jpeg', 7], ['reference-2.jpg', 'image/jpeg', 7]]);
  });
  it('sends nothing when something is wrong, and says what', async () => {
    const send = vi.fn(async () => undefined);
    expect(await receiveRequest(post({ email: 'nope' }), { send, allow })).toEqual({ status: 400, body: { ok: false, problems: { email: PROBLEMS.emailBad } } });
    expect(await receiveRequest(post({}, [new Uint8Array([0x4d, 0x5a, 1])]), { send, allow })).toMatchObject({ status: 400, body: { problems: { pictures: PROBLEMS.pictureBad } } });
    const big = new Uint8Array(LIMITS.pictureBytes + 1);
    big.set(JPEG);
    expect(await receiveRequest(post({}, [big]), { send, allow })).toMatchObject({ status: 400, body: { problems: { pictures: PROBLEMS.pictureBad } } });
    expect(await receiveRequest(post({}, Array(LIMITS.pictures + 1).fill(JPEG)), { send, allow })).toMatchObject({ status: 400, body: { problems: { pictures: PROBLEMS.picturesMany } } });
    expect(send).not.toHaveBeenCalled();
  });
  it('tells a robot all is well and sends nothing', async () => {
    const send = vi.fn(async () => undefined);
    expect(await receiveRequest(post({ website: 'https://spam.example' }), { send, allow })).toEqual({ status: 200, body: { ok: true } });
    expect(send).not.toHaveBeenCalled();
  });
  it('says so when it cannot send, without logging what the client wrote', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(await receiveRequest(post(), { allow })).toEqual({ status: 503, body: { ok: false } });
    const refused = Object.assign(new Error('550 dana@example.com'), { code: 'EENVELOPE', responseCode: 550 });
    expect(await receiveRequest(post(), { send: async () => { throw refused; }, allow })).toEqual({ status: 502, body: { ok: false } });
    expect(log).toHaveBeenCalledTimes(2);
    expect(JSON.stringify(log.mock.calls)).not.toMatch(/dana|orc/i);
    expect(JSON.stringify(log.mock.calls)).toContain('EENVELOPE');
  });
  it('stops a visitor who has sent too many', async () => {
    const send = vi.fn(async () => undefined);
    expect(await receiveRequest(post(), { send, allow: () => false })).toEqual({ status: 429, body: { ok: false } });
    expect(send).not.toHaveBeenCalled();
  });
  it('knows a JPEG by its first bytes', () => {
    expect(isJpeg(JPEG)).toBe(true);
    for (const other of [[0x89, 0x50, 0x4e], [0xff, 0xd8], [0xff, 0, 0xff], [0, 0xd8, 0xff], []]) expect(isJpeg(new Uint8Array(other))).toBe(false);
  });
  it('counts each visitor on their own, and forgets after the window', () => {
    let time = 0;
    const allowed = limiter(2, 1000, () => time);
    expect([allowed('a'), allowed('a'), allowed('a'), allowed('b')]).toEqual([true, true, false, true]);
    time = 999;
    expect(allowed('a')).toBe(false);
    time = 1000;
    expect(allowed('a')).toBe(true);
  });
});
