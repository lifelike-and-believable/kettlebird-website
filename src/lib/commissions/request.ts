// A commission request: what the form asks, what's wrong with an answer, and the email Star gets.
// Shared by the form (src/components/settings/CommissionForm.astro) and the address it posts to
// (src/pages/api/commission-request.ts). Spec: docs/specs/commission-request-form.md. Pure.

export const LIMITS = {
  name: 100,
  email: 200,
  type: 150,
  idea: 5000,
  pictures: 4,
  /** Each picture as sent. Four of them stay under the 4.5 MB a Vercel function accepts. */
  pictureBytes: 1_000_000,
} as const;

/** The last choice under "What would you like?". */
export const NOT_SURE = 'Something else, or not sure yet';

export interface CommissionRequest {
  name: string;
  email: string;
  /** One of Star's commission types, or the client's own words when the page lists none. */
  type: string;
  idea: string;
  /** yyyy-mm-dd, or empty. */
  deadline: string;
}
export type Field = keyof CommissionRequest | 'pictures';
export type Problems = Partial<Record<Field, string>>;

export const PROBLEMS = {
  name: 'Add your name.',
  nameLong: `Keep your name under ${LIMITS.name} characters.`,
  email: 'Add your email address, so I can reply.',
  emailBad: "This doesn't look like an email address.",
  type: "Say what you'd like.",
  idea: 'Tell me a little about your idea.',
  ideaLong: `Keep your idea under ${LIMITS.idea} characters.`,
  deadlineBad: 'Choose a date, or leave this empty.',
  deadlinePast: 'This date has passed. Choose a later one, or leave this empty.',
  picturesMany: `Send up to ${LIMITS.pictures} pictures. You can add links to more in your idea.`,
  pictureBad: "One of the pictures couldn't be read. Try a JPEG or PNG.",
} as const;

/** One line of text: no line breaks, so nothing typed can add lines to the email's headers. */
const line = (value: unknown): string => (typeof value === 'string' ? value.replace(/\s+/g, ' ').trim() : '');

export function readRequest(value: (field: keyof CommissionRequest) => unknown): CommissionRequest {
  const idea = value('idea');
  return {
    name: line(value('name')),
    email: line(value('email')),
    type: line(value('type')).slice(0, LIMITS.type),
    idea: typeof idea === 'string' ? idea.replace(/\r\n?/g, '\n').trim() : '',
    deadline: line(value('deadline')),
  };
}

function realDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

/** What's wrong with a request, by field; empty when it can be sent. `today` is the client's date, as
 * yyyy-mm-dd; without it (on the server, which may be a day off) a past deadline isn't noticed. */
export function checkRequest(request: CommissionRequest, today?: string): Problems {
  const problems: Problems = {};
  if (!request.name) problems.name = PROBLEMS.name;
  else if (request.name.length > LIMITS.name) problems.name = PROBLEMS.nameLong;
  if (!request.email) problems.email = PROBLEMS.email;
  else if (request.email.length > LIMITS.email || !/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(request.email)) problems.email = PROBLEMS.emailBad;
  if (!request.type) problems.type = PROBLEMS.type;
  if (!request.idea) problems.idea = PROBLEMS.idea;
  else if (request.idea.length > LIMITS.idea) problems.idea = PROBLEMS.ideaLong;
  if (request.deadline && !realDate(request.deadline)) problems.deadline = PROBLEMS.deadlineBad;
  else if (request.deadline && today && request.deadline < today) problems.deadline = PROBLEMS.deadlinePast;
  return problems;
}

/** The form sends every picture as a JPEG; anything else didn't come from it. */
export function isJpeg(bytes: Uint8Array): boolean {
  return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
}

/** "14 March 2027": the month in words, so no one reads it the other way round. */
export function longDate(value: string): string {
  return new Date(`${value}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
}

export interface RequestEmail { subject: string; text: string; replyTo: { name: string; address: string } }

/** The email Star gets. Replying to it writes to the client. */
export function requestEmail(request: CommissionRequest, pictures: number): RequestEmail {
  const rows = [
    `From: ${request.name} (${request.email})`,
    `Would like: ${request.type}`,
    `Deadline: ${request.deadline ? longDate(request.deadline) : 'none given'}`,
    `Reference pictures: ${pictures ? `${pictures}, attached` : 'none'}`,
  ];
  return {
    subject: `Commission request from ${request.name}: ${request.type}`,
    text: [...rows, '', 'Their idea:', '', request.idea, '', '--', `Sent from the form on your Commissions page. Reply to this email to write to ${request.name}.`].join('\n'),
    replyTo: { name: request.name, address: request.email },
  };
}

/** Allows `max` sends per key in any `windowMs`, so one visitor can't flood Star's inbox. Kept in memory:
 * each running copy of the site counts on its own, so it slows a flood rather than ruling one out. */
export function limiter(max: number, windowMs: number, now: () => number = Date.now) {
  const sent = new Map<string, number[]>();
  return (key: string): boolean => {
    const time = now();
    for (const [k, times] of sent) if (times.every((t) => time - t >= windowMs)) sent.delete(k);
    const recent = (sent.get(key) ?? []).filter((t) => time - t < windowMs);
    if (recent.length >= max) return false;
    sent.set(key, [...recent, time]);
    return true;
  };
}
