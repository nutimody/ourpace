/* ==========================================================================
   Component library · render functions
   --------------------------------------------------------------------------
   Each function returns an HTML string and pairs with a block in
   styles/components.css (or styles/pages.css for the larger patterns).
   Pages compose these; they never write button or card markup by hand.
   No colours, fonts or pixel values here: sizes come from styles/tokens.css.

   Interaction is declarative. A component emits data attributes and
   src/actions.js listens for them:
     data-act="nudge" data-id="maya"   run a named action
     data-focus-key="nudge:maya"       where focus returns after a re-render
   Navigation uses real links (href="#crew").

   Primitives   Button · IconButton · Avatar · Ring · Status · Badge · Chip
                Banner · ListItem · ProgressBar · Stepper · PageHeader · Field
   Patterns     DeviceRow · WeekCard · WorkoutCard
   ========================================================================== */
import {icon} from './icons.js';
import {PEOPLE, DAYS, DAY_NAMES, TODAY_IDX, WEEK_LABEL, WEEKS_ON_GOAL} from './data.js';
import {state, weekOf, statusOf} from './state.js';
import {esc, cx, attr, fmtDate, cssPx} from './utils.js';

export function initial(person){ return (person.name || '?').charAt(0).toUpperCase(); }

/* ---- Button ----
   {label, variant:'secondary'|'primary'|'accent', block, icon, href, act, id,
    type, disabled, pressed, ariaLabel, describedBy, focusKey, focusAlias, trailing}
   disabled -> aria-disabled (stays focusable and announced; actions ignore it).
   pressed  -> aria-pressed toggle; when true the icon becomes a check on a --blue badge.
   href     -> renders a link styled as a button. */
export function Button(o){
  o = o || {};
  const cls = cx('button', o.variant && o.variant !== 'secondary' && 'button--' + o.variant, o.block && 'button--block');
  const key = o.focusKey || (o.act ? o.act + ':' + (o.id == null ? '' : o.id) : null);
  const common = ' class="' + cls + '"' +
    attr('data-act', o.act) + attr('data-id', o.id) + attr('data-focus-key', key) + attr('data-focus-alias', o.focusAlias) +
    attr('aria-label', o.ariaLabel) + attr('aria-describedby', o.describedBy) +
    (o.pressed != null ? ' aria-pressed="' + (o.pressed ? 'true' : 'false') + '"' : '') +
    (o.disabled ? ' aria-disabled="true"' : '');
  const lead = o.pressed ? '<span class="button__badge">' + icon('check', 16) + '</span>' : (o.icon ? icon(o.icon, 16) : '');
  const inner = lead + '<span>' + esc(o.label || '') + '</span>' + (o.trailing || '');
  return o.href
    ? '<a href="' + esc(o.href) + '"' + common + '>' + inner + '</a>'
    : '<button type="' + (o.type || 'button') + '"' + common + '>' + inner + '</button>';
}

/* ---- IconButton ---- 32x32 with a 48px hit area. Always needs ariaLabel.
   {icon, act, id, ariaLabel, disabled} */
export function IconButton(o){
  return '<button class="icon-button" type="button"' + attr('data-act', o.act) + attr('data-id', o.id) +
    attr('data-focus-key', o.act ? o.act + ':' + (o.id == null ? '' : o.id) : null) +
    attr('aria-label', o.ariaLabel) + (o.disabled ? ' aria-disabled="true"' : '') + '>' + icon(o.icon, 16) + '</button>';
}

/* ---- Avatar ---- decorative (the name is always next to it).
   You get --highlight-cream; pending invites are dashed. {size:'lg', pending} */
export function Avatar(person, o){
  o = o || {};
  return '<span class="' + cx('avatar', o.size === 'lg' && 'avatar--lg', person.id === 'me' && 'avatar--me', o.pending && 'avatar--pending') +
    '" aria-hidden="true">' + esc(initial(person)) + '</span>';
}

/* ---- Ring ----
   One arc per goal workout. Track --surface-muted, done --blue, each arc
   outlined in --text-primary; the count sits in the middle as real text.
   variant: 'sm' | 'md' | 'xl' (sizes in tokens.css). {done} overrides the count. */
