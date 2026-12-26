// The Discord message that tells Star a commission request has been emailed. Everyone in the channel can read it, so
// it holds nothing the client wrote. Spec: docs/specs/commission-request-form.md (AC-12, AC-13).
import { longDate } from './request';

export function alertText(deadline: string, pictures: number): string {
  return `**New commission request!** Deadline: ${deadline ? longDate(deadline) : 'none given'}. Reference pictures: ${pictures || 'none'}. It's in your commissions email.`;
}

/** Posts to a Discord channel's webhook, or undefined when none is set. Never fails: the request has already been
 * emailed. The webhook's address is a secret, and fetch's errors can quote it, so only the error's name is logged. */
export function discordAlert(webhook: string | undefined): ((deadline: string, pictures: number) => Promise<void>) | undefined {
  if (!webhook) return undefined;
  return async (deadline, pictures) => {
    try {
      const { ok, status } = await fetch(webhook, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: alertText(deadline, pictures), allowed_mentions: { parse: [] } }),
        signal: AbortSignal.timeout(3000),
      });
      if (!ok) console.error('[commissions] A request was emailed, but Discord refused its alert:', status);
    } catch (e) {
      console.error('[commissions] A request was emailed, but its Discord alert could not be sent:', (e as Error).name);
    }
  };
}
