/* ==========================================================================
   Component library · render functions
   --------------------------------------------------------------------------
   Each function returns an HTML string and pairs with a block in
   styles/components.css (or styles/pages.css for the larger patterns).
   Pages compose these; they never write button or card markup by hand.

   Interaction is declarative. A component emits data attributes and
   src/actions.js listens for them:
     data-go="crew"                  navigate to a route
     data-act="nudge" data-id="maya" run a named action

   Primitives   Button · IconButton · Avatar · Ring · Chip · Banner
                ListItem · ProgressBar · Stepper · PageHeader · SearchField
                Option · MenuRow · SwitchRow
   Patterns     DeviceRow (+ connected DeviceCard) · WeekCard · WorkoutCard
   ========================================================================== */
import {icon} from './icons.js';
import {PEOPLE, DAYS, TODAY_IDX, WEEK_LABEL, WEEKS_ON_GOAL} from './data.js';
import {state, weekOf, statusOf, timelineWeeks, TIMELINE_MAX_BACK} from './state.js';
import {esc, cx, attr, fmtDate} from './utils.js';

/* ---- tone helpers ----
   Set the contextual --tone token so everything inside takes a person's colour. */
export function toneStyle(token){ return token ? ' style="--tone:var(' + token + ')"' : ''; }
export function toneAttr(person){ return toneStyle(person.tone); }
export function initial(person){ return (person.name || '?').charAt(0).toUpperCase(); }

/* ---- Button ----
   {label, variant:'primary'|'action'|'danger'|'ghost'|'text', size:'lg', block,
    icon, iconSize, iconWeight, act, id, go, disabled, ariaLabel, type} */
export function Button(o){
  o = o || {};
  const cls = cx(
    'button',
    o.variant && o.variant !== 'primary' && 'button--' + o.variant,
    o.size === 'lg' && 'button--lg',
    o.block && 'button--block'
  );
  return '<button class="' + cls + '" type="' + (o.type || 'button') + '"' +
    attr('data-act', o.act) + attr('data-id', o.id) + attr('data-go', o.go) +
    attr('aria-label', o.ariaLabel) + (o.disabled ? ' disabled' : '') + '>' +
    (o.icon ? icon(o.icon, o.iconSize || 16, o.iconWeight) : '') + esc(o.label || '') + '</button>';
}

/* ---- IconButton ---- {icon, iconSize:16|24, act, id, go, ariaLabel, disabled}
   Always 32px square: a 24px icon (default) or a 16px one with more padding. */
export function IconButton(o){
  const small = o.iconSize === 16;
  return '<button class="' + cx('button', 'button--ghost', 'button--icon', small && 'button--icon-sm') + '" type="button"' + attr('data-act', o.act) + attr('data-id', o.id) + attr('data-go', o.go) +
    attr('aria-label', o.ariaLabel) + (o.disabled ? ' disabled' : '') + '>' + icon(o.icon, small ? 16 : 24) + '</button>';
}

/* ---- Avatar ---- person needs a name; colour comes from the surrounding --tone.
   With person.photo it shows the picture (from assets/avatars/), otherwise the
   initial on the tone colour. Decorative: the name is always written next to it.
   {size:'lg'|'sm', tone:true} tone:true sets --tone on the avatar itself. */
export function photoUrl(person){
  return person.photo ? new URL('../assets/avatars/' + person.photo, import.meta.url).href : '';
}
export function Avatar(person, o){
  o = o || {};
  const photo = photoUrl(person);
  return '<span class="' + cx('avatar', o.size === 'lg' && 'avatar--lg', o.size === 'sm' && 'avatar--sm', photo && 'avatar--photo') + '"' +
    (o.tone ? toneAttr(person) : '') + ' aria-hidden="true">' +
    (photo ? '<img class="avatar__img" src="' + esc(photo) + '" alt="" decoding="async">' : esc(initial(person))) + '</span>';
}

/* ---- Ring ----
   One arc per goal workout: filled when done, dotted when the week is paused. */