function arc(c, r, a0, a1){
  const rad = Math.PI / 180;
  const x0 = c + r * Math.cos(a0 * rad), y0 = c + r * Math.sin(a0 * rad);
  const x1 = c + r * Math.cos(a1 * rad), y1 = c + r * Math.sin(a1 * rad);
  return 'M' + x0.toFixed(2) + ' ' + y0.toFixed(2) + 'A' + r.toFixed(2) + ' ' + r.toFixed(2) + ' 0 ' + ((a1 - a0) > 180 ? 1 : 0) + ' 1 ' + x1.toFixed(2) + ' ' + y1.toFixed(2);
}
export function Ring(person, variant, o){
  o = o || {};
  const size = cssPx('--ring-' + variant), stroke = cssPx('--ring-' + variant + '-stroke');
  const edge = cssPx('--border-thick'), gapPx = cssPx('--space-1');
  const done = o.done != null ? o.done : weekOf(person.id).done, n = person.goal;
  const c = size / 2, r = (size - stroke) / 2 - edge, deg = 180 / Math.PI;
  const gap = n > 1 ? (gapPx + 2 * edge) / r * deg : 0;  /* 8px visible gap between outlines */
  const over = edge / r * deg;                             /* outline wraps the arc ends */
  const span = 360 / n - gap;
  let outlines = '', segs = '';
  for (let i = 0; i < n; i++){
    const cls = 'ring__seg ring__seg--' + (i < done ? 'on' : 'off');
    if (n === 1){
      outlines += '<circle class="ring__outline" cx="' + c + '" cy="' + c + '" r="' + r + '" stroke-width="' + (stroke + 2 * edge) + '"/>';
      segs += '<circle class="' + cls + '" cx="' + c + '" cy="' + c + '" r="' + r + '" stroke-width="' + stroke + '"/>';
    } else {
      const a0 = -90 + i * (360 / n) + gap / 2, a1 = a0 + span;
      outlines += '<path class="ring__outline" d="' + arc(c, r, a0 - over, a1 + over) + '" stroke-width="' + (stroke + 2 * edge) + '"/>';
      segs += '<path class="' + cls + '" d="' + arc(c, r, a0, a1) + '" stroke-width="' + stroke + '"/>';
    }
  }
  const label = esc((person.name || 'You') + ': ' + done + ' of ' + n + ' workouts this week' + (person.paused && done < n ? ', paused' : ''));
  /* decorative: the surrounding text already says the same (used inside crew tiles) */
  const a11y = o.decorative ? 'aria-hidden="true"' : 'role="img" aria-label="' + label + '"';
  return '<div class="ring ring--' + variant + '" ' + a11y + '>' +
    '<svg viewBox="0 0 ' + size + ' ' + size + '" aria-hidden="true" focusable="false">' + outlines + segs + '</svg>' +
    '<span class="ring__label num" aria-hidden="true">' + done + '<span class="ring__total">/' + n + '</span></span></div>';
}

/* ---- Status ---- icon + text, never colour alone. {kind:'hit'|'paused'|'behind', text} */
const STATUS_ICON = {hit:'check', paused:'pause', sent:'check', invited:'clock', connected:'check'};
export function Status(o){
  const ic = o.icon || STATUS_ICON[o.kind];
  return '<span class="status"' + attr('data-focus-key', o.focusKey) + (o.focusKey ? ' tabindex="-1"' : '') + '>' +
    (ic ? icon(ic, 16) : '') + '<span>' + esc(o.text) + '</span></span>';
}

/* ---- Badge ---- the 10% accent. kind: 'celebrate' (pink) | 'streak' (yellow) | 'you' (cream) */
export function Badge(o){
  return '<span class="' + cx('badge', 'badge--' + o.kind, o.className) + '">' + (o.icon ? icon(o.icon, 16) : '') + '<span>' + esc(o.text) + '</span></span>';
}

/* ---- Chip ---- {label, remove:{act, id, label}} */
export function Chip(o){
  if (!o.remove) return '<span class="chip">' + esc(o.label) + '</span>';
  return '<span class="chip chip--removable"><span>' + esc(o.label) + '</span>' +
    IconButton({icon:'close', act:o.remove.act, id:o.remove.id, ariaLabel:o.remove.label}) + '</span>';
}

/* ---- Banner ---- {text, icon, muted, trailing} trailing is HTML, usually a Button */
export function Banner(o){
  return '<div class="' + cx('banner', o.muted && 'banner--muted') + '"><p class="banner__text">' +
    (o.icon ? icon(o.icon, 16) : '') + '<span>' + esc(o.text) + '</span></p>' + (o.trailing || '') + '</div>';
}

/* ---- ListItem ---- {leading, title, titleClass, subtitle, subtitleHtml, trailing}
   leading and trailing are HTML (an Avatar, a Button, a Status). */
export function ListItem(o){
  const sub = o.subtitleHtml || (o.subtitle ? esc(o.subtitle) : '');
  return '<li class="list-item">' + (o.leading || '') +
    '<div class="list-item__body"><span class="' + (o.titleClass || 'list-item__title') + ' name">' + esc(o.title) + '</span>' +
    (sub ? '<span>' + sub + '</span>' : '') + '</div>' + (o.trailing || '') + '</li>';
}

