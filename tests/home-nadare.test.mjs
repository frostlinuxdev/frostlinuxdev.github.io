import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const home = readFileSync(new URL('../src/content/docs/index.mdx', import.meta.url), 'utf8');
// User 2026-11-19: Nadare is the main way for games not on Steam; older manual guides may be retired.
test('home says Nadare is the main way for games not on Steam', () => {
  assert.match(home, /not on Steam[^\n]*Nadare|Nadare[^\n]*not on Steam/);
});
test('home says older manual guides may be retired', () => {
  assert.match(home, /older[^\n]*guides[^\n]*retired/i);
});
