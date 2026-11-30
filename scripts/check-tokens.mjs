#!/usr/bin/env node
/* ==========================================================================
   Token lint · fails when anything bypasses styles/tokens.css.
     npm run lint
   Checks every CSS file, every JS module, index.html and docs/*.html for:
     - colours: hex values, rgb()/hsl()/color-mix() and other colour functions,
       named colours (white, black, transparent...)
     - font-family values other than var(--font-heading) / var(--font-body)
     - spacing and radius (padding, margin, gap, inset, top/right/bottom/left,
       border-radius, scroll-padding) with a raw length instead of a token
     - raw font-size, line-height, font-weight, any letter-spacing
     - px numbers anywhere else in component CSS or JS
   tokens.css itself is checked against the approved palette and scales.
   fonts.css may name the families inside @font-face. archive/ is frozen and
   skipped. Add "lint-allow" in a comment on a line to exempt that line.
   ========================================================================== */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const rel = p => path.relative(ROOT, p);

const PALETTE = {
  '--surface-base':'#fefefe', '--surface-muted':'#f4f4f4', '--blue-soft':'#e8f0fe', '--blue':'#aecbfa',
  '--accent-pink':'#ffc9c9', '--highlight-cream':'#ffffbe', '--highlight-yellow':'#f9f93d',
  '--text-primary':'#5a5a5a', '--text-secondary':'#747474'
};
const SPACE = {'--space-1':'8px', '--space-2':'16px', '--space-3':'24px', '--space-4':'32px'};
const RADIUS = {'--radius-sm':'8px', '--radius-md':'16px', '--radius-pill':'999px'};

const NAMED = ('aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown burlywood cadetblue ' +
  'chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan darkgoldenrod darkgray darkgreen darkgrey darkkhaki ' +
  'darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen darkslateblue darkslategray darkslategrey darkturquoise ' +
  'darkviolet deeppink deepskyblue dimgray dimgrey dodgerblue firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold goldenrod ' +
  'gray green greenyellow grey honeydew hotpink indianred indigo ivory khaki lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral ' +
  'lightcyan lightgoldenrodyellow lightgray lightgreen lightgrey lightpink lightsalmon lightseagreen lightskyblue lightslategray lightslategrey ' +
  'lightsteelblue lightyellow lime limegreen linen magenta maroon mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen ' +
  'mediumslateblue mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive ' +
  'olivedrab orange orangered orchid palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum powderblue purple ' +
  'rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna silver skyblue slateblue slategray slategrey snow ' +
  'springgreen steelblue tan teal thistle tomato turquoise violet wheat white whitesmoke yellow yellowgreen transparent').split(' ');
const COLOR_PROPS = /^(color|background(-color)?|border(-(top|right|bottom|left))?(-color)?|outline(-color)?|fill|stroke|box-shadow|text-decoration(-color)?|caret-color|accent-color|column-rule(-color)?)$/;
const SPACING_PROPS = /^(margin|padding|scroll-padding|scroll-margin)(-(top|right|bottom|left|block|inline)(-(start|end))?)?$|^(gap|row-gap|column-gap|inset(-(block|inline)(-(start|end))?)?|top|right|bottom|left|border(-(top|bottom)-(left|right)|-(start|end)-(start|end))?-radius)$/;