/* ---- ProgressBar ---- segmented, with a visible "Step n of m" label. current is zero-based. */
export function ProgressBar(o){
  let bars = '';
  for (let i = 0; i < o.steps; i++) bars += '<i class="' + cx('progress__step', i <= o.current && 'progress__step--on') + '"></i>';
  const text = 'Step ' + (o.current + 1) + ' of ' + o.steps;
  return '<div class="progress"><div class="progress__track" role="progressbar" aria-label="Setup progress" aria-valuemin="1" aria-valuemax="' + o.steps +
    '" aria-valuenow="' + (o.current + 1) + '" aria-valuetext="' + text + '">' + bars + '</div>' +
    '<span class="label" aria-hidden="true">' + text + '</span></div>';
}

/* ---- Stepper ---- {value, min, max, minusAct, plusAct, minusLabel, plusLabel, label}
   The change is announced by the action (src/ui.js announce), because the
   value element is replaced on every render. */
export function Stepper(o){
  return '<div class="stepper" role="group" aria-label="' + esc(o.label) + '">' +
    IconButton({icon:'minus', act:o.minusAct, ariaLabel:o.minusLabel, disabled:o.value <= o.min}) +
    '<span class="stepper__value num">' + o.value + '</span>' +
    IconButton({icon:'plus', act:o.plusAct, ariaLabel:o.plusLabel, disabled:o.value >= o.max}) +
    '</div>';
}

/* ---- PageHeader ---- {eyebrow, title, lead}. Sits on --surface-base, so the eyebrow is a caption. */
export function PageHeader(o){
  return '<header class="page-header">' +
    (o.eyebrow ? '<p class="caption">' + esc(o.eyebrow) + '</p>' : '') +
    '<h1 class="h1">' + esc(o.title) + '</h1>' +
    (o.lead ? '<p>' + esc(o.lead) + '</p>' : '') + '</header>';
}

/* ---- Field ---- label always visible above; error is text + icon, linked to the input.
   {id, label, value, input attrs as a string, error, after (HTML next to the input)} */
export function Field(o){
  const errId = o.id + '-error';
  const input = '<input id="' + o.id + '" class="input" type="text" value="' + esc(o.value || '') + '"' + (o.attrs || '') +
    (o.error ? ' aria-invalid="true" aria-describedby="' + errId + '"' : '') + '>';
  return '<label class="field__label" for="' + o.id + '">' + esc(o.label) + '</label>' +
    (o.after ? '<div class="input-group">' + input + o.after + '</div>' : input) +
    (o.error ? '<p class="field__error" id="' + errId + '">' + icon('warning', 16) + '<span>' + esc(o.error) + '</span></p>' : '');
}

/* ==========================================================================
   Patterns · built from the primitives above
   ========================================================================== */

/* ---- DeviceRow ---- one connectable device; used on Devices and in onboarding */
export function DeviceRow(device){
  const st = state.devices[device.id] || {on:false};
  let subtitle, trailing;
  if (state.connecting[device.id]){
    subtitle = esc('Connecting to ' + device.sub);
    trailing = Button({label:'Connecting', disabled:true, focusKey:'connect:' + device.id});
  } else if (st.on){
    subtitle = Status({kind:'connected', text:'Connected · ' + (st.sync || 'Synced just now')});
    trailing = Button({label:'Manage', act:'manage', id:device.id, ariaLabel:'Manage ' + device.name, focusAlias:'connect:' + device.id});
  } else {
    subtitle = esc(device.sub);
    trailing = Button({label:'Connect', variant:'primary', icon:'plus', act:'connect', id:device.id, ariaLabel:'Connect ' + device.name, focusAlias:'manage:' + device.id});
  }
  return ListItem({title:device.name, titleClass:'h3', subtitleHtml:subtitle, trailing:trailing});
}

/* ---- WeekCard ---- ring + headline, seven day dots, three stats.
   mine = true shows the signed-in person's own wording, today marker and streak. */
function Stat(valueHtml, label){
  return '<div class="stat">' + valueHtml + '<span>' + esc(label) + '</span></div>';
}
function value(text){ return '<span class="stat__value num">' + esc(text) + '</span>'; }

