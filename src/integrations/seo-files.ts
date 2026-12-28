// Writes robots.txt, sitemap-index.xml and sitemap-0.xml beside the built pages (site-search AC-2, AC-3),
// from the site's address and the pages the build made, with each piece's picture (portfolio-piece-pages AC-17).
import { readFile, writeFile } from 'node:fs/promises';
import type { AstroIntegration } from 'astro';
import { pagePictureUrl, robotsTxt, sitemapIndex, sitemapPaths, sitemapXml } from '../lib/seo';

export function seoFiles(): AstroIntegration {
  let site = '';
  return {
    name: 'seo-files',
    hooks: {
      'astro:config:done': ({ config }) => {
        site = config.site ?? '';
      },
      'astro:build:done': async ({ dir, pages, logger }) => {
        const paths = sitemapPaths(pages.map((p) => p.pathname));
        const pictures = new Map<string, string>();
        for (const path of paths.filter((p) => /^\/portfolio\/[^/]+$/.test(p))) {
          const picture = pagePictureUrl(await readFile(new URL(`.${path}/index.html`, dir), 'utf8'));
          if (picture) pictures.set(path, picture);
        }
        await writeFile(new URL('robots.txt', dir), robotsTxt(site));
        await writeFile(new URL('sitemap-index.xml', dir), sitemapIndex(site));
        await writeFile(new URL('sitemap-0.xml', dir), sitemapXml(site, paths, pictures));
        logger.info(`robots.txt and the sitemap (${paths.length} pages) for ${site}`);
      },
    },
  };
}
