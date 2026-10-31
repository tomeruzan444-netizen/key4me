// Read-only audit: maps every internal link in page content and flags
// anchor↔target mismatches + broken targets. Changes NOTHING.
import fs from 'node:fs';
import path from 'node:path';
const DIR = path.join(process.cwd(), 'src/data/pages');

const dec = u => { try { return decodeURIComponent(u); } catch { return u; } };
const normPath = u => dec(u).replace(/^https?:\/\/(www\.)?keyforme\.co\.il/i, '').split('#')[0].split('?')[0].replace(/\/+$/, '') || '/';

// 1) Load pages: slug + content
const pages = [];
for (const f of fs.readdirSync(DIR)) {
  if (!f.endsWith('.ts') || f === '_type.ts') continue;
  const s = fs.readFileSync(path.join(DIR, f), 'utf8');
  const slug = (s.match(/slug:\s*`([^`]*)`/) || [])[1];
  const content = (s.match(/content:\s*`([\s\S]*?)`,\s*\n?};?\s*$/) || s.match(/content:\s*`([\s\S]*)`/) || [])[1] || '';
  if (slug) pages.push({ file: f, slug: normPath(slug), content });
}
const valid = new Set(pages.map(p => p.slug));
valid.add('/'); valid.add('/בלוג');

// 2) Build city list from slugs (segment after a service prefix)
const PREFIXES = ['/קודן-לרכב-ב', '/שכפול-מפתח-לרכב-ב', '/שכפול-מפתחות-לרכב-ב', '/מנעולן-ב', '/פורץ-רכבים-ב', '/פורץ-מנעולים-ב'];
const cities = new Set();
for (const p of pages) for (const pre of PREFIXES) {
  if (p.slug.startsWith(pre)) { let c = p.slug.slice(pre.length).replace(/-מחירי.*$/, ''); if (c && c.length > 1) cities.add(c); }
}
const cityList = [...cities].sort((a, b) => b.length - a.length); // longest first
const cityOf = (text, hyphen) => { // find a city mentioned in text
  const t = hyphen ? text : text.replace(/\s+/g, '-');
  for (const c of cityList) if (t.includes(c)) return c;
  return null;
};

// service-type of a slug/anchor
const SERVICE = [
  ['codan', /קודן|אימובילייזר|עלוקה/], ['key', /שכפול|שחזור|מפתח/], ['carbreak', /פורץ-?רכב|פריצת-?רכב/],
  ['lockbreak', /פורץ-?מנעול|פריצת-?מנעול/], ['locksmith', /מנעולן/], ['door', /דלת|פלדלת|רב-?בריח|צילינדר|ממד/],
  ['safe', /כספת/], ['switch', /סוויץ|מפתח-?תקוע/], ['remote', /שלט/],
];
const svcOf = t => { const x = t.replace(/\s+/g, '-'); for (const [k, re] of SERVICE) if (re.test(x)) return k; return null; };

// 3) Scan links
const LINK_RE = /<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi;
let total = 0, broken = [], cityMis = [], svcMis = [], anchorCityNoTarget = [];
for (const p of pages) {
  let m;
  LINK_RE.lastIndex = 0;
  while ((m = LINK_RE.exec(p.content))) {
    const rawHref = m[1];
    if (/^(tel:|mailto:|https?:\/\/(?!(www\.)?keyforme)|wa\.me|#|javascript:)/i.test(rawHref)) continue; // external/non-page
    if (!/^\/|keyforme\.co\.il/i.test(rawHref)) continue;
    const target = normPath(rawHref);
    const anchor = m[2].replace(/<[^>]+>/g, '').replace(/&[a-z#0-9]+;/gi, ' ').replace(/\s+/g, ' ').trim();
    if (!anchor) continue;
    total++;
    const rec = { from: p.slug, anchor, target };
    // broken
    if (!valid.has(target)) { broken.push(rec); continue; }
    if (target === p.slug) continue; // self-link, skip mismatch checks
    // city mismatch
    const aCity = cityOf(anchor, false), tCity = cityOf(target, true);
    if (aCity && tCity && aCity !== tCity) { cityMis.push({ ...rec, aCity, tCity }); continue; }
    if (aCity && !tCity) { anchorCityNoTarget.push({ ...rec, aCity }); continue; }
    // service mismatch (only when both clearly typed and differ)
    const aSvc = svcOf(anchor), tSvc = svcOf(target);
    if (aSvc && tSvc && aSvc !== tSvc) svcMis.push({ ...rec, aSvc, tSvc });
  }
}

const out = [];
out.push(`# Link audit — internal links in page content (READ-ONLY)\n`);
out.push(`Total internal content links scanned: ${total}`);
out.push(`Cities detected from slugs: ${cityList.length}\n`);
out.push(`## 🔴 BROKEN (target page does not exist): ${broken.length}`);
broken.forEach(r => out.push(`  [${r.from}]  "${r.anchor}"  ->  ${r.target}`));
out.push(`\n## 🟠 CITY MISMATCH (anchor city ≠ target city): ${cityMis.length}`);
cityMis.forEach(r => out.push(`  [${r.from}]  "${r.anchor}" (${r.aCity})  ->  ${r.target} (${r.tCity})`));
out.push(`\n## 🟡 SERVICE MISMATCH (anchor service ≠ target service): ${svcMis.length}`);
svcMis.forEach(r => out.push(`  [${r.from}]  "${r.anchor}" (${r.aSvc})  ->  ${r.target} (${r.tSvc})`));
out.push(`\n## 🔵 ANCHOR NAMES A CITY but target has none (maybe should link to that city's page): ${anchorCityNoTarget.length}`);
anchorCityNoTarget.forEach(r => out.push(`  [${r.from}]  "${r.anchor}" (${r.aCity})  ->  ${r.target}`));

fs.writeFileSync('_link_audit.txt', out.join('\n'));
console.log(`total links: ${total} | broken: ${broken.length} | city-mismatch: ${cityMis.length} | service-mismatch: ${svcMis.length} | anchor-city-no-target: ${anchorCityNoTarget.length}`);
console.log('\n--- BROKEN ---'); broken.slice(0, 40).forEach(r => console.log(`  [${r.from}] "${r.anchor}" -> ${r.target}`));
console.log('\n--- CITY MISMATCH ---'); cityMis.slice(0, 40).forEach(r => console.log(`  [${r.from}] "${r.anchor}"(${r.aCity}) -> ${r.target}(${r.tCity})`));
console.log('\n--- SERVICE MISMATCH ---'); svcMis.slice(0, 30).forEach(r => console.log(`  [${r.from}] "${r.anchor}"(${r.aSvc}) -> ${r.target}(${r.tSvc})`));