function arc(cx0, cy0, r, a0, a1){
  const rad = Math.PI / 180;
  const x0 = cx0 + r * Math.cos(a0 * rad), y0 = cy0 + r * Math.sin(a0 * rad);
  const x1 = cx0 + r * Math.cos(a1 * rad), y1 = cy0 + r * Math.sin(a1 * rad);
  return 'M' + x0.toFixed(2) + ' ' + y0.toFixed(2) + 'A' + r + ' ' + r + ' 0 ' + ((a1 - a0) > 180 ? 1 : 0) + ' 1 ' + x1.toFixed(2) + ' ' + y1.toFixed(2);
}
export function Ring(person, size, stroke, labelSize){
  const done = weekOf(person.id).done, n = person.goal;
  const r = (size - stroke) / 2, c = size / 2, gap = n > 1 ? 16 : 0, span = 360 / n - gap;
  const paused = person.paused && done < n;
  let segs = '';
  for (let i = 0; i < n; i++){
    const a0 = -90 + i * (360 / n) + gap / 2, a1 = a0 + span;
    const cls = 'ring__seg ring__seg--' + (i < done ? 'on' : (paused ? 'paused' : 'off'));
    segs += n === 1
      ? '<circle class="' + cls + '" cx="' + c + '" cy="' + c + '" r="' + r + '" stroke-width="' + stroke + '"/>'
      : '<path class="' + cls + '" d="' + arc(c, c, r, a0, a1) + '" stroke-width="' + stroke + '"/>';
  }
  const label = '<text x="' + c + '" y="' + (c + labelSize * 0.36) + '" text-anchor="middle" font-size="' + labelSize + '">' + done +
    '<tspan class="ring__total">/' + n + '</tspan></text>';   /* same size as the count; colour sets it apart */
  return '<svg class="ring"' + toneAttr(person) + ' width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + ' ' + size +
    '" role="img" aria-label="' + esc(person.name + ': ' + done + ' of ' + n + ' workouts this week') + '">' + segs + label + '</svg>';
}

/* ---- Chip ---- {label, tone, ok, remove:{act, id, label}} */
export function Chip(o){
  const remove = o.remove
    ? '<button class="chip__remove" type="button"' + attr('data-act', o.remove.act) + attr('data-id', o.remove.id) +
      attr('aria-label', o.remove.label) + '>' + icon('close', 16, 3) + '</button>'
    : '';
  return '<span class="' + cx('chip', o.ok && 'chip--ok', o.variant && 'chip--' + o.variant) + '"' + toneStyle(o.tone) + '>' + esc(o.label) + remove + '</span>';
}

/* ---- Banner ---- {text, tone, trailing, inactive} trailing is HTML, usually a Button.
   inactive: the gray paused look, no tinted edge. */
export function Banner(o){
  return '<div class="' + cx('banner', o.trailing && 'banner--action', o.inactive && 'banner--inactive') + '"' + toneStyle(o.tone) + '><span>' + esc(o.text) + '</span>' + (o.trailing || '') + '</div>';
}

/* ---- ListItem ---- {tone, leading, title, titleDisplay, subtitle, extra, trailing, go, goLabel}
   extra is HTML shown under the subtitle (a Meter).
   leading and trailing are HTML (an Avatar, a Button). With go, the leading
   + text part becomes one button that navigates there; trailing stays its own
   button beside it (never nested). */
export function ListItem(o){
  const main = (o.leading || '') +
    '<div class="list-item__body"><span class="' + cx('list-item__title', o.titleDisplay && 'list-item__title--display') + '">' + esc(o.title) + '</span>' +
    (o.subtitle ? '<span class="list-item__subtitle">' + esc(o.subtitle) + '</span>' : '') + (o.extra || '') + '</div>';
  return '<div class="list-item"' + toneStyle(o.tone) + '>' +
    (o.go ? '<button class="list-item__link" type="button"' + attr('data-go', o.go) + attr('aria-label', o.goLabel) + '>' + main + '</button>' : main) +
    (o.trailing || '') + '</div>';
}

/* ---- ProgressBar ---- {steps, current} current is zero-based */
export function ProgressBar(o){
  let bars = '';
  for (let i = 0; i < o.steps; i++) bars += '<i class="' + cx('progress__step', i <= o.current && 'progress__step--on') + '"></i>';
  return '<div class="progress" role="progressbar" aria-valuemin="1" aria-valuemax="' + o.steps + '" aria-valuenow="' + (o.current + 1) +
    '" aria-label="Step ' + (o.current + 1) + ' of ' + o.steps + '">' + bars + '</div>';
}

