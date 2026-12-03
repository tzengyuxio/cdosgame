import { defineConfig, passthroughImageService } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { readFileSync, readdirSync } from 'node:fs';
import { lastModified, latestModified } from './src/lib/gitdates.js';
import { magazineHref } from './src/lib/magazine-links.js';
import { COMPANY_ALIASES } from './src/lib/company-aliases.js';

// Served at the root of a custom domain (cdosgame.simagame.me, see public/CNAME).
// BASE is the path prefix for internal links — empty string at a domain root.
const BASE = '';
// Same rule as slash() in src/lib/links.js (that module reads import.meta.env,
// so the config cannot import it).
const slash = p => p.replace(/^([^?#]*?)\/?([?#].*)?$/, (m, path, rest = '') =>
  !path || /\.[a-z0-9]+$/i.test(path) ? m : `${path}/${rest}`);

// In a production build only published games get a detail page (see the
// `PROD ? data.published : true` gate in the routes). Entity bodies — e.g. a
// company's product-catalogue table — routinely link games that don't have a
// page yet; in PROD those <a> are unwrapped to plain text so the static site
// ships no dangling hrefs. In dev every game is reachable, so nothing is
// stripped. Computed once from frontmatter at config load.
const PROD = process.env.NODE_ENV === 'production'
  || process.argv.includes('build')
  || process.env.npm_lifecycle_event === 'build';
const PUBLISHED_GAME_IDS = (() => {
  if (!PROD) return null;
  const dir = new URL('./content/games/', import.meta.url);
  const ids = new Set();
  for (const file of readdirSync(dir)) {
    if (!file.endsWith('.md')) continue;
    const fm = (readFileSync(new URL(file, dir), 'utf8').match(/^---\n([\s\S]*?)\n---/) || [null, ''])[1];
    const id = (fm.match(/^id:\s*(\S+)/m) || [])[1];
    if (id && /^published:\s*true\s*$/m.test(fm)) ids.add(id);
  }
  return ids;
})();

// Astro applies `base` to its own routing/assets, but does NOT rewrite absolute
// links written inside markdown bodies (e.g. [大宇](/companies/大宇)). This rehype
// plugin prefixes BASE onto absolute internal <a href> so content cross-links
// work under the project base (external links are left alone), and unwraps links
// to unpublished games in PROD (see above).
function rehypeBaseLinks() {
  const visit = (parent) => {
    const out = [];
    for (const node of parent.children || []) {
      if (node.tagName === 'a' && node.properties && typeof node.properties.href === 'string') {
        const href = node.properties.href;
        const gm = href.match(/^\/games\/(cdg-\d+)$/);
        if (PUBLISHED_GAME_IDS && gm && !PUBLISHED_GAME_IDS.has(gm[1])) {
          visit(node);                       // base-prefix any nested links first
          out.push(...(node.children || [])); // unwrap: keep the link text only
          continue;
        }
        if (href.startsWith('/') && !href.startsWith('//')) node.properties.href = slash(BASE + href);
        else if (/^https?:\/\//.test(href) || href.startsWith('//')) {
          // external link → open in a new tab
          node.properties.target = '_blank';
          node.properties.rel = 'noopener nofollow';
        }
      }
      visit(node);
      out.push(node);
    }
    parent.children = out;
  };
  return (tree) => visit(tree);
}

// Inline media embeds: a markdown image whose src is `media:<file>[#align]`
// (align = right|left|center, default right) becomes a floated <figure> pointing
// at public/media/games/<id>/<file>. The game id is read from the content file
// path. See docs/media.md §4.
function rehypeMedia() {
  return (tree, file) => {
    // derive collection + slug from the content file path (games/companies/people)
    const pm = String(file?.path || file?.history?.[0] || '').match(/content\/(games|companies|people)\/(.+?)\.md$/);
    const dir = pm ? `${BASE}/media/${pm[1]}/${pm[2]}` : null;
    // 圖說裡的「刊名＋期號」連到 NostaLib 該期（與圖庫 lightbox 同一份對照表）。
    // 嵌入圖的圖說就在版面上，直接掛連結；圖庫縮圖則維持純文字、放大才顯示。
    const captionNodes = (alt) => {
      const mag = magazineHref(alt);
      const at = mag ? alt.indexOf(mag.label) : -1;
      if (at < 0) return [{ type: 'text', value: alt }];
      const link = {
        type: 'element', tagName: 'a',
        properties: { href: mag.url, target: '_blank', rel: 'noopener nofollow' },
        children: [{ type: 'text', value: mag.label }],
      };
      return [
        ...(at ? [{ type: 'text', value: alt.slice(0, at) }] : []),
        link,
        ...(at + mag.label.length < alt.length ? [{ type: 'text', value: alt.slice(at + mag.label.length) }] : []),
      ];
    };
    const toFigure = (alt, src) => {
      const [name, align = 'right'] = src.slice('media:'.length).split('#');
      const href = dir ? `${dir}/${name}` : name;
      return {
        type: 'element', tagName: 'figure', properties: { className: ['fig', align] },
        children: [
          { type: 'element', tagName: 'img', properties: { className: ['fig-img'], src: href, alt, loading: 'lazy', dataFull: href, dataCaption: alt }, children: [] },
          ...(alt ? [{ type: 'element', tagName: 'figcaption', properties: {}, children: captionNodes(alt) }] : []),
        ],
      };
    };
    const isMediaImg = (n) => n.tagName === 'img'
      && typeof n.properties?.src === 'string' && n.properties.src.startsWith('media:');
    const visit = (node) => {
      // a paragraph holding nothing but media images: 1 → unwrap to a lone
      // <figure>, 2+ → a .fig-row flex strip so they sit side by side, in order.
      if (node.tagName === 'p') {
        const kids = node.children.filter(c => !(c.type === 'text' && !c.value.trim()));
        if (kids.length && kids.every(isMediaImg)) {
          const figs = kids.map(c => toFigure(c.properties.alt || '', c.properties.src));
          Object.assign(node, figs.length === 1 ? figs[0]
            : { type: 'element', tagName: 'div', properties: { className: ['fig-row'] }, children: figs });
          return;
        }
      }
      for (const child of node.children || []) {
        if (isMediaImg(child)) {
          Object.assign(child, toFigure(child.properties.alt || '', child.properties.src));
          continue;
        }
        visit(child);
      }
    };
    visit(tree);
  };
}

export default defineConfig({
  site: 'https://cdosgame.simagame.me',
  base: '/',
  // v1 has no images; use a no-op image service so the build does not require
  // the native `sharp` dependency.
  image: { service: passthroughImageService() },
  markdown: { rehypePlugins: [rehypeBaseLinks, rehypeMedia] },
  // The single stylesheet is ~6 KiB over the wire but sat on the critical path
  // as a second round trip (Lighthouse measured 474 ms). Inlining it trades a
  // little repetition per page for one less blocking request; the host caps
  // caching at 10 minutes anyway, so a shared CSS file buys little.
  build: { inlineStylesheets: 'always' },
  // 公司改名／別名的舊網址導向不在這裡設定：改由 companies/[name].astro 依精選表
  // src/lib/company-aliases.js 生成「即時 client redirect + 重導向自橫幅」的頁面，
  // 避免 Astro 內建 redirect 的白頁閃動。
  integrations: [sitemap({ serialize: sitemapLastmod, filter: notAliasPage })],
  // three.js is only reached through BoxViewer's dynamic import, so Vite finds
  // it after startup and serves a stale pre-bundle (504) until a reload.
  // Pre-bundling it up front keeps the dev-only PNG export working.
  vite: { optimizeDeps: { include: ['three'] } },
});

// Attach <lastmod> to each sitemap URL. Entity pages (games/companies/people/
// series/teams/topics) map 1:1 to a content file → use that file's last git
// commit date (same source as JSON-LD dateModified, see src/lib/gitdates.js).
// Listing/aggregate pages (home, /years, /genres, …) have no single source
// file → fall back to the site-wide latest commit date. Degrades to no lastmod
// if git history is unavailable (shallow clone). Requires fetch-depth: 0 in CI.
const SITEMAP_COLLECTIONS = ['games', 'companies', 'people', 'series', 'teams', 'topics'];
function sitemapLastmod(item) {
  const path = new URL(item.url).pathname;                       // /games/cdg-0034/
  const rel = decodeURIComponent(path.slice(BASE.length + 1).replace(/\/$/, ''));
  const seg = rel.split('/');
  let lastmod;
  if (seg.length === 2 && SITEMAP_COLLECTIONS.includes(seg[0])) {
    lastmod = lastModified(`content/${seg[0]}/${seg[1]}.md`);
  }
  lastmod ??= latestModified();
  return lastmod ? { ...item, lastmod } : item;
}

// Company alias URLs are noindex client redirects (src/pages/companies/[name].astro);
// listing them in the sitemap makes Search Console report "excluded by noindex".
// An alias that is also a company md id renders a real page, so keep that one.
const COMPANY_IDS = new Set(readdirSync(new URL('./content/companies/', import.meta.url))
  .filter(f => f.endsWith('.md')).map(f => f.slice(0, -3)));
const ALIAS_PATHS = new Set(Object.keys(COMPANY_ALIASES)
  .filter(n => !COMPANY_IDS.has(n))
  .map(n => `${BASE}/companies/${n}/`));
function notAliasPage(url) {
  return !ALIAS_PATHS.has(decodeURIComponent(new URL(url).pathname));
}
