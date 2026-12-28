// The RSS feed, built ahead of time with the pages. Spec: docs/specs/rss-feed.md.
import type { APIRoute } from 'astro';
import { getComicSeries } from '../lib/comics/source';
import { feedEntries, rssXml } from '../lib/feed';
import { getFeedArt, type FeedArtItem } from '../lib/queries';
import { urlFor } from '../lib/sanity';
import { siteHref } from '../lib/seo';
import { getStories } from '../lib/stories/source';

const PICTURE_WIDTH = 1000;

export const GET: APIRoute = async ({ site }) => {
  let items: FeedArtItem[] = [];
  try {
    items = await getFeedArt();
  } catch (e) {
    console.warn('[rss] Could not fetch art:', e);
  }
  const art = items.map((item) => ({
    id: item._id,
    title: item.title,
    added: item._createdAt,
    date: item.date,
    image: item.image?.asset ? urlFor(item.image).width(PICTURE_WIDTH).fit('max').auto('format').url() : undefined,
    alt: item.altText,
    description: item.description,
  }));
  const address = siteHref(site);
  const entries = feedEntries({ art, stories: await getStories(), comics: await getComicSeries() }, address);
  return new Response(rssXml(entries, address), { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
