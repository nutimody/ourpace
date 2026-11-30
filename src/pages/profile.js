/* Profile · a person's week and workout feed. Serves both "Me" and a friend. */
import {PEOPLE, WORKOUTS} from '../data.js';
import {state, statusOf, todayKey, weekOf} from '../state.js';
import {Avatar, Banner, Button, Status, WeekCard, WorkoutCard} from '../components.js';
import {esc} from '../utils.js';

function WeekGroup(pid, week, mine){
  const list = WORKOUTS
    .filter(function(w){ return w.who === pid && w.week === week; })
    .sort(function(a, b){ return b.d - a.d; });
  if (!list.length) return '';
  return '<section class="stack" aria-label="' + (week === 'this' ? 'This week' : 'Last week') + '">' +
    '<h3 class="h3">' + (week === 'this' ? 'This week' : 'Last week') + '</h3>' +
    '<div class="feed">' + list.map(function(w){ return WorkoutCard(w, mine); }).join('') + '</div></section>';
}

export function ProfilePage(pid){
  const p = PEOPLE[pid], mine = pid === 'me', s = statusOf(pid), hit = s.kind === 'hit';

  const back = mine ? '' : '<div>' + Button({label:'Home', icon:'back', href:'#home', ariaLabel:'Back to home'}) + '</div>';

  const identity = '<header class="identity">' + Avatar(p, {size:'lg'}) +
    '<div class="identity__meta"><h1 class="h1 name">' + esc(p.name) + '</h1>' +
    '<p>' + (mine ? 'Your profile · ' : '') + 'Goal: ' + p.goal + ' workouts a week · ' + esc(p.device) + '</p></div></header>';

  const pausedBanner = (p.paused && !mine)
    ? Banner({muted:true, icon:'pause', text:'Paused this week. ' + p.name + ' is taking a break, so no goal and no nudges until they are back.'})
    : '';

  const tools = mine
    ? '<div class="button-row">' +
        Button({label:p.paused ? 'Resume week' : 'Pause week', icon:p.paused ? 'plus' : 'pause', act:'pausetoggle'}) +
        Button({label:'Replay setup', act:'replay'}) +
      '</div>'
    : '';

  const empty = (weekOf(pid).done === 0 && !p.paused) ? '<p>No workouts yet this week.</p>' : '';

  /* The screen's one accent element */
  const act = hit ? 'cheerfriend' : 'nudge';
  const sent = state.sent[pid] === todayKey();
  const cta = (mine || s.kind === 'paused') ? '' :
    '<div class="' + (sent ? 'cta-dock cta-dock--static' : 'cta-dock') + '">' + (sent
      ? Status({kind:'sent', text:(hit ? 'Cheer sent to ' : 'Nudge sent to ') + p.name, focusKey:act + ':' + pid})
      : Button({label:(hit ? 'Cheer ' : 'Nudge ') + p.name, variant:'accent', block:true, icon:hit ? 'heart' : 'bell', act:act, id:pid})) +
    '</div>';

  return back + identity + pausedBanner + WeekCard(p, mine) + tools + empty +
    '<section class="stack" aria-labelledby="workouts-heading"><h2 class="h2" id="workouts-heading">' + (mine ? 'Your workouts' : 'Workouts') + '</h2>' +
      WeekGroup(pid, 'this', mine) + WeekGroup(pid, 'last', mine) +
    '</section>' + cta;
}
