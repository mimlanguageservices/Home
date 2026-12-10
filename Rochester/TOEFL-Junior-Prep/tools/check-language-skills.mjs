// Checks data/language-skills.js against the Language tests: every text has one tag per blank,
// every code is known, and every lesson title exists in data/lessons.js.
// Usage: node check-language-skills.mjs
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const data = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'data');
const run = (box, f) => vm.runInNewContext(fs.readFileSync(path.join(data, f), 'utf8'), box);

const lessons = { window: {} };
run(lessons, 'lessons.js');
const titles = new Set(Object.values(lessons.window.LESSONS).map(l => l.title));

const box = { window: { LANGUAGE_TEXTS: [] } };
run(box, 'language-texts.js');
fs.readdirSync(data).filter(f => /^bt\d+-language\.js$/.test(f)).sort().forEach(f => run(box, f));
const src = fs.readFileSync(path.join(data, 'language-skills.js'), 'utf8');
run(box, 'language-skills.js');

const tags = Object.fromEntries([...src.matchAll(/^\s*(\w+): "([A-Z ]+)",?$/gm)].map(m => [m[1], m[2].split(' ')]));
const problems = [];
let tagged = 0;
for (const t of box.window.LANGUAGE_TEXTS) {
  const codes = tags[t.id];
  if (!codes) { problems.push(`${t.id}: no tags`); continue; }
  if (codes.length !== t.blanks.length) problems.push(`${t.id}: ${codes.length} tags for ${t.blanks.length} blanks`);
  t.blanks.forEach((b, i) => {
    if (!b.skill) problems.push(`${t.id} #${i + 1}: unknown code "${codes[i]}"`);
    else if (!titles.has(b.skill)) problems.push(`${t.id} #${i + 1}: no lesson called "${b.skill}"`);
    else tagged++;
  });
}
for (const id of Object.keys(tags)) if (!box.window.LANGUAGE_TEXTS.some(t => t.id === id)) problems.push(`${id}: tagged but no such text`);
console.log(problems.length ? problems.join('\n') : `OK: ${tagged} blanks in ${box.window.LANGUAGE_TEXTS.length} texts tagged`);
process.exitCode = problems.length ? 1 : 0;