export function WeekCard(person, mine){
  const w = weekOf(person.id), left = person.goal - w.done, s = statusOf(person.id);
  let headline, sub, extra = '';
  if (s.kind === 'paused'){
    headline = 'Paused this week';
    sub = mine ? 'Your goal comes back next Monday.' : person.name + ' is taking a break.';
    extra = Status({kind:'paused', text:'Paused'});
  } else if (left <= 0){
    headline = mine ? 'Weekly goal hit' : 'Goal hit';
    sub = mine ? 'Nice work.' : 'Goal: ' + person.goal + ' workouts a week';
    extra = Badge({kind:'celebrate', icon:'trophy', text:w.done + ' of ' + person.goal + ' done'});
  } else {
    headline = mine ? left + ' more to hit your goal' : s.text;
    sub = mine ? 'Today is the last day of the week.' : 'Goal: ' + person.goal + ' workouts a week';
  }

  let days = '';
  for (let i = 0; i < 7; i++){
    const done = !!w.days[i], isToday = i === TODAY_IDX;
    days += '<li class="' + cx('day', isToday && 'day--today') + '">' +
      '<span class="' + cx('day__dot', done && 'day__dot--done', isToday && mine && !done && 'day__dot--today') + '" aria-hidden="true">' +
      (done ? icon('check', 16) : '') + '</span><span aria-hidden="true">' + DAYS[i] + '</span>' +
      '<span class="sr-only">' + DAY_NAMES[i] + (isToday ? ', today' : '') + (done ? ', workout done' : ', no workout') + '</span></li>';
  }

  /* Streak: --highlight-yellow, part of the 10% accent, only on your own card */
  const streak = mine ? Badge({kind:'streak', icon:'flame', text:WEEKS_ON_GOAL + ' weeks on goal', className:'num'}) : '';

  return '<section class="card card--lg week-card" aria-label="' + esc(mine ? 'Your week' : person.name + '’s week') + '">' +
    '<div class="week-card__top">' + Ring(person, 'md') +
    '<div class="week-card__copy"><span>' + WEEK_LABEL + '</span><p class="h2">' + esc(headline) + '</p><p>' + esc(sub) + '</p>' + extra + '</div></div>' +
    '<ol class="day-strip" aria-label="Days this week">' + days + '</ol>' +
    '<div class="stat-grid">' +
      Stat(value(w.mins), 'active min') +
      Stat(value(w.kcal.toLocaleString('en-US')), 'calories') +
      Stat(value(w.done + ' of ' + person.goal), 'workouts') +
    '</div>' + streak + '</section>';
}

/* ---- WorkoutCard ---- tap to expand details; friends' workouts can be cheered */
function Detail(label, val){
  return '<div><span>' + esc(label) + '</span><span class="label num">' + esc(val) + '</span></div>';
}
export function WorkoutCard(w, mine){
  const person = PEOPLE[w.who], open = !!state.open[w.id], cheered = !!state.cheered[w.id];
  const count = (w.id.length * 3 + w.mins) % 5 + 1 + (cheered ? 1 : 0); /* stable sample count */
  const moreId = 'more-' + w.id;

  const line = '<span><span class="label num">' + w.mins + '</span> min</span>' +
    (w.km ? '<span><span class="label num">' + w.km + '</span> km</span>' : '') +
    '<span><span class="label num">' + w.kcal + '</span> kcal</span>';

  const more = open
    ? '<div class="workout__more" id="' + moreId + '">' +
        Detail('Avg heart rate', w.hr + ' bpm') +
        Detail('Duration', w.mins + ' min') +
        Detail('Calories', w.kcal + ' kcal') +
        Detail(w.km ? 'Distance' : 'Time', w.km ? w.km + ' km' : w.time) +
      '</div>'
    : '';

  const label = cheered ? 'Cheered' : 'Cheer';
  const cheer = '<span class="workout__cheers"><span class="num">' + count + (count === 1 ? ' cheer' : ' cheers') + '</span>' + (mine ? '' : Button({
        label:label, icon:'heart', pressed:cheered, act:'cheer', id:w.id,
        ariaLabel: label + ' ' + person.name + '’s ' + w.type.toLowerCase() + (cheered ? ', selected' : '')
      })) + '</span>';

  return '<article class="workout" aria-label="' + esc(w.type + ', ' + fmtDate(w.week, w.d)) + '">' +
    '<button class="workout__toggle" type="button" data-act="toggle"' + attr('data-id', w.id) + attr('data-focus-key', 'toggle:' + w.id) +
      ' aria-expanded="' + open + '"' + (open ? ' aria-controls="' + moreId + '"' : '') + '>' +
      '<span class="workout__head"><span class="h3">' + esc(w.type) + '</span><span>' + fmtDate(w.week, w.d) + ', ' + esc(w.time) + '</span></span>' +
      '<span class="workout__line">' + line + '</span>' +
      (w.note ? '<span>' + esc(w.note) + '</span>' : '') +
      '<span class="disclosure">' + (open ? 'Hide details' : 'Details') + icon('down', 16) + '</span>' +
    '</button>' + more +
    '<div class="workout__foot">' + Chip({label:w.device}) + cheer + '</div></article>';
}
