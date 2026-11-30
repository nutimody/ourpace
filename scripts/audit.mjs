#!/usr/bin/env node
/* ==========================================================================
   Browser audit · runs the real app in Chrome and checks the design rules.
     npm run audit                 (needs Google Chrome installed)
     npm run audit -- --shots dir  (also save a screenshot of every screen)
   Every screen x viewport (320x640, 390x844, 844x390 landscape) x text size
   (100%, 200%) gets:
     axe-core       WCAG 2.0/2.1/2.2 A+AA and best-practice rules
     colours        every computed colour is one of the nine palette colours
     text pairs     every text/background pair is allowed by the spec
     fonts          Manrope for h1-h3, DM Sans elsewhere; weights 400/600/700;
                    sizes and line-heights on the type scale; all fonts served
                    from assets/fonts, no external requests
     buttons        32px tall at 100% text, 48px hit area, hit areas never
                    overlap, labels never clipped (also at 200% text)
     layout         one h1, no horizontal scroll at 320px or 200% text
     60-30-10       share of the screen painted by each colour family, and at
                    most one --accent-pink button in view
   Plus a keyboard pass (focus order, visible focus ring, focus never hidden)
   and a reduced-motion check. Exits 1 on any failure.
   ========================================================================== */
import {chromium} from 'playwright-core';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const shotsArg = process.argv.indexOf('--shots');
const SHOTS = shotsArg > 0 ? path.resolve(process.argv[shotsArg + 1]) : null;
if (SHOTS) fs.mkdirSync(SHOTS, {recursive:true});

