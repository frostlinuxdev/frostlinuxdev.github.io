import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
const guides = new URL('../src/content/docs/guides/', import.meta.url);
const forwards = [];
for (const name of readdirSync(guides, { recursive: true })) {
  if (!/\.mdx?$/.test(name)) continue;
  const target = readFileSync(new URL(name, guides), 'utf8').split('---')[1].match(/^forward:\s*"(.*)"/m)?.[1];
  if (target) forwards.push([name.replace(/(\/index)?\.mdx?$/, ''), target]);
}
test('a forward goes to a game page on nadare.app', () => {
  assert(forwards.length > 0);
  for (const [slug, target] of forwards) assert.match(target, /^https:\/\/nadare\.app\/games\/[a-z0-9-]+\/$/, slug);
});
// The Umamusume page on nadare.app links to this guide for its pictures.
test('the Umamusume guide stays, because its nadare.app page links to it', () => {
  assert(!forwards.some(([slug]) => slug === 'umamusume'));
});
test('a built forward page points browsers and search engines at the new page', { skip: !existsSync(new URL('../dist/', import.meta.url)) }, () => {
  const sitemap = readFileSync(new URL('../dist/sitemap-0.xml', import.meta.url), 'utf8');
  for (const [slug, target] of forwards) {
    const html = readFileSync(new URL(`../dist/guides/${slug}/index.html`, import.meta.url), 'utf8');
    assert(html.includes(`<meta http-equiv="refresh" content="0;url=${target}"`), slug);
    // The old guide must not flash up first. It appears after 3 seconds only if the forward failed.
    const head = html.slice(0, html.indexOf('</head>'));
    assert(head.includes(`location.replace("${target}")`), slug);
    assert(/body\{visibility:hidden;animation:[^}]*3s/.test(head), slug);
    assert.deepEqual([...html.matchAll(/<link rel="canonical" href="([^"]+)"/g)].map((m) => m[1]), [target], slug);
    assert(!/name="robots" content="noindex/.test(html), slug);
    assert(!sitemap.includes(`/guides/${slug}/<`), slug);
  }
});
test('every forwarded guide can still be read at /old/, outside search', { skip: !existsSync(new URL('../dist/', import.meta.url)) }, () => {
  const sitemap = readFileSync(new URL('../dist/sitemap-0.xml', import.meta.url), 'utf8');
  for (const [slug, target] of forwards) {
    const html = readFileSync(new URL(`../dist/guides/${slug}/old/index.html`, import.meta.url), 'utf8');
    assert(!html.includes('http-equiv="refresh"') && !html.includes('location.replace(') && !html.includes('forward-failed'), slug);
    assert(html.includes('content="noindex, follow"'), slug);
    assert(html.includes(`href="${target}"`), slug);
    assert(!html.includes('data-pagefind-body'), slug);
  }
  assert(!sitemap.includes('/old/'));
});
