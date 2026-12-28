// Where Star's diner picture sits on the Commissions page: at the top while commissions are open; under the
// banner while they're closed, so its prices don't come before the news that they are.
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { expect, it } from 'vitest';
import CommissionsContent from '../../src/components/settings/CommissionsContent.astro';
import { readSettings } from '../../src/lib/site-settings';

it.each([['open', true], ['closed', false]] as const)('%s: one picture, first or after the banner', async (status, first) => {
  const container = await AstroContainer.create();
  const html = await container.renderToString(CommissionsContent, { props: { settings: readSettings({ commissionSettings: { status } }), types: [] } });
  expect(html.split('class="diner"').length - 1).toBe(1);
  expect(html.indexOf('class="diner"') < html.indexOf('data-part="commission-banner"')).toBe(first);
});
