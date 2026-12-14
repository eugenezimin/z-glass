// Builds theme.css from src/: the Style Settings block from settings.yaml,
// followed by every src/*.css partial in name order.
//
//   node scripts/build.mjs           build once
//   node scripts/build.mjs --watch   rebuild whenever src/ changes
//
// When OBSIDIAN_THEME_DIR points at a vault's .obsidian/themes/Z-Glass folder,
// every build also copies theme.css and manifest.json there.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(root, 'src');

export const TOKENS = [
  ['bg', 'Code background', 'The background of code blocks.'],
  ['plain', 'Plain text', 'Identifiers and text without a token of their own.'],
  ['keyword', 'Keywords', 'Words such as if, let, func, class and return.'],
  ['atom', 'Literals', 'true, false, nil, null and other built-in constants.'],
  ['number', 'Numbers', ''],
  ['string', 'Strings', ''],
  ['regex', 'Regular expressions', ''],
  ['comment', 'Comments', ''],
  ['definition', 'Declarations', 'A name where it is declared, such as a function or variable being defined.'],
  ['function', 'Function calls', ''],
  ['type', 'Types and classes', ''],
  ['builtin', 'Built-ins', 'Built-in functions and types of a language.'],
  ['property', 'Properties', 'Object properties, fields and CSS properties.'],
  ['variable', 'Variables', 'Variable and parameter names.'],
  ['attribute', 'Attributes and decorators', 'Swift attributes, Python decorators and HTML attribute names.'],
  ['tag', 'Markup tags', 'HTML and XML tag names.'],
  ['operator', 'Operators', ''],
  ['punctuation', 'Punctuation', 'Brackets, commas and semicolons.'],
  ['meta', 'Preprocessor and directives', 'Imports, macros, shebangs and preprocessor lines.'],
  ['url', 'Links', 'URLs inside code.'],
  ['important', 'Escapes and important', 'Escape sequences and !important.'],
  ['inserted', 'Inserted lines', 'Added lines in a diff.'],
  ['deleted', 'Deleted lines', 'Removed lines in a diff.'],
];

const WEIGHTS = [
  ['Regular', '400'], ['Medium', '500'], ['Semibold', '600'],
  ['Bold', '700'], ['Heavy', '800'], ['Black', '900'],
];

// Reads the custom properties declared in the first rule whose selector is
// exactly `selector` inside a CSS file.
export function readBlock(file, selector) {
  const css = fs.readFileSync(path.join(src, file), 'utf8');
  const start = css.indexOf(`${selector} {`);
  if (start < 0) throw new Error(`${selector} not found in ${file}`);
  const body = css.slice(start, css.indexOf('}', start));
  const vars = {};
  for (const m of body.matchAll(/--([\w-]+):\s*([^;]+);/g)) vars[m[1]] = m[2].trim();
  return vars;
}

const hex = (value) => {
  if (!/^#[0-9a-f]{6}$/i.test(value)) throw new Error(`Expected a hex color, got ${value}`);
  return `'${value.toUpperCase()}'`;
};

function headingSettings() {
  const base = readBlock('01-palette.css', 'body');
  const light = readBlock('01-palette.css', 'body.theme-light');
  const dark = readBlock('01-palette.css', 'body.theme-dark');
  let out = '';
  for (let n = 1; n <= 6; n++) {
    out += `
    -
        id: zg-h${n}-size
        title: Heading ${n} size
        type: variable-number-slider
        default: ${parseFloat(base[`zg-h${n}-size`])}
        min: 0.7
        max: 3
        step: 0.02
        format: em
    -
        id: zg-h${n}-weight
        title: Heading ${n} weight
        type: variable-select
        default: '${base[`zg-h${n}-weight`]}'
        options:${WEIGHTS.map(([label, value]) => `
            -
                label: ${label}
                value: '${value}'`).join('')}
    -
        id: zg-h${n}-color
        title: Heading ${n} color
        type: variable-themed-color
        format: hex
        opacity: false
        default-light: ${hex(light['zg-text'])}
        default-dark: ${hex(dark['zg-text'])}`;
  }
  return out;
}

function tokenSettings() {
  const light = readBlock('09-syntax-palettes.css', 'body.theme-light');
  const dark = readBlock('09-syntax-palettes.css', 'body.theme-dark');
  return TOKENS.map(([token, title, description]) => `
    -
        id: zg-code-${token}
        title: ${title}${description ? `
        description: "${description}"` : ''}
        type: variable-themed-color
        format: hex
        opacity: false
        default-light: ${hex(light[`zg-p-${token}`])}
        default-dark: ${hex(dark[`zg-p-${token}`])}`).join('');
}

export function buildSettings() {
  return fs.readFileSync(path.join(src, 'settings.yaml'), 'utf8')
    .replace('#HEADINGS#', headingSettings().slice(1))
    .replace('#TOKENS#', tokenSettings().slice(1))
    .trimEnd();
}

// The published theme drops what only helps people reading the sources:
// comments, indentation and blank lines in the CSS, and half of the YAML
// indentation, which stays consistent because every level is four spaces.
export function compactCss(css) {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .join('\n');
}

export function compactSettings(yaml) {
  return yaml
    .split('\n')
    .filter((line) => line.trim() && !/^\s*#/.test(line))
    .map((line) => line.replace(/^( +)/, (spaces) => ' '.repeat(spaces.length / 2)))
    .join('\n');
}

export function buildTheme() {
  const manifest = JSON.parse(fs.readFileSync(path.join(root, 'manifest.json'), 'utf8'));
  const partials = fs.readdirSync(src).filter((f) => f.endsWith('.css')).sort();
  const header = `/*
 * ${manifest.name} ${manifest.version}, a macOS 27 theme for Obsidian.
 * Built from src/ by scripts/build.mjs, which strips comments and indentation.
 * Read and edit the annotated sources in src/, not this file.
 * MIT License, (c) 2026 ${manifest.author}.
 */
/* @settings
${compactSettings(buildSettings())}
*/
`;
  const css = partials.map((f) => fs.readFileSync(path.join(src, f), 'utf8')).join('\n');
  return header + compactCss(css) + '\n';
}

function build() {
  const css = buildTheme();
  fs.writeFileSync(path.join(root, 'theme.css'), css);
  const target = process.env.OBSIDIAN_THEME_DIR;
  if (target) {
    fs.mkdirSync(target, { recursive: true });
    fs.copyFileSync(path.join(root, 'theme.css'), path.join(target, 'theme.css'));
    fs.copyFileSync(path.join(root, 'manifest.json'), path.join(target, 'manifest.json'));
  }
  console.log(`theme.css: ${(css.length / 1024).toFixed(1)} KB${target ? `, copied to ${target}` : ''}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  build();
  if (process.argv.includes('--watch')) {
    let timer;
    fs.watch(src, () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        try { build(); } catch (error) { console.error(error.message); }
      }, 100);
    });
    console.log('Watching src/ for changes');
  }
}
