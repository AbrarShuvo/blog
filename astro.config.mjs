import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { readdirSync, readFileSync } from 'node:fs';

// Per-post dates for sitemap <lastmod>: @astrojs/sitemap only sees page
// URLs, not content frontmatter, so read pubDate/updatedDate straight
// from the post files. updatedDate wins when present. Wrapped in
// try/catch so a bad date can never break the build — worst case a
// post ships without <lastmod>.
const postLastmod = new Map();
try {
  const dir = new URL('./src/content/blog/', import.meta.url);
  for (const file of readdirSync(dir)) {
    if (!file.endsWith('.md')) continue;
    const text = readFileSync(new URL(file, dir), 'utf8');
    const fm = text.match(/^---\n([\s\S]*?)\n---/);
    if (!fm) continue;
    const get = (key) => fm[1].match(new RegExp(`^${key}:\\s*(.+)$`, 'm'))?.[1]?.trim();
    const date = get('updatedDate') ?? get('pubDate');
    if (date) postLastmod.set(file.replace(/\.md$/, ''), new Date(date));
  }
} catch {
  // No <lastmod> rather than a broken build.
}

// The site URL lives in ONE place: this value.
// `site` must be origin-only (no path). Astro joins `site` + `base` +
// the page path, so a path inside `site` AND a `base` doubles it:
// the old default 'https://abrarshuvo.github.io/blog' with base
// '/blog' produced /blog/blog/... URLs in the sitemap and canonicals.
// Default is the GitHub Pages origin. Vercel sets ASTRO_SITE to the
// production origin, and when the blog moves to blog.abrarzamil.com,
// change the default below (see README.md).
const rawSite = process.env.ASTRO_SITE ?? 'https://abrarshuvo.github.io';
const siteUrl = new URL(rawSite);
const site = siteUrl.origin;

// The site lives at the root on Vercel and under /blog on GitHub Pages.
// `base` is the subpath the site is served under, separate from `site`.
// - No env (local build / Pages fallback default): '/blog'.
// - ASTRO_SITE set (Vercel, origin-only, served at root): '/'.
// - ASTRO_BASE set explicitly (the Pages workflow sets /blog): wins.
// A path inside a legacy ASTRO_SITE value is honoured as the base too,
// so an old '...github.io/blog' value still builds correct URLs.
const sitePath = siteUrl.pathname.replace(/\/$/, '');
const base =
  process.env.ASTRO_BASE ??
  (sitePath || (process.env.ASTRO_SITE ? '/' : '/blog'));

export default defineConfig({
  site,
  base,
  trailingSlash: 'always',
  integrations: [
    sitemap({
      serialize(item) {
        // /blog/<slug>/ -> the post's updatedDate (or pubDate).
        const slug = item.url.match(/\/blog\/([^/]+)\/$/)?.[1];
        const lastmod = slug ? postLastmod.get(slug) : undefined;
        return lastmod ? { ...item, lastmod } : item;
      },
    }),
  ],
});