/* ---- Stepper ---- {value, min, max, minusAct, plusAct, minusLabel, plusLabel} */
export function Stepper(o){
  return '<div class="stepper">' +
    IconButton({icon:'minus', act:o.minusAct, ariaLabel:o.minusLabel, disabled:o.value <= o.min}) +
    '<div class="stepper__value num" aria-live="polite">' + o.value + '</div>' +
    IconButton({icon:'plus', act:o.plusAct, ariaLabel:o.plusLabel, disabled:o.value >= o.max}) +
    '</div>';
}

/* ---- Option ---- one checkbox or radio row, the whole row is the hit area.
   {type:'checkbox'|'radio', name, value, label, hint, checked, pref}
   pref names the setting it changes; actions.js reads it on 'change'. */
export function Option(o){
  return '<label class="option"><input type="' + (o.type || 'checkbox') + '"' + attr('name', o.name) + attr('value', o.value) +
    attr('data-pref', o.pref) + (o.checked ? ' checked' : '') + '>' +
    '<span class="option__text"><span class="option__label">' + esc(o.label) + '</span>' +
    (o.hint ? '<span class="option__hint">' + esc(o.hint) + '</span>' : '') + '</span></label>';
}

/* ---- MenuRow ---- a settings row that opens another page.
   {title, hint, go} -> title, optional grey hint, chevron. */
export function MenuRow(o){
  return '<button class="menu-row" type="button"' + attr('data-go', o.go) + '>' +
    '<span class="menu-row__text"><span class="menu-row__title">' + esc(o.title) + '</span>' +
    (o.hint ? '<span class="menu-row__hint">' + esc(o.hint) + '</span>' : '') + '</span>' +
    icon('chevron', 16) + '</button>';
}

/* ---- SwitchRow ---- a settings row with an on/off toggle that applies at once.
   {title, hint, checked, toggle} toggle names the setting; actions.js reads it on 'change'.
   A native checkbox with role="switch", so keyboards and screen readers get on/off. */
export function SwitchRow(o){
  return '<label class="menu-row menu-row--switch">' +
    '<span class="menu-row__text"><span class="menu-row__title">' + esc(o.title) + '</span>' +
    (o.hint ? '<span class="menu-row__hint">' + esc(o.hint) + '</span>' : '') + '</span>' +
    '<input class="switch" type="checkbox" role="switch"' + attr('data-toggle', o.toggle) + (o.checked ? ' checked' : '') + '></label>';
}

/* ---- SearchField ---- {id, value, label, placeholder}
   A native search input (clear button and Esc for free) with a leading icon.
   Not wrapped in a <form>, so Enter never reloads the page. label is read
   by screen readers only. */
export function SearchField(o){
  return '<div class="search" role="search">' + icon('search', 16) +
    '<input id="' + o.id + '" class="input input--compact search__input" type="search" value="' + esc(o.value || '') + '"' +
    ' placeholder="' + esc(o.placeholder || 'Search') + '" aria-label="' + esc(o.label || o.placeholder || 'Search') + '"' +
    ' autocomplete="off" spellcheck="false" enterkeyhint="search"></div>';
}

/* ---- PageHeader ---- {eyebrow, title, lead, badge}
   badge is HTML (usually a Chip) shown at the end of the eyebrow line. */
export function PageHeader(o){
  const eyebrow = o.eyebrow ? '<span class="eyebrow">' + esc(o.eyebrow) + '</span>' : '';
  return '<header class="page-header">' +
    (o.badge ? '<div class="page-header__top">' + eyebrow + o.badge + '</div>' : eyebrow) +
    '<h1 class="h1">' + esc(o.title) + '</h1>' +
    (o.lead ? '<p class="muted">' + esc(o.lead) + '</p>' : '') + '</header>';
}

/* ==========================================================================
   Patterns · built from the primitives above
   ========================================================================== */

/* ---- DeviceRow ---- one device; used on Devices and in onboarding.
   Connected: a card with battery, last sync and Manage.
   Otherwise: a row that is nearby and ready to pair, with Connect. */