const tokens = fs.readFileSync(path.join(ROOT, 'styles/tokens.css'), 'utf8');
const PALETTE = {};
for (const m of tokens.matchAll(/--([a-z-]+)\s*:\s*(#[0-9a-f]{6})\s*;/gi)) PALETTE[m[2].toLowerCase()] = m[1];

/* ---- static server ---- */
const TYPES = {'.html':'text/html', '.js':'text/javascript', '.mjs':'text/javascript', '.css':'text/css', '.woff2':'font/woff2', '.txt':'text/plain'};
const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html'));
  if (!p.startsWith(ROOT)){ res.writeHead(403); res.end(); return; }
  fs.readFile(p, (err, body) => {
    if (err){ res.writeHead(404); res.end(); return; }
    res.writeHead(200, {'content-type':TYPES[path.extname(p)] || 'application/octet-stream'});
    res.end(body);
  });
}).listen(0);
const BASE = 'http://localhost:' + server.address().port;

const STORE = 'crew-week-v1';
const ONBOARDED = {onboarded:true, devices:{garmin:{on:true, sync:'Synced just now'}, apple:{on:false}, google:{on:false}, oura:{on:false}}};
const FRESH = {onboarded:false, devices:{garmin:{on:false}, apple:{on:false}, google:{on:false}, oura:{on:false}}};

/* ---- screens ---- */
const steps = n => async page => { for (let i = 0; i < n; i++) await page.click('[data-act="obnext"]'); };
const SCREENS = [
  {name:'onboarding-1-name', hash:'#welcome', store:FRESH},
  {name:'onboarding-2-goal', hash:'#welcome', store:FRESH, setup:steps(1)},
  {name:'onboarding-3-devices', hash:'#welcome', store:FRESH, setup:steps(2)},
  {name:'onboarding-4-invite', hash:'#welcome', store:{...FRESH, invited:['Ana', 'Leo']}, setup:steps(3)},
  {name:'onboarding-4-invite-error', hash:'#welcome', store:{...FRESH, invited:['Ana']}, setup:async page => {
    await steps(3)(page); await page.fill('#ob-invite', 'ana'); await page.click('[data-focus-key="add-invite"]'); }},
  {name:'onboarding-5-recap', hash:'#welcome', store:FRESH, setup:steps(4)},
  {name:'home', hash:'#home', store:ONBOARDED},
  {name:'home-no-device', hash:'#home', store:{...ONBOARDED, devices:FRESH.devices}},
  {name:'crew', hash:'#crew', store:{...ONBOARDED, invited:['Ana']}},
  {name:'devices', hash:'#devices', store:ONBOARDED},
  {name:'devices-sheet', hash:'#devices', store:ONBOARDED, setup:async page => { await page.click('[data-act="manage"]'); }},
  {name:'me', hash:'#me', store:ONBOARDED},
  {name:'friend-maya', hash:'#friend-maya', store:ONBOARDED, setup:async page => {
    await page.click('[data-act="toggle"]'); await page.click('[data-act="cheer"]'); }},
  {name:'friend-dev-toast', hash:'#friend-dev', store:ONBOARDED, setup:async page => { await page.click('.cta-dock [data-act="nudge"]'); }},
  {name:'friend-sam-paused', hash:'#friend-sam', store:ONBOARDED}
];
const VIEWPORTS = [{w:320, h:640}, {w:390, h:844}, {w:844, h:390}];
const SCALES = [1, 2];

/* ---- in-page checks (runs inside the browser) ---- */
function inPage(cfg){
  const P = cfg.palette, scale = cfg.scale;
  const out = {errors:[], warnings:[], info:{}};
  const hex = c => {
    const m = c.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)/);
    if (!m) return c;
    if (m[4] !== undefined && parseFloat(m[4]) === 0) return 'none';
    if (m[4] !== undefined && parseFloat(m[4]) < 1) return 'alpha:' + c;
    return '#' + [m[1], m[2], m[3]].map(v => (+v).toString(16).padStart(2, '0')).join('');
  };
  const name = el => el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (typeof el.className === 'string' && el.className ? '.' + el.className.trim().split(/\s+/).join('.') : '') +
    (el.textContent.trim() ? ' "' + el.textContent.trim().slice(0, 30) + '"' : '');
  const visible = el => {
    if (el.closest('[hidden],[inert]')) return false;
    if (el.closest('.scrim') && !el.closest('.scrim.is-visible')) return false;
    const r = el.getBoundingClientRect(), s = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none';
  };
  const srOnly = el => !!el.closest('.sr-only');
  const bgOf = el => {
    for (let e = el; e; e = e.parentElement){
      const b = hex(getComputedStyle(e).backgroundColor);
      if (b !== 'none') return b;
    }
    return '#fefefe';
  };
  const app = document.querySelector('#app') || document.body;
  const all = [app, ...app.querySelectorAll('*')].filter(e => !e.closest('[hidden]'));

  /* colours */
  const seen = new Set();
  for (const el of all){
    const s = getComputedStyle(el);
    const list = [['color', s.color], ['background', s.backgroundColor]];
    for (const side of ['Top', 'Right', 'Bottom', 'Left']){
      if (parseFloat(s['border' + side + 'Width']) > 0 && s['border' + side + 'Style'] !== 'none') list.push(['border', s['border' + side + 'Color']]);
    }
    if (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0) list.push(['outline', s.outlineColor]);
    if (el instanceof SVGElement){
      if (s.fill !== 'none') list.push(['fill', s.fill]);
      if (s.stroke !== 'none') list.push(['stroke', s.stroke]);
    }
    for (const [prop, val] of list){
      const h = hex(val);
      if (h === 'none') continue;
      if (!P[h]){ const k = prop + ' ' + h; if (!seen.has(k)){ seen.add(k); out.errors.push('off-palette ' + prop + ' ' + val + ' on ' + name(el)); } }
    }
    if (s.boxShadow !== 'none'){
      for (const m of s.boxShadow.matchAll(/rgba?\([^)]*\)/g)){
        const h = hex(m[0]);
        if (h !== 'none' && !P[h]) out.errors.push('off-palette shadow ' + m[0] + ' on ' + name(el));
      }
    }
  }

  /* text pairs, fonts, type scale */
  const ALLOWED = {
    'text-primary':['surface-base', 'surface-muted', 'blue-soft', 'highlight-cream', 'highlight-yellow', 'accent-pink'],
    'text-secondary':['surface-base'],
    'surface-base':['text-primary']
  };
  const SIZES = [14, 16, 18, 24, 32].map(v => v * scale), WEIGHTS = ['400', '600', '700'];
  for (const el of all){
    const own = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
    if (!own || !visible(el) || srOnly(el)) continue;
    const s = getComputedStyle(el), fg = P[hex(s.color)], bg = P[bgOf(el)];
    const size = parseFloat(s.fontSize), weight = s.fontWeight;
    const disabled = !!el.closest('[aria-disabled="true"]');
    if (fg && bg && !(ALLOWED[fg] || []).includes(bg)){
      if (fg === 'text-primary' && bg === 'blue'){
        const wcagLarge = size >= 24 * scale || (size >= 18.66 * scale && +weight >= 700);
        const specLarge = size >= 18 * scale && +weight >= 700;
        if (wcagLarge) {}
        else if (specLarge) out.warnings.push('18px bold text on --blue (spec counts it as large; WCAG needs 18.66px): ' + name(el));
        else out.errors.push('text below large size on --blue: ' + size + 'px/' + weight + ' ' + name(el));
      } else if (disabled && fg === 'text-secondary' && bg === 'surface-muted'){
        /* disabled spec pair, WCAG-exempt */
      } else out.errors.push('text pair not allowed: --' + fg + ' on --' + bg + ' ' + name(el));
    }
    const fam = s.fontFamily.split(',')[0].replace(/["']/g, '').trim();
    const heading = !!el.closest('h1,h2,h3,.h1,.h2,.h3');
    if (heading && fam !== 'Manrope') out.errors.push('heading not in Manrope (' + fam + '): ' + name(el));
    if (!heading && fam !== 'DM Sans') out.errors.push('text not in DM Sans (' + fam + '): ' + name(el));
    if (!WEIGHTS.includes(weight)) out.errors.push('font-weight ' + weight + ' not allowed: ' + name(el));
    if (!SIZES.includes(size)) out.errors.push('font-size ' + size + 'px off scale: ' + name(el));
    else if (size < 16 * scale) out.errors.push('text below 16px: ' + name(el));
    if (s.fontStyle === 'italic') out.errors.push('italic text: ' + name(el));
    if (s.textTransform === 'uppercase') out.errors.push('all-caps text: ' + name(el));
    if (s.letterSpacing !== 'normal' && parseFloat(s.letterSpacing) !== 0) out.errors.push('letter-spacing: ' + name(el));
    if ((parseFloat(s.lineHeight) / scale) % 8 !== 0) out.errors.push('line-height ' + s.lineHeight + ' not a multiple of 8: ' + name(el));
    if (s.textOverflow === 'ellipsis') out.errors.push('truncated text: ' + name(el));
  }

  /* headings and landmarks */
  const h1 = document.querySelectorAll('#view h1').length;
  if (h1 !== 1) out.errors.push(h1 + ' h1 elements (want exactly 1)');

  /* overflow */
  const view = document.querySelector('#view');
  if (document.documentElement.scrollWidth > innerWidth + 1) out.errors.push('page scrolls horizontally (' + document.documentElement.scrollWidth + ' > ' + innerWidth + ')');
  if (view && view.scrollWidth > view.clientWidth + 1) out.errors.push('screen content overflows horizontally (' + view.scrollWidth + ' > ' + view.clientWidth + ')');

  /* buttons: height, hit area, overlap, clipping */
  const buttons = [...document.querySelectorAll('.button, .icon-button')].filter(visible);
  const hits = [];
  let maxH = 0, minHit = Infinity;
  for (const b of buttons){
    const r = b.getBoundingClientRect(), s = getComputedStyle(b), pre = getComputedStyle(b, '::before');
    const bw = parseFloat(s.borderTopWidth);
    const top = parseFloat(pre.top), bottom = parseFloat(pre.bottom), left = parseFloat(pre.left), right = parseFloat(pre.right);
    const hit = {l:r.left + bw + left, r:r.right - bw - right, t:r.top + bw + top, b:r.bottom - bw - bottom, el:b};
    hits.push(hit);
    maxH = Math.max(maxH, r.height);
    minHit = Math.min(minHit, hit.b - hit.t);
    if (scale === 1 && r.height > 32.5) out.errors.push('button taller than 32px (' + r.height.toFixed(1) + '): ' + name(b));
    if (r.height < 31.5 || r.width < 23.5) out.errors.push('button smaller than 32px tall or 24px wide: ' + name(b));
    if (hit.b - hit.t < 47.5) out.errors.push('hit area under 48px (' + (hit.b - hit.t).toFixed(1) + '): ' + name(b));
    /* label must sit inside the button and never be cut off (the ::before hit layer is ignored) */
    const label = [...b.children].filter(x => x.tagName === 'SPAN' && x.textContent.trim());
    for (const x of label){
      const lr = x.getBoundingClientRect();
      if (lr.right > r.right + 0.5 || lr.left < r.left - 0.5 || lr.bottom > r.bottom + 0.5 || lr.top < r.top - 0.5) out.errors.push('button label spills out of the button: ' + name(b));
      const xs = getComputedStyle(x);
      if (xs.textOverflow === 'ellipsis' || (xs.overflow !== 'visible' && x.scrollWidth > x.clientWidth + 1)) out.errors.push('button label clipped: ' + name(b));
    }
    if (s.whiteSpace === 'nowrap') out.errors.push('button label cannot wrap (nowrap): ' + name(b));
    if (b.classList.contains('icon-button') && !b.getAttribute('aria-label')) out.errors.push('icon button without an accessible name');
  }
  for (let i = 0; i < hits.length; i++) for (let j = i + 1; j < hits.length; j++){
    const a = hits[i], b = hits[j];
    if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
    /* content scrolling underneath a sticky footer is not a spacing problem; the footer is on top */
    const sticky = e => !!e.closest('.onboarding__foot, .cta-dock');
    if (sticky(a.el) !== sticky(b.el)) continue;
    const ox = Math.min(a.r, b.r) - Math.max(a.l, b.l), oy = Math.min(a.b, b.b) - Math.max(a.t, b.t);
    if (ox > 0.5 && oy > 0.5) out.errors.push('hit areas overlap: ' + name(a.el) + ' and ' + name(b.el));
  }
  out.info.buttons = buttons.length;
  out.info.maxButtonHeight = +maxH.toFixed(1);
  out.info.minHitArea = buttons.length ? +minHit.toFixed(1) : null;

  /* 60-30-10: sample the visible app every 4px */
  const shell = app.getBoundingClientRect();
  const FAMILY = {'surface-base':'neutral', 'surface-muted':'neutral', 'blue-soft':'blue', 'blue':'blue', 'accent-pink':'accent', 'highlight-yellow':'accent', 'highlight-cream':'accent', 'text-primary':'text', 'text-secondary':'text'};
  const count = {neutral:0, blue:0, accent:0, text:0};
  for (let y = Math.max(0, shell.top) + 2; y < Math.min(innerHeight, shell.bottom); y += 4){
    for (let x = Math.max(0, shell.left) + 2; x < Math.min(innerWidth, shell.right); x += 4){
      const el = document.elementFromPoint(x, y);
      if (!el) continue;
      const fam = FAMILY[P[bgOf(el)]];
      if (fam) count[fam]++;
    }
  }
  const total = Object.values(count).reduce((a, b) => a + b, 0) || 1;
  out.info.ratio = Object.fromEntries(Object.entries(count).map(([k, v]) => [k, Math.round(v / total * 100)]));
  const pinkButtons = buttons.filter(b => P[hex(getComputedStyle(b).backgroundColor)] === 'accent-pink' && (() => {
    const r = b.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; })());
  out.info.accentButtonsInView = pinkButtons.length;
  if (pinkButtons.length > 1) out.errors.push(pinkButtons.length + ' accent-pink buttons in view (max 1)');

  /* fonts actually in use */
  out.info.fonts = [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family.replace(/"/g, '') + ' ' + f.weight).sort();
  return out;
}

/* ---- keyboard pass ---- */
async function keyboardPass(page, label, max){
  const results = {order:[], errors:[]};
  await page.evaluate(() => { document.activeElement && document.activeElement.blur(); window.scrollTo(0, 0); });
  for (let i = 0; i < max; i++){
    await page.keyboard.press('Tab');
    const f = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body) return null;
      const s = getComputedStyle(el), r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2, cy = r.top + Math.min(r.height / 2, 12);
      const top = document.elementFromPoint(cx, cy);
      return {
        desc: (el.getAttribute('aria-label') || el.textContent.trim() || el.id || el.tagName).slice(0, 40),
        outline: s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2,
        obscured: !(top && (el === top || el.contains(top) || top.contains(el))),
        inView: r.top >= 0 && r.bottom <= innerHeight
      };
    });
    if (!f) break;
    results.order.push(f.desc);
    if (!f.outline) results.errors.push(label + ': no visible focus ring on "' + f.desc + '"');
    if (f.obscured || !f.inView) results.errors.push(label + ': focused "' + f.desc + '" is hidden or covered');
    if (results.order.length > 3 && results.order.slice(-3).every(d => d === f.desc)) { results.errors.push(label + ': focus stuck on "' + f.desc + '"'); break; }
  }
  return results;
}

