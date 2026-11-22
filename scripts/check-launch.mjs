import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
const root = resolve('dist');
const publicBuild = process.argv.includes('--public');
function files(dir) { return readdirSync(dir, { withFileTypes: true }).flatMap(e => e.isDirectory() ? files(join(dir,e.name)) : [join(dir,e.name)]); }
const htmlFiles = files(root).filter(p=>p.endsWith('.html'));
const problems = [];
const ids = new Map();
const html = new Map(htmlFiles.map(p=>[p,readFileSync(p,'utf8')]));
for (const [path,text] of html) ids.set(path,new Set([...text.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1])));
for (const [path,text] of html) {
  if (publicBuild && /https?:\/\/[^"\s<>]*duckdns\.org/.test(text)) problems.push(`${path}: LAN preview URL in public build`);
  for (const [,attr,raw] of text.matchAll(/\b(href|src)="([^"]+)"/g)) {
    if (!raw.startsWith('/') && !raw.startsWith('#')) continue;
    if (raw.startsWith('//')) continue;
    const parsed = new URL(raw,'https://site.invalid/'+path.slice(root.length+1));
    let target = raw.startsWith('#') ? path : join(root, decodeURIComponent(parsed.pathname));
    if (existsSync(target) && statSync(target).isDirectory()) target=join(target,'index.html');
    if (!existsSync(target)) { problems.push(`${path}: missing ${attr} ${raw}`); continue; }
    if (attr==='href' && parsed.hash && ids.has(target) && !ids.get(target).has(decodeURIComponent(parsed.hash.slice(1)))) problems.push(`${path}: missing heading ${raw}`);
  }
}
for (const file of files(root).filter(p => /sitemap.*\.xml$/.test(p))) {
  for (const [,location] of readFileSync(file,'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const pathname = new URL(location).pathname;
    if (pathname.endsWith('.xml')) continue;
    const target = join(root, pathname, 'index.html');
    if ((html.get(target) ?? '').includes('content="noindex, follow"')) problems.push(`${file}: noindex page in sitemap: ${pathname}`);
  }
}
for (const slug of ['nadare','guides/chaos-zero-nightmare']) {
 const path=join(root,slug,'index.html');const text=html.get(path)??'';
 const flatpak=text.indexOf('href="https://flatpak.nadare.app/nadare.flatpak"');
 if(flatpak<0 || flatpak>text.indexOf('data-appimage-download')) problems.push(`${slug}: Flatpak must be the recommended first installer`);
 if (!/<a\b[^>]*href="https:\/\/github\.com\/frostlinuxdev\/nadare\/releases\/download\/[^" ]+\.AppImage"[^>]*data-appimage-download/.test(text)) problems.push(`${slug}: no direct AppImage HTML fallback`);
}
console.log(`Launch checks: ${html.size} HTML pages${publicBuild ? ', public profile' : ''}`);
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log('Local links, headings and direct download fallbacks passed.');