export function lastSynced(st){
  const sync = (st && st.sync) || 'Synced just now';
  return 'Last ' + sync.charAt(0).toLowerCase() + sync.slice(1);
}
export function DeviceRow(device){
  const st = state.devices[device.id] || {on:false};
  if (st.on && !state.connecting[device.id]){
    return '<article class="device-card" aria-label="' + esc(device.name) + ', connected">' +
      '<div class="device-card__main">' +
        '<div class="list-item__body"><span class="list-item__title list-item__title--display">' + esc(device.name) + '</span>' +
        '<span class="list-item__subtitle">Connected \u00b7 ' + device.battery + '% battery</span></div></div>' +
      '<div class="device-card__foot"><span class="muted">' + esc(lastSynced(st)) + '</span>' +
        Button({label:'Manage', variant:'text', act:'manage', id:device.id, ariaLabel:'Manage ' + device.name}) + '</div>' +
      '</article>';
  }
  const trailing = state.connecting[device.id]
    ? Button({label:'Connecting', disabled:true})
    : Button({label:'Connect', variant:'action', icon:'plus', iconWeight:2.5, act:'connect', id:device.id, ariaLabel:'Connect ' + device.name});
  return ListItem({title:device.name, titleDisplay:true, subtitle:'Nearby \u00b7 Ready to pair', trailing:trailing});
}

/* ---- WeekCard ---- ring + headline, seven day dots, three stats.
   mine = true shows the signed-in person's own wording and today marker.
   A paused person's card is greyed out (week-card--paused), even if the
   goal was already hit before they paused. Every card is white, with a
   green ring when the goal is hit and gray when paused. */
function Stat(value, label){
  return '<div class="stat"><b class="stat__value num">' + esc(value) + '</b><span class="stat__label">' + esc(label) + '</span></div>';
}
/* A week's wording as {title, sub}: sub is HTML shown under the title */
function headline(big, small){
  return {title:big, sub:'<span class="muted">' + esc(small) + '</span>'};
}
/* Goal hit: the headline earns a green chip instead of a muted line */
function celebration(big, label){
  return {title:big, sub:Chip({label:label, ok:true})};
}
/* The week in words, shared by the WeekCard and the Home note */
function weekCopy(person, mine){
  const w = weekOf(person.id), left = person.goal - w.done, paused = !!person.paused;
  let copy;
  if (mine && paused){
    copy = headline('Paused this week', 'Your goal comes back next Monday.');
  } else if (mine){
    copy = left > 0
      ? headline(left + ' more to hit your goal', 'Today is the last day of the week.')
      : celebration('Weekly goal hit', 'Nice work!');
  } else if (statusOf(person.id).kind === 'hit'){
    copy = celebration('Goal hit', 'Crushed it!');   /* a friend's version of your Nice work! */
  } else {
    copy = headline(statusOf(person.id).text, 'Goal: ' + person.goal + ' workouts a week');
  }
  return copy;
}

/* ---- WeekNote ---- your week as a few words, no card: the date range, what is
   left and the day; the count (4/5) in large type at the right edge, tied to
   the headline by a dotted leader. Sits above the circle on Home. */
export function WeekNote(person){
  const w = weekOf(person.id), c = weekCopy(person, true);
  return '<section class="week-note" aria-label="Your week">' +
    '<span class="eyebrow">' + WEEK_LABEL + '</span>' +
    '<div class="week-note__line"><span class="week-card__headline">' + esc(c.title) + '</span><i class="week-note__leader" aria-hidden="true"></i>' +
      '<b class="week-note__count num">' + w.done + '<span>/' + person.goal + '</span></b></div>' + c.sub + '</section>';
}