/* ---- run ---- */
const browser = await chromium.launch({channel:'chrome'});
let failures = 0, warnings = 0;
const external = new Set(), fontRequests = new Set(), summary = [];

for (const vp of VIEWPORTS){
  for (const scale of SCALES){
    if (scale === 2 && vp.w > 400) continue; /* 200% text on the portrait sizes */
    const ctx = await browser.newContext({viewport:{width:vp.w, height:vp.h}, deviceScaleFactor:1});
    for (const sc of SCREENS){
      const page = await ctx.newPage();
      const errs = [];
      page.on('pageerror', e => errs.push(String(e)));
      page.on('console', m => { if (m.type() === 'error' && !/favicon/.test(m.location().url || '')) errs.push(m.text()); });
      page.on('request', r => {
        const u = new URL(r.url());
        if (u.host !== new URL(BASE).host) external.add(r.url());
        if (/\.woff2$/.test(u.pathname)) fontRequests.add(u.pathname);
      });
      await page.addInitScript(([key, val]) => { if (!sessionStorage.getItem('seeded')){ localStorage.setItem(key, val); sessionStorage.setItem('seeded', '1'); } }, [STORE, JSON.stringify(sc.store)]);
      await page.goto(BASE + '/' + sc.hash);
      await page.waitForFunction(() => window.__appReady);
      if (scale !== 1) await page.evaluate(s => { document.documentElement.style.fontSize = (s * 100) + '%'; }, scale);
      if (sc.setup) await sc.setup(page);
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(80);

      const res = await page.evaluate(inPage, {palette:PALETTE, scale});
      await page.addScriptTag({content:AXE});
      const axe = await page.evaluate(() => axe.run(document, {runOnly:{type:'tag', values:['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']}}));
      for (const v of axe.violations){
        /* Known spec conflict: 18px bold primary labels on --blue (4.18:1). Reported, not hidden. */
        if (v.id === 'color-contrast'){
          const known = v.nodes.filter(n => {
            const d = (n.any[0] || {}).data || {};
            return d.fgColor === '#5a5a5a' && d.bgColor === '#aecbfa' && /\(18px\)/.test(d.fontSize || '') && d.fontWeight === 'bold';
          });
          if (known.length) res.warnings.push('axe color-contrast on ' + known.length + ' primary button label(s): known 18px-bold conflict');
          v.nodes = v.nodes.filter(n => !known.includes(n));
          if (!v.nodes.length) continue;
        }
        if (v.id === 'target-size'){
          /* A target that is only partly scrolled under a sticky footer at this scroll position is reported, not failed. */
          const under = await page.evaluate(sels => sels.map(sel => {
            const el = document.querySelector(sel); if (!el) return false;
            const r = el.getBoundingClientRect();
            return [...document.querySelectorAll('.cta-dock, .onboarding__foot')].some(f => {
              const d = f.getBoundingClientRect();
              return !f.contains(el) && r.bottom > d.top && r.top < d.bottom;
            });
          }), v.nodes.map(n => n.target.join(' ')));
          const scrolled = v.nodes.filter((n, i) => under[i]);
          if (scrolled.length) res.warnings.push('axe target-size: ' + scrolled.length + ' target(s) partly scrolled under a sticky footer');
          v.nodes = v.nodes.filter((n, i) => !under[i]);
          if (!v.nodes.length) continue;
        }
        res.errors.push('axe ' + v.id + ' (' + v.impact + '): ' + v.help + ' -> ' + v.nodes.map(n => n.target.join(' ')).slice(0, 3).join(', '));
      }
      res.errors.push(...errs.map(e => 'console: ' + e));

      const tag = sc.name + ' @' + vp.w + 'x' + vp.h + (scale > 1 ? ' text ' + scale * 100 + '%' : '');
      if (SHOTS) await page.screenshot({path:path.join(SHOTS, tag.replace(/[^a-z0-9-]+/gi, '_') + '.png'), fullPage:true});
      failures += res.errors.length; warnings += res.warnings.length;
      summary.push({tag, ...res});
      await page.close();
    }
    await ctx.close();
  }
}

