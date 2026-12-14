// Consistency checks between the Style Settings block, the CSS sources and the
// built theme.css. They need no dependencies: run them with `npm test`.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildSettings, buildTheme, compactCss, readBlock, TOKENS } from '../scripts/build.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(root, 'src');
const partials = fs.readdirSync(src).filter((f) => f.endsWith('.css')).sort();
const css = partials.map((f) => fs.readFileSync(path.join(src, f), 'utf8')).join('\n');
const cssWithoutComments = css.replace(/\/\*[\s\S]*?\*\//g, '');

// A small reader for the settings list: each item starts with a "-" line at
// four spaces, its keys sit at eight spaces, and option values at sixteen.
function parseSettings(yaml) {
  const items = [];
  let current = null;
  for (const line of yaml.split('\n')) {
    if (/^ {4}-\s*$/.test(line)) {
      current = { options: [] };
      items.push(current);
      continue;
    }
    if (!current) continue;
    const key = line.match(/^ {8}([\w-]+):\s*(.*)$/);
    if (key && key[1] !== 'options') current[key[1]] = key[2].replace(/^'(.*)'$/, '$1').replace(/^"(.*)"$/, '$1');
    const option = line.match(/^ {16}value:\s*(.*)$/);
    if (option) current.options.push(option[1].replace(/^'(.*)'$/, '$1'));
  }
  return items;
}

const settings = parseSettings(buildSettings());
const byType = (...types) => settings.filter((s) => types.includes(s.type));

test('the settings block parses into settings with ids and types', () => {
  assert.ok(settings.length > 80, `only ${settings.length} settings found`);
  for (const s of settings) {
    assert.ok(s.id, `a setting has no id: ${JSON.stringify(s)}`);
    assert.ok(s.type, `${s.id} has no type`);
  }
});

test('setting ids are unique', () => {
  const seen = new Set();
  for (const { id } of settings) {
    assert.ok(!seen.has(id), `duplicate id ${id}`);
    seen.add(id);
  }
});

test('every variable setting is read somewhere in the CSS', () => {
  for (const s of byType('variable-number-slider', 'variable-number', 'variable-text', 'variable-select', 'variable-color', 'variable-themed-color')) {
    assert.ok(cssWithoutComments.includes(`var(--${s.id}`), `--${s.id} is never used`);
  }
});

test('every class toggle and non-default class option has a rule', () => {
  for (const s of byType('class-toggle')) {
    assert.ok(cssWithoutComments.includes(`.${s.id}`), `.${s.id} has no rule`);
  }
  for (const s of byType('class-select')) {
    assert.ok(s.options.includes(s.default), `${s.id} defaults to a missing option`);
    for (const value of s.options) {
      if (value === s.default) continue;
      assert.match(cssWithoutComments, new RegExp(`\\.${value}(?![\\w-])`), `.${value} has no rule`);
    }
  }
});

test('class-select defaults need no class, so the theme works without Style Settings', () => {
  for (const s of byType('class-select')) {
    assert.doesNotMatch(cssWithoutComments, new RegExp(`\\.${s.default}(?![\\w-])`), `.${s.default} should not be required`);
  }
});

test('every --zg variable that is read is either declared or set by Style Settings', () => {
  const declared = new Set([...cssWithoutComments.matchAll(/(--zg-[\w-]+)\s*:/g)].map((m) => m[1]));
  const fromSettings = new Set(settings.map((s) => `--${s.id}`));
  for (const [, name] of cssWithoutComments.matchAll(/var\((--zg-[\w-]+)/g)) {
    assert.ok(declared.has(name) || fromSettings.has(name), `${name} is read but never declared`);
  }
});

test('every syntax palette defines every token in both appearances', () => {
  const palettes = [...cssWithoutComments.matchAll(/^(body[^{]*)\{([^}]*)\}/gm)]
    .filter(([, , body]) => body.includes('--zg-p-keyword:'));
  assert.ok(palettes.length >= 9, `only ${palettes.length} palette blocks found`);
  for (const [, selector, body] of palettes) {
    for (const [token] of TOKENS) {
      assert.ok(body.includes(`--zg-p-${token}:`), `${selector.trim()} lacks --zg-p-${token}`);
    }
  }
});

test('token pickers default to the Xcode palette', () => {
  const light = readBlock('09-syntax-palettes.css', 'body.theme-light');
  for (const [token] of TOKENS) {
    const s = settings.find((x) => x.id === `zg-code-${token}`);
    assert.ok(s, `no picker for ${token}`);
    assert.equal(s['default-light'].toLowerCase(), light[`zg-p-${token}`]);
  }
});

test('braces balance in every partial', () => {
  for (const f of partials) {
    const text = fs.readFileSync(path.join(src, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/url\("[^"]*"\)/g, '');
    const open = (text.match(/\{/g) || []).length;
    const close = (text.match(/\}/g) || []).length;
    assert.equal(open, close, `${f} has ${open} { and ${close} }`);
  }
});

test('theme.css is up to date with the sources', () => {
  const built = fs.readFileSync(path.join(root, 'theme.css'), 'utf8');
  assert.equal(built, buildTheme(), 'run npm run build');
});

test('manifest and package agree on the version', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(root, 'manifest.json'), 'utf8'));
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  assert.equal(manifest.version, pkg.version);
  assert.equal(manifest.name, 'Z-Glass');
});

test('every blur goes through the glass filter, which a translucent window turns off', () => {
  // Any backdrop-filter in a transparent macOS window leaves stale frames of
  // the scrolling sidebar behind, so the theme must be able to drop them all.
  for (const [, value] of cssWithoutComments.matchAll(/(?<![\w-])backdrop-filter:\s*([^;]+);/g)) {
    assert.match(value, /^var\(--zg-glass-filter(-strong)?\)$/, `backdrop-filter: ${value} bypasses the glass filter`);
  }
  const translucent = cssWithoutComments.match(/body\.is-translucent:is\(\.theme-light, \.theme-dark\) \{([^}]*)\}/);
  assert.ok(translucent, 'no translucent-window block');
  for (const name of ['--zg-glass-filter', '--zg-glass-filter-strong', '--menu-backdrop-filter', '--prompt-backdrop-filter', '--blur-s', '--blur-m', '--blur-l']) {
    assert.match(translucent[1], new RegExp(`${name}: none;`), `${name} stays on in a translucent window`);
  }
});

test('the CSS passes the rules of Obsidian\'s theme review', () => {
  assert.doesNotMatch(cssWithoutComments, /!important/, 'uses !important');
  assert.doesNotMatch(cssWithoutComments, /:has\(/, 'uses :has');
  assert.doesNotMatch(cssWithoutComments, /(^|[\s;{])-webkit-[\w-]+\s*:/m, 'uses a -webkit- prefixed property');
  assert.doesNotMatch(cssWithoutComments, /::-webkit-/, 'uses a -webkit- pseudo-element');
  assert.doesNotMatch(cssWithoutComments, /text-decoration-thickness|text-underline-offset/, 'uses partially supported text-decoration features');
});

test('compacting the CSS keeps every rule', () => {
  const compact = compactCss(css);
  const count = (text, ch) => text.split(ch).length - 1;
  assert.equal(count(compact, '{'), count(cssWithoutComments, '{'));
  assert.equal(count(compact, '}'), count(cssWithoutComments, '}'));
  assert.ok(Buffer.byteLength(buildTheme()) < 90 * 1024, 'theme.css grew past 90 KB');
});
