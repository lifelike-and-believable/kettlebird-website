// Star's own picture at the top of the Commissions page. Criteria: docs/specs/commissions-picture.md.
import { readFileSync } from 'node:fs';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';
import CommissionsContent from '../../src/components/settings/CommissionsContent.astro';
import { partSelector } from '../../src/lib/preview/parts';
import { readSettings, type RawSettings } from '../../src/lib/site-settings';
import { picture, TOP_PICTURE_WIDTHS } from '../../src/lib/site-settings-source';
import { fixLines, MESSAGES, SETTINGS_FIELDS, topPictureMessage } from '../../sanity-studio/lib/site-settings';

const asset = (size: string) => ({ asset: { _ref: `image-abc-${size}-png` } });
const render = async (raw: RawSettings) => {
  const container = await AstroContainer.create();
  return container.renderToString(CommissionsContent, { props: { settings: readSettings(raw, picture), types: [] } });
};
const imgTag = (html: string) => /<img[^>]*class="diner"[^>]*>/.exec(html)![0];

describe('content-editing-commissions-picture#AC-1 fields', () => {
  it('names and explains the picture and its words, and puts one inside the other', () => {
    expect(SETTINGS_FIELDS.commissionSettings.topPicture).toEqual({
      label: 'Picture at the top',
      description: 'Shown at the top of your Commissions page. Leave it empty to show the diner.',
    });
    expect(SETTINGS_FIELDS.commissionSettings.topPictureWords).toEqual({
      label: 'The picture in words',
      description: "For people who can't see the picture. Write out everything it says, prices included. If you change the picture, change this too: the old words stay until you do.",
    });
    const schema = readFileSync('sanity-studio/schemas/objects/commissionSettings.ts', 'utf8');
    expect(schema).toMatch(/name: 'topPicture',\s*type: 'image'/);
    expect(schema).toMatch(/Rule\.custom\(topPictureMessage\)/);
  });
});

describe('content-editing-commissions-picture#AC-2 rules', () => {
  it("won't publish a picture without its words", () => {
    expect(topPictureMessage({ ...asset('10x10') })).toBe("Write the picture out in words, prices included, for people who can't see it.");
    expect(topPictureMessage({ ...asset('10x10'), alt: '  ' })).toBe(MESSAGES.topPictureNoWords);
    expect(topPictureMessage({ ...asset('10x10'), alt: 'Sketch $35.' })).toBe(true);
    expect(topPictureMessage({ alt: '' })).toBe(true);
    expect(topPictureMessage(undefined)).toBe(true);
    expect(fixLines([{ path: ['topPicture'], message: MESSAGES.topPictureNoWords, level: 'error' }], {}, 'commissionSettings'))
      .toEqual(['Picture at the top: write it out in words']);
  });
});

describe('content-editing-commissions-picture#AC-3 on the page', () => {
  it("shows Star's picture and words in the diner's place", async () => {
    const html = await render({ commissionSettings: { status: 'open', topPicture: { ...asset('1500x2000'), alt: ' New menu. Sketch: $35. ' } } });
    expect(html.split('class="diner"').length - 1).toBe(1);
    expect(imgTag(html)).toContain('alt="New menu. Sketch: $35."');
    expect(imgTag(html)).toContain('abc-1500x2000.png');
    expect(imgTag(html)).toMatch(/width="1500"[^>]*height="2000"/);
    expect(html).not.toContain('A diner drawn by Star');
  });
  it.each([['no item', {}], ['no picture', { commissionSettings: { status: 'open' } }], ['a removed picture', { commissionSettings: { status: 'open', topPicture: { alt: 'Old words.' } } }]])('shows the diner with its own words: %s', async (_, raw) => {
    const html = await render(raw as RawSettings);
    expect(imgTag(html)).toContain('A diner drawn by Star');
    expect(imgTag(html)).toContain('commissions-diner');
    expect(html).not.toContain('Old words.');
  });
});

describe('content-editing-commissions-picture#AC-4 sizes', () => {
  it('offers several widths, none larger than the original', () => {
    const wide = picture(asset('3000x1500'), TOP_PICTURE_WIDTHS)!;
    expect(wide.srcset!.split(', ').map((s) => s.split(' ')[1])).toEqual(['760w', '1120w', '1520w', '2200w']);
    expect([wide.width, wide.height]).toEqual([2200, 1100]);
    const small = picture(asset('1000x500'), TOP_PICTURE_WIDTHS)!;
    expect(small.srcset!.split(', ').map((s) => s.split(' ')[1])).toEqual(['760w', '1000w']);
    expect([small.width, small.height]).toEqual([1000, 500]);
    expect(picture(asset('3000x1500'))).toEqual({ src: expect.any(String), width: 640, height: 320 });
  });
  it('limits the width and the height by the shape', async () => {
    const width = async (size: string) => /--most: (\d+)px/.exec(await render({ commissionSettings: { topPicture: { ...asset(size), alt: 'x' } } }))![1];
    expect(await width('3000x1500')).toBe('1100');
    expect(await width('1000x2000')).toBe('528');
    expect(/--most: (\d+)px/.exec(await render({}))![1]).toBe('760');
  });
});

describe('content-editing-commissions-picture#AC-5 preview', () => {
  it('outlines the picture', async () => {
    expect(partSelector('commissionSettings', 'topPicture', 'commissionSettings')).toBe('[data-part="commission-picture"]');
    expect(imgTag(await render({}))).toContain('data-part="commission-picture"');
  });
});
