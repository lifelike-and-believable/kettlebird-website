// Unit tests for .github/scripts/ci-scope.mjs: which slow checks a pull request can skip.
import { describe, expect, it } from 'vitest';
// @ts-ignore -- a .mjs script without types; astro check may or may not resolve it.
import { parseChanges, scope } from '../../.github/scripts/ci-scope.mjs';
import stryker from '../../stryker.config.mjs';

const TESTS: Record<string, string> = {
  'tests/unit/logic.test.ts': "import { x } from '../../src/lib/x';",
  'tests/unit/page.test.ts': "import Page from '../../src/components/Page.astro';",
};
const run = (...files: string[]) =>
  scope(
    files.map((file) => ({ status: file[0], path: file.slice(2) })),
    stryker.mutate,
    (path: string) => TESTS[path],
  );

describe('the browser tests and tutorials', () => {
  it.each(['docs/PROJECT_PLAN.md', 'docs/design/arrows.md', 'docs/design/mockups/a/1.png', 'docs/specs/rss-feed.md', 'README.md', 'CLAUDE.md'])(
    'are skipped for %s alone',
    (path) => expect(run(`M ${path}`)).toEqual({ browser: false, mutation: false }),
  );

  it.each(['docs/user/going-live.md', 'docs/tutorials/going-live.md', 'src/styles/ink/a.css', 'src/images/a.webp', 'public/a.png', 'package-lock.json', '.github/workflows/build.yml', 'something-new.txt'])(
    'run for %s, even beside a document',
    (path) => expect(run('M docs/PROJECT_PLAN.md', `M ${path}`).browser).toBe(true),
  );
});

describe('mutation testing', () => {
  it.each(['M src/lib/feed.ts', 'A src/lib/new/thing.ts', 'D sanity-studio/lib/help.ts', 'M stryker.config.mjs', 'M tests/fixtures/comics.ts'])(
    'runs for %s',
    (change) => expect(run('M docs/PROJECT_PLAN.md', change).mutation).toBe(true),
  );

  it('runs when a test of the logic changes or goes, but not when one is added', () => {
    expect(run('M tests/unit/logic.test.ts').mutation).toBe(true);
    expect(run('D tests/unit/logic.test.ts').mutation).toBe(true);
    expect(run('A tests/unit/logic.test.ts').mutation).toBe(false);
  });

  it('is skipped for styles, pages, pictures and the tests of them', () => {
    expect(run('M src/styles/ink/a.css', 'M src/pages/news.astro', 'A src/images/a.webp', 'M tests/e2e/home.spec.ts', 'M tests/unit/page.test.ts')).toEqual({
      browser: true,
      mutation: false,
    });
  });

  it('is skipped for a file Stryker leaves out', () => {
    expect(stryker.mutate).toContain('!src/lib/queries.ts');
    expect(run('M src/lib/queries.ts').mutation).toBe(false);
  });
});

it('runs everything when no changed file is found', () => {
  expect(run()).toEqual({ browser: true, mutation: true });
});

it('reads git\'s list, whatever the file names', () => {
  expect(parseChanges('M\0docs/a b.md\0D\0src/é.ts\0')).toEqual([
    { status: 'M', path: 'docs/a b.md' },
    { status: 'D', path: 'src/é.ts' },
  ]);
  expect(parseChanges('')).toEqual([]);
});
