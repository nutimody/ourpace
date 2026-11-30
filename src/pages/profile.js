/* Profile · a person's week and workout feed. Serves both "Me" and a friend. */
import {PEOPLE, WORKOUTS} from '../data.js';
import {statusOf, weekOf} from '../state.js';
import {Avatar, Banner, Button, IconButton, Timeline, WeekCard, WorkoutCard, toneAttr} from '../components.js';
import {esc} from '../utils.js';

function WeekGroup(pid, week, mine){
  const list = WORKOUTS
    .filter(function(w){ return w.who === pid && w.week === week; })
    .sort(function(a, b){ return b.d - a.d; });
  if (!list.length) return '';
  return '<div class="section-label">' + (week === 'this' ? 'This week' : 'Last week') + '</div>' +
    '<div class="feed">' + list.map(function(w){ return WorkoutCard(w, mine); }).join('') + '</div>';
}

export function ProfilePage(pid){
  const p = PEOPLE[pid], mine = pid === 'me', s = statusOf(pid), hit = s.kind === 'hit';

  const back = mine ? '' :
    '<div class="top-bar">' + Button({label:'Home', variant:'text', icon:'back', iconSize:24, go:'home', ariaLabel:'Back to home'}) + '</div>';

  const identity = '<header class="identity"' + toneAttr(p) + '>' + Avatar(p, {size:'lg'}) +
    '<div class="identity__meta"><h1 class="h1">' + esc(p.name) + '</h1>' +
    '<span class="muted">' + 'Goal: ' + p.goal + ' workouts a week · ' + esc(p.device) + '</span></div>' +
    (mine ? IconButton({icon:'settings', iconSize:16, go:'settings', ariaLabel:'Settings'}) : '') + '</header>';

  const pausedBanner = (p.paused && !mine)
    ? Banner({inactive:true, text:'Paused this week. ' + p.name + ' is taking a break, so no goal and no nudges until they are back.'})
    : '';

  const tools = mine
    ? '<div class="button-row">' +
        Button({label:p.paused ? 'Resume my week' : 'Pause my week', variant:p.paused ? 'action' : 'ghost', act:'pausetoggle'})   /* Resume is the primary CTA while paused */ +
        Button({label:'Replay setup', variant:'ghost', act:'replay'}) +
      '</div>'
    : '';

  const empty = (weekOf(pid).done === 0 && !p.paused) ? '<p class="muted">No workouts yet this week.</p>' : '';

  const cta = (mine || s.kind === 'paused') ? '' :
    '<div class="cta-dock">' + Button({
      label: (hit ? 'Cheer ' : 'Nudge ') + p.name,
      variant: 'action', size: 'lg', block: true,
      icon: hit ? 'heart' : 'bell', iconSize: 16,
      act: hit ? 'cheerfriend' : 'nudge', id: pid
    }) + '</div>';

  return back + identity + pausedBanner + WeekCard(p, mine) + (mine ? Timeline(p) : '') + tools + empty +
    '<section class="stack stack--lg" aria-label="Workouts">' +
      (mine
        ? '<div class="row"><h2 class="h2">Your workouts</h2>' + Button({label:'Log', variant:'ghost', icon:'plus', go:'log', ariaLabel:'Log a workout'}) + '</div>'
        : '<h2 class="h2">Workouts</h2>') +
      WeekGroup(pid, 'this', mine) + WeekGroup(pid, 'last', mine) +
    '</section>' + cta;
}