export function WeekCard(person, mine){
  const w = weekOf(person.id), paused = !!person.paused;
  const c = weekCopy(person, mine);
  const copy = '<span class="week-card__headline">' + esc(c.title) + '</span>' + c.sub;

  let days = '';
  for (let i = 0; i < 7; i++){
    const done = w.days[i], isToday = i === TODAY_IDX;
    days += '<div class="' + cx('day', isToday && 'day--today') + '">' +
      '<span class="' + cx('day__dot', done && 'day__dot--done', isToday && mine && !done && 'day__dot--today') + '" aria-label="' + DAYS[i] + (done ? ' done' : '') + '">' +
      (done ? icon('check', 16, 3) : '') + '</span>' + DAYS[i] + '</div>';
  }

  const hit = statusOf(person.id).kind === 'hit';
  return '<section class="' + cx('week-card', hit && 'week-card--hit', paused && 'week-card--paused') + '"' + toneAttr(person) + ' aria-label="Weekly stats' + (paused ? ', paused' : '') + '">' +
    '<div class="week-card__top"><div class="week-card__ring">' + Ring(person, 80, 6, 24) + '</div>' +
    '<div class="week-card__copy"><span class="eyebrow">' + WEEK_LABEL + '</span>' + copy + '</div></div>' +
    '<div class="day-strip">' + days + '</div>' +
    '<div class="stat-grid">' +
      Stat(w.mins, 'active min') +
      Stat(w.kcal.toLocaleString('en-US'), 'calories') +
      Stat(mine ? WEEKS_ON_GOAL : w.done + ' of ' + person.goal, mine ? 'weeks on goal' : 'workouts') +
    '</div></section>';
}

/* ---- Meter ---- last five weeks as five small bars, for lists.
   Each bar fills with workouts / goal: gray when short, solid ink when the
   goal is hit. Dashed = paused, outlined = this week. */
export function Meter(person){
  const weeks = timelineWeeks(person.id, 0);
  const words = [];
  const bars = weeks.map(function(w){
    if (!w) return '';
    const fill = w.kind === 'paused' ? 0 : Math.min(w.done / w.goal, 1);
    words.push(w.kind === 'hit' ? 'goal hit' : w.kind === 'paused' ? 'paused' : w.done + ' of ' + w.goal);
    return '<i class="meter__week meter__week--' + w.kind + (w.current ? ' meter__week--current' : '') + '" style="--fill:' + fill + '"></i>';
  }).join('');
  return '<span class="meter" role="img" aria-label="' + esc('Last five weeks, oldest first: ' + words.join(', ')) + '">' + bars + '</span>';
}

/* ---- Timeline ---- a month of weeks, one cell per week with seven day segments.
   Ink = a workout, track = none, a hit week sits on green, paused is dashed,
   today is the one yellow mark. Older months by scrolling back. */
const MONTH = {month:'short', day:'numeric'};
export function Timeline(person){
  const back = state.timelineBack, weeks = timelineWeeks(person.id, back);
  const real = weeks.filter(Boolean);
  const first = real[0], last = real[real.length - 1];
  const range = first.start.toLocaleDateString('en-US', MONTH) + ' to ' +
    new Date(last.start.getFullYear(), last.start.getMonth(), last.start.getDate() + 6).toLocaleDateString('en-US', MONTH);
  const hits = real.filter(function(w){ return w.kind === 'hit'; }).length;

  const cells = weeks.map(function(w){
    if (!w) return '<div class="tl-week tl-week--none" aria-hidden="true"></div>';
    let segs = '';
    for (let i = 0; i < 7; i++){
      const cls = w.current && i === w.todayIdx ? 'now' : w.current && i > w.todayIdx ? 'later' : w.days[i] && w.kind !== 'paused' ? 'on' : '';
      segs += '<i' + (cls ? ' class="' + cls + '"' : '') + '></i>';
    }
    const label = 'Week of ' + w.start.toLocaleDateString('en-US', MONTH) + ': ' + (w.kind === 'paused' ? 'paused' : w.done + ' of ' + w.goal + ' workouts' + (w.kind === 'hit' ? ', goal hit' : ''));
    return '<div class="tl-week tl-week--' + w.kind + (w.current ? ' tl-week--current' : '') + '" role="img" aria-label="' + esc(label) + '">' + segs + '</div>';
  }).join('');

  const labels = weeks.map(function(w){
    return '<span>' + (w ? w.start.toLocaleDateString('en-US', MONTH) : '') + '</span>';
  }).join('');

  const nav = '<div class="timeline__nav">' +
      IconButton({icon:'back', iconSize:16, act:'tlback', ariaLabel:'Earlier month', disabled:back >= TIMELINE_MAX_BACK}) +
      IconButton({icon:'chevron', iconSize:16, act:'tlforward', ariaLabel:'Later month', disabled:back === 0}) +
    '</div>';

  return '<section class="timeline" aria-label="Consistency, ' + esc(range) + '">' +
    '<div class="row"><div class="timeline__head"><span class="eyebrow">Consistency</span><b class="num">' + esc(range) + '</b></div>' +
    nav + '</div>' +
    '<div class="timeline__grid">' + cells + '</div>' +
    '<div class="timeline__labels num" aria-hidden="true">' + labels + '</div>' +
    '<p class="timeline__summary num">' + hits + ' of ' + real.length + ' weeks on goal</p>' +
  '</section>';
}

