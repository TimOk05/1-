import { readFile, access } from 'node:fs/promises';
import assert from 'node:assert/strict';
const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
assert.match(html, /lang="en-GB"/);
assert.match(html, /name="robots" content="noindex, nofollow"/);
assert.equal((html.match(/<h1[ >]/g) || []).length, 1);
for (const match of html.matchAll(/(?:src|href)="(assets\/[^"#]+|styles\.css|script\.js)"/g)) {
  await access(new URL(`../${match[1]}`, import.meta.url));
}
const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
assert.equal(new Set(ids).size, ids.length, 'Duplicate IDs');
for (const match of html.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.includes(match[1]), `Missing anchor: ${match[1]}`);
console.log('Syntax, local asset references, anchor targets, unique IDs and demo metadata checked.');