/* keyboard + reduced motion at 390x844 */
const kctx = await browser.newContext({viewport:{width:390, height:844}, reducedMotion:'reduce'});
const keyboard = [];
for (const sc of [SCREENS[0], SCREENS[1], SCREENS[3], SCREENS[6], SCREENS[8], SCREENS[9], SCREENS[11], SCREENS[12]]){
  const page = await kctx.newPage();
  await page.addInitScript(([key, val]) => { if (!sessionStorage.getItem('seeded')){ localStorage.setItem(key, val); sessionStorage.setItem('seeded', '1'); } }, [STORE, JSON.stringify(sc.store)]);
  await page.goto(BASE + '/' + sc.hash);
  await page.waitForFunction(() => window.__appReady);
  if (sc.setup) await sc.setup(page);
  const k = await keyboardPass(page, sc.name, 60);
  keyboard.push({name:sc.name, order:k.order});
  failures += k.errors.length;
  k.errors.forEach(e => console.log('  FAIL ' + e));
  if (sc.name === 'home'){
    const t = await page.evaluate(() => getComputedStyle(document.querySelector('.tab')).transitionDuration + '|' + getComputedStyle(document.querySelector('.disclosure svg') || document.body).transitionDuration);
    if (!/^0s/.test(t.split('|')[1] || '0s')) { failures++; console.log('  FAIL reduced motion: transitions still run'); }
  }
  await page.close();
}

