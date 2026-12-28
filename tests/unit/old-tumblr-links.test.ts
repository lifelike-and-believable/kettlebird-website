// Links to Star's Tumblr posts through kettlebird.com, from before the site moved there.
// Criteria: docs/specs/site-search.md AC-14.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { withSiteRoutes, type VercelConfig } from '../../src/lib/deploy-routes';

const vercel = JSON.parse(readFileSync('vercel.json', 'utf8'));
const adapter: VercelConfig = { version: 3, routes: [{ handle: 'filesystem' }, { src: '^/.*$', dest: '/404.html', status: 404 }] };

/** Where the built routes send an address, if they forward it. */
function forwards(path: string): { status?: number; to: string } | undefined {
  for (const route of withSiteRoutes(adapter, vercel).routes) {
    const match = route.src && !route.continue && new RegExp(route.src).exec(path);
    if (!match) continue;
    const to = route.headers?.Location;
    return to ? { status: route.status, to: to.replace('$1', match[1] ?? '') } : undefined;
  }
}

describe('site-search#AC-14 old Tumblr links', () => {
  it('forwards a post to the same post on Tumblr', () => {
    expect(forwards('/post/123')).toEqual({ status: 308, to: 'https://kettle-bird.tumblr.com/post/123' });
    expect(forwards('/post/123/a-fox-and-a-kettle')).toEqual({ status: 308, to: 'https://kettle-bird.tumblr.com/post/123/a-fox-and-a-kettle' });
  });
  it('leaves every other address alone', () => {
    for (const path of ['/', '/posts/1', '/writing/post/1', '/portfolio', '/studio/post/1']) expect(forwards(path)).toBeUndefined();
  });
  it('comes after files and before the catch-all, and is safe to run twice', () => {
    const { routes } = withSiteRoutes(adapter, vercel);
    const at = routes.findIndex((r) => r.headers?.Location);
    expect(at).toBeGreaterThan(routes.findIndex((r) => r.handle === 'filesystem'));
    expect(at).toBeLessThan(routes.findIndex((r) => r.status === 404));
    expect(withSiteRoutes({ version: 3, routes }, vercel).routes).toEqual(routes);
  });
  it('forwards for now (307) when a redirect is not permanent', () => {
    const out = withSiteRoutes({ version: 3, routes: [] }, { redirects: [{ source: '/a', destination: '/b', permanent: false }] });
    expect(out.routes).toEqual([{ src: '^/a$', status: 307, headers: { Location: '/b' } }]);
  });
});