const HEX = /#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b/g;
const COLOR_FN = /\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color-mix|color)\(/g;
const LENGTH = /(?<![\w-])-?(\d*\.?\d+)(px|rem|em|%|vh|vw|vmin|vmax|ch|ex|pt)\b/g;

const problems = [];
function report(file, text, index, msg){
  const line = text.slice(0, index).split('\n').length;
  const src = text.split('\n')[line - 1] || '';
  if (/lint-allow/.test(src)) return;
  problems.push(rel(file) + ':' + line + '  ' + msg);
}

/* Blank out comments but keep newlines, so offsets and line numbers still match */
function stripComments(text, js){
  const blank = m => m.replace(/[^\n]/g, ' ');
  let t = text.replace(/\/\*[\s\S]*?\*\//g, blank);
  if (js) t = t.replace(/(^|[^:'"\\])\/\/[^\n]*/g, (m, p) => p + blank(m.slice(p.length)));
  else t = t.replace(/<!--[\s\S]*?-->/g, blank);
  return t;
}

function checkDeclarations(file, text, offset, opts){
  const re = /([a-z-]+)\s*:\s*([^;{}]+)/g;
  let m;
  while ((m = re.exec(text))){
    const prop = m[1], value = m[2].trim(), at = offset + m.index;
    if (opts.fontFace && /^(src|unicode-range)$/.test(prop)) continue;
    if (prop.startsWith('--')) continue;
    if (/^\s*@media|@supports/.test(text.slice(text.lastIndexOf('\n', m.index) + 1, m.index + m[0].length))) continue;
    if (COLOR_PROPS.test(prop)){
      for (const word of value.toLowerCase().replace(/var\([^)]*\)/g, ' ').split(/[^a-z]+/)){
        if (NAMED.includes(word)) report(file, opts.full, at, 'named colour "' + word + '" in ' + prop + ': use a palette token');
      }
    }
    if (prop === 'font-family' && !opts.fontFace && !/^var\(--font-(heading|body)\)$|^inherit$/.test(value)){
      report(file, opts.full, at, 'font-family "' + value + '": use var(--font-heading) or var(--font-body)');
    }
    if (prop === 'font' && value !== 'inherit') report(file, opts.full, at, 'font shorthand "' + value + '": set family/size via tokens');
    if (prop === 'font-size' && !/^var\(--text-[a-z-]+\)$|^inherit$/.test(value)) report(file, opts.full, at, 'font-size "' + value + '": use a --text-* token');
    if (prop === 'line-height' && !/^var\(--leading-[a-z-]+\)$|^inherit$/.test(value)) report(file, opts.full, at, 'line-height "' + value + '": use a --leading-* token');
    if (prop === 'font-weight' && !opts.fontFace && !/^var\(--weight-(regular|semibold|bold)\)$|^inherit$/.test(value)) report(file, opts.full, at, 'font-weight "' + value + '": use a --weight-* token');
    if (prop === 'letter-spacing') report(file, opts.full, at, 'letter-spacing is not allowed');
    if (SPACING_PROPS.test(prop)){
      LENGTH.lastIndex = 0;
      let l;
      while ((l = LENGTH.exec(value))){
        if (parseFloat(l[1]) !== 0) report(file, opts.full, at, prop + ' "' + value + '": raw ' + l[0] + ', use --space-* / --radius-* tokens');
      }
    } else if (!opts.fontFace){
      const px = value.match(/(?<![\w-])\d*\.?\d+px\b/g);
      if (px && !px.every(v => parseFloat(v) === 0)) report(file, opts.full, at, prop + ' "' + value + '": raw px value, add a token');
    }
  }
}

function checkColours(file, full, text){
  let m;
  HEX.lastIndex = 0;
  while ((m = HEX.exec(text))) report(file, full, m.index, 'hardcoded colour ' + m[0]);
  COLOR_FN.lastIndex = 0;
  while ((m = COLOR_FN.exec(text))) report(file, full, m.index, 'colour function ' + m[0] + '...): use a palette token');
}

function checkCss(file, full){
  const text = stripComments(full, false);
  const fontFace = path.basename(file) === 'fonts.css';
  checkColours(file, full, text);
  checkDeclarations(file, text, 0, {full, fontFace});
}

function checkHtml(file, full){
  const text = stripComments(full, false);
  checkColours(file, full, text.replace(/<script[\s\S]*?<\/script>/g, m => m.replace(/[^\n]/g, ' ')).replace(/href="[^"]*"/g, m => m.replace(/[^\n]/g, ' ')));
  let m;
  const styleBlock = /<style>([\s\S]*?)<\/style>/g;
  while ((m = styleBlock.exec(text))) checkDeclarations(file, m[1], m.index + 7, {full});
  const styleAttr = /style="([^"]*)"/g;
  while ((m = styleAttr.exec(text))) checkDeclarations(file, m[1], m.index + 7, {full});
  const script = /<script[^>]*>([\s\S]*?)<\/script>/g;
  while ((m = script.exec(text))) checkJsText(file, full, m[1], m.index + m[0].indexOf(m[1]));
  if (/fonts\.googleapis|fonts\.gstatic/.test(text)) report(file, full, text.search(/fonts\.(googleapis|gstatic)/), 'external font CDN: fonts must be bundled');
}

function checkJsText(file, full, text, offset){
  let m;
  HEX.lastIndex = 0;
  while ((m = HEX.exec(text))) report(file, full, offset + m.index, 'hardcoded colour ' + m[0]);
  COLOR_FN.lastIndex = 0;
  while ((m = COLOR_FN.exec(text))) report(file, full, offset + m.index, 'colour function ' + m[0] + '...)');
  const named = new RegExp('(?:fill|stroke|color|background)\\s*[=:]\\s*[\\\'"]?(' + NAMED.join('|') + ')\\b', 'gi');
  while ((m = named.exec(text))) report(file, full, offset + m.index, 'named colour "' + m[1] + '"');
  const fam = /font-family|fontFamily|['"](?:Manrope|DM Sans|Bricolage|Instrument|Inter|Roboto|Helvetica|Arial)['"]/g;
  while ((m = fam.exec(text))) report(file, full, offset + m.index, 'font name in script: style through tokens');
  const px = /(?<![\w-])\d*\.?\d+px\b/g;
  while ((m = px.exec(text))) if (parseFloat(m[0])) report(file, full, offset + m.index, 'raw px value ' + m[0] + ' in script: use a token');
  const inline = /style\s*=\s*\\?["']([^"'\\]*)/g;
  while ((m = inline.exec(text))) checkDeclarations(file, m[1], offset + m.index, {full});
}

function checkTokens(file, full){
  const defs = {};
  const re = /(--[a-z0-9-]+)\s*:\s*([^;]+);/g;
  let m;
  while ((m = re.exec(full))) defs[m[1]] = {value:m[2].trim(), index:m.index};
  for (const [name, hex] of Object.entries(PALETTE)){
    if (!defs[name]) problems.push(rel(file) + '  missing palette token ' + name);
    else if (defs[name].value.toLowerCase() !== hex) report(file, full, defs[name].index, name + ' is ' + defs[name].value + ', spec says ' + hex);
  }
  const hexes = full.match(HEX) || [];
  for (const h of hexes) if (!Object.values(PALETTE).includes(h.toLowerCase())) problems.push(rel(file) + '  colour ' + h + ' is not in the approved palette');
  if (COLOR_FN.test(full)) problems.push(rel(file) + '  colour function found in tokens');
  for (const [name, v] of Object.entries({...SPACE, ...RADIUS})){
    if (!defs[name] || defs[name].value !== v) problems.push(rel(file) + '  ' + name + ' must be ' + v);
  }
  for (const name of Object.keys(defs)){
    if (/^--space-/.test(name) && !(name in SPACE)) report(file, full, defs[name].index, 'extra spacing token ' + name + ' (only 8/16/24/32)');
    if (/^--radius-/.test(name) && !(name in RADIUS)) report(file, full, defs[name].index, 'extra radius token ' + name + ' (only 8/16/pill)');
  }
  const fonts = Object.keys(defs).filter(n => /^--font-/.test(n));
  if (fonts.sort().join() !== '--font-body,--font-heading') problems.push(rel(file) + '  font tokens must be exactly --font-heading and --font-body');
}

function walk(dir, out){
  for (const e of fs.readdirSync(dir, {withFileTypes:true})){
    if (['node_modules', 'archive', '.git', 'personal-notes', 'assets'].includes(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out); else out.push(p);
  }
  return out;
}

const files = walk(ROOT, []);
for (const file of files){
  const full = fs.readFileSync(file, 'utf8');
  const r = rel(file);
  if (r === 'styles/tokens.css') checkTokens(file, full);
  else if (r.endsWith('.css')) checkCss(file, full);
  else if (r.endsWith('.html')) checkHtml(file, full);
  else if (r.startsWith('src/') && r.endsWith('.js')) checkJsText(file, full, stripComments(full, true), 0);
}

if (problems.length){
  console.error('Token lint: ' + problems.length + ' problem(s)\n' + problems.map(p => '  ' + p).join('\n'));
  process.exit(1);
}
console.log('Token lint: OK (' + files.filter(f => /\.(css|js|html)$/.test(f) && !/scripts|tests/.test(rel(f))).length + ' files, tokens only)');