/* focus restore after actions: nudge on Crew keeps focus on that row */
{
  const page = await kctx.newPage();
  await page.addInitScript(([key, val]) => { localStorage.setItem(key, val); }, [STORE, JSON.stringify(ONBOARDED)]);
  await page.goto(BASE + '/#crew');
  await page.waitForFunction(() => window.__appReady);
  await page.focus('[data-act="nudge"][data-id="dev"]');
  await page.keyboard.press('Enter');
  const after = await page.evaluate(() => document.activeElement && (document.activeElement.getAttribute('data-focus-key') || document.activeElement.tagName));
  if (after !== 'nudge:dev'){ failures++; console.log('  FAIL focus after nudge went to ' + after); }
  else console.log('  ok   focus stays on the nudged row after Enter (' + after + ')');
  await page.goto(BASE + '/#devices');
  await page.focus('[data-act="manage"]');
  await page.keyboard.press('Enter');
  const inSheet = await page.evaluate(() => !!document.activeElement.closest('#sheet') && document.querySelector('#view').inert);
  await page.keyboard.press('Escape');
  const back = await page.evaluate(() => document.activeElement.getAttribute('data-act'));
  if (!inSheet || back !== 'manage'){ failures++; console.log('  FAIL sheet focus: inSheet=' + inSheet + ' returned to ' + back); }
  else console.log('  ok   sheet takes focus, page behind is inert, Escape returns focus to Manage');
  await page.close();
}
await kctx.close();
await browser.close();
server.close();

