// The Commissions page says how to ask for a commission once. Criteria: docs/specs/commission-request-form.md.
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';
import CommissionsContent from '../../src/components/settings/CommissionsContent.astro';
import { readSettings } from '../../src/lib/site-settings';

const render = async (status: string) => {
  const container = await AstroContainer.create();
  const html = await container.renderToString(CommissionsContent, { props: { settings: readSettings({ commissionSettings: { status } }), types: [] } });
  return html.replace(/<(script|style)[\s\S]*?<\/\1>|<!--[\s\S]*?-->/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
};

describe("commission-request-form#AC-15 the page's words", () => {
  it('open: the banner, then the steps in order, then the form', async () => {
    const words = await render('open');
    const at = ['Commissions are open.', 'How it works', 'Get in touch', 'Fill out the form below', 'Approval', 'Sketch', 'Delivery', 'Request a commission', 'Everything is needed unless it says optional.', 'Send request'].map((w) => words.indexOf(w));
    expect(at).not.toContain(-1);
    expect(at).toEqual([...at].sort((a, b) => a - b));
    expect(words.match(/fill (in|out) the form/gi)).toHaveLength(1);
    expect(words.match(/email me/gi)).toHaveLength(1);
    expect(words).not.toContain('Tell me what you have in mind');
  });
  it('keeps the invoice, deposit, sketch and delivery', async () => {
    const words = await render('open');
    for (const step of ["I'll confirm I'm available and send an invoice. Work starts once the deposit is paid.", "You'll get a sketch to approve before I finish the piece.", "You'll get high-resolution digital files once the balance is paid."]) expect(words).toContain(step);
  });
});

describe("commission-request-form#AC-16 the page's words, closed", () => {
  it('says closed once, with no way to ask', async () => {
    const words = await render('closed');
    expect(words.match(/Commissions are closed/g)).toHaveLength(1);
    for (const gone of ['form', 'How it works', 'email me', 'These are the kinds of commission']) expect(words).not.toContain(gone);
    expect(words).toContain('To hear when they open, follow me on the social links at the bottom of the page.');
  });
});