/* ---- WorkoutCard ---- tap to expand details; friends' workouts can be cheered */
function Detail(label, value){
  return '<div><small>' + esc(label) + '</small><b class="num">' + esc(value) + '</b></div>';
}
export function WorkoutCard(w, mine){
  if (w.manual) return ManualWorkoutCard(w);
  const person = PEOPLE[w.who], open = !!state.open[w.id], cheered = !!state.cheered[w.id];
  const count = (w.id.length * 3 + w.mins) % 5 + 1 + (cheered ? 1 : 0); /* stable sample count */

  const line = '<span><b class="num">' + w.mins + '</b> min</span>' +
    (w.km ? '<span><b class="num">' + w.km + '</b> km</span>' : '') +
    '<span><b class="num">' + w.kcal + '</b> kcal</span>';

  const more = open
    ? '<div class="workout__more">' +
        Detail('Avg heart rate', w.hr + ' bpm') +
        Detail('Duration', w.mins + ' min') +
        Detail('Calories', w.kcal + ' kcal') +
        Detail(w.km ? 'Distance' : 'Time', w.km ? w.km + ' km' : w.time) +
      '</div>'
    : '';

  const cheer = mine
    ? '<span class="workout__cheers">' + count + ' cheers</span>'
    : '<button class="' + cx('button', 'button--ghost', 'cheer-button', cheered && 'cheer-button--on') + '" type="button" data-act="cheer"' + attr('data-id', w.id) +
      ' aria-pressed="' + cheered + '" aria-label="Cheer this workout">' + icon('heart', 16) + '<span class="num">' + count + '</span></button>';

  return '<article class="' + cx('workout', open && 'workout--open') + '"' + toneAttr(person) + '>' +
    '<button class="workout__toggle" type="button" data-act="toggle"' + attr('data-id', w.id) + ' aria-expanded="' + open + '">' +
      '<div class="workout__head"><span class="workout__type">' + esc(w.type) + '</span><span class="workout__date">' + fmtDate(w.week, w.d) + ', ' + esc(w.time) + '</span></div>' +
      '<div class="workout__line">' + line + '</div>' +
      (w.note ? '<p class="workout__note">' + esc(w.note) + '</p>' : '') + more +
    '</button>' +
    '<div class="workout__foot">' + Chip({label:w.device}) +
      '<span class="workout__meta"><span class="disclosure" aria-hidden="true">' + (open ? 'Less' : 'Details') + icon('down', 16) + '</span>' + cheer + '</span>' +
    '</div></article>';
}

/* ---- ManualWorkoutCard ---- a workout you logged by hand. Only what you
   entered (type, day, duration, note), marked as manual, and deletable.
   No details panel: there is no heart rate, distance or calorie data. */
function ManualWorkoutCard(w){
  return '<article class="workout workout--manual"' + toneAttr(PEOPLE.me) + '>' +
    '<div class="workout__head"><span class="workout__type">' + esc(w.type) + '</span><span class="workout__date">' + fmtDate(w.week, w.d) + '</span></div>' +
    '<div class="workout__line"><span><b class="num">' + w.mins + '</b> min</span></div>' +
    (w.note ? '<p class="workout__note">' + esc(w.note) + '</p>' : '') +
    '<div class="workout__foot">' + Chip({label:w.device}) +
      Button({label:'Delete', variant:'text', act:'deletelog', id:w.id, ariaLabel:'Delete ' + w.type + ' on ' + fmtDate(w.week, w.d)}) +
    '</div></article>';
}