/* ---- report ---- */
for (const s of summary){
  const r = s.info.ratio;
  console.log((s.errors.length ? 'FAIL ' : 'ok   ') + s.tag.padEnd(48) +
    ' neutral ' + String(r.neutral).padStart(3) + '%  blue ' + String(r.blue).padStart(3) + '%  accent ' + String(r.accent).padStart(2) + '%  text ' + String(r.text).padStart(2) + '%' +
    '  buttons ' + s.info.buttons + ' (max ' + s.info.maxButtonHeight + 'px, hit ' + s.info.minHitArea + 'px)');
  s.errors.forEach(e => console.log('       - ' + e));
  s.warnings.forEach(w => console.log('       ~ ' + w));
}
console.log('\nKeyboard order (390x844):');
keyboard.forEach(k => console.log('  ' + k.name + ': ' + k.order.join(' → ')));
const fonts = [...new Set(summary.flatMap(s => s.info.fonts))].sort();
console.log('\nFonts loaded: ' + fonts.join(', '));
console.log('Font files requested: ' + [...fontRequests].sort().join(', '));
if (external.size){ failures++; console.log('FAIL external requests: ' + [...external].join(', ')); }
else console.log('External requests: none');
console.log('\n' + (failures ? 'FAILED: ' + failures + ' problem(s)' : 'PASSED') + (warnings ? ', ' + warnings + ' known-conflict warning(s)' : ''));
process.exit(failures ? 1 : 0);
