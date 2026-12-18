import { chromium } from 'playwright';
import { AxeBuilder } from '@axe-core/playwright';
import fs from 'node:fs';

const BASE = 'https://architecture-academy.vercel.app';
const SECTIONS = ['meaning','diagram','layers','example','purpose','principles','client','check'];

const lessons = fs.readdirSync('content/architectures').sort().map(f => {
  const t = fs.readFileSync('content/architectures/'+f,'utf8');
  return {
    file: f,
    slug: /^slug:\s*(\S+)/m.exec(t)[1],
    title: /^title:\s*(.+)$/m.exec(t)[1],
    mermaid: (t.match(/```mermaid/g)||[]).length,
    svg: (t.match(/<svg /g)||[]).length,
  };
});

const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1440, height: 1000 } });
const p = await ctx.newPage();
const rows = [], problems = [], allLinks = new Set();

for (const L of lessons) {
  const url = `${BASE}/architectures/${L.slug}`;
  const resp = await p.goto(url, { waitUntil: 'networkidle' });
  const bad = s => problems.push(`${L.slug}: ${s}`);
  if (resp.status() !== 200) { bad(`HTTP ${resp.status()}`); continue; }

  const d = await p.evaluate((SECTIONS) => {
    const q = s => [...document.querySelectorAll(s)];
    const diagrams = q('.diagram__scroll > svg').map(s => {
      const vb = Number((s.getAttribute('viewBox')||'0 0 0 0').split(/\s+/)[2]);
      return { vb, scale: vb ? +(s.getBoundingClientRect().width / vb).toFixed(2) : 0 };
    });
    const rail = q('nav a[href^="#"]').map(a => a.getAttribute('href').slice(1));
    return {
      missingSections: SECTIONS.filter(id => !document.getElementById(id)),
      railBroken: rail.filter(id => id && !document.getElementById(id)),
      diagrams,
      panels: q('.diagram__explain').length,
      rawMermaid: q('pre code.language-mermaid, pre.mermaid').length,
      strayFence: document.body.innerText.includes('```'),
      quiz: q('[data-quiz], .quiz, #check').length > 0,
      h1: q('h1').length,
      h2: q('h2').length,
      internal: [...new Set(q('a[href^="/"]').map(a => a.getAttribute('href').split('#')[0]))],
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      words: document.body.innerText.split(/\s+/).length,
      imgAlt: q('img').filter(i => !i.hasAttribute('alt')).length,
    };
  }, SECTIONS);

  d.internal.forEach(h => allLinks.add(h));
  if (d.missingSections.length) bad('missing sections: ' + d.missingSections.join(','));
  if (d.railBroken.length)      bad('rail anchors broken: ' + d.railBroken.join(','));
  if (d.rawMermaid)             bad(`${d.rawMermaid} raw mermaid blocks`);
  if (d.strayFence)             bad('stray ``` in rendered text');
  if (!d.quiz)                  bad('no knowledge check');
  if (d.h1 !== 1)               bad(`h1 count = ${d.h1}`);
  if (d.overflow > 0)           bad(`overflow ${d.overflow}px @1440`);
  if (d.imgAlt)                 bad(`${d.imgAlt} img without alt`);
  const expected = L.mermaid + L.svg;
  if (d.diagrams.length !== expected) bad(`diagrams ${d.diagrams.length}, source has ${expected}`);
  if (d.panels !== expected)          bad(`explanation panels ${d.panels} vs ${expected} diagrams`);
  const worst = d.diagrams.length ? Math.min(...d.diagrams.map(x=>x.scale)) : 1;
  if (worst < 0.75) bad(`diagram scale ${worst}`);

  // mobile
  await p.setViewportSize({ width: 360, height: 800 });
  const ov360 = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  if (ov360 > 0) bad(`overflow ${ov360}px @360`);
  await p.setViewportSize({ width: 1440, height: 1000 });

  rows.push({ slug: L.slug, dia: d.diagrams.length, panels: d.panels, worst, h2: d.h2, words: d.words });
}

console.log('slug'.padEnd(34) + 'diag  panels  worst  h2   words');
console.log('-'.repeat(70));
for (const r of rows)
  console.log(r.slug.padEnd(34) + String(r.dia).padStart(4) + String(r.panels).padStart(8)
    + String(r.worst).padStart(7) + String(r.h2).padStart(5) + String(r.words).padStart(8));

console.log('\nchecking', allLinks.size, 'distinct internal links...');
const broken = [];
for (const href of allLinks) {
  const r = await p.request.get(BASE + href);
  if (r.status() !== 200) broken.push(`${href} -> ${r.status()}`);
}
console.log('broken links:', broken.length ? broken : 'none');

fs.writeFileSync('/tmp/audit-rows.json', JSON.stringify({rows, problems, broken}, null, 1));
console.log('\nPROBLEMS:', problems.length ? '\n  ' + problems.join('\n  ') : 'none');
await b.close();
