/* Home · your streak and timeline, this week, then your crew as ruled rows. */
import {PEOPLE, CREW, TODAY_LABEL, STREAK_BEFORE_THIS_WEEK} from '../data.js';
import {anyDevice, statusOf, nudgeable, weekOf} from '../state.js';
import {Avatar, Banner, Button, Meter, PageHeader, Streak, Timeline, WeekCard, toneAttr} from '../components.js';
import {cx, esc, listNames} from '../utils.js';

/* One friend, one ruled row: photo, name, the week in words, the last five weeks as bars. Opens their page. */
export function CrewRow(person){
  const s = statusOf(person.id), w = weekOf(person.id);
  const words = s.kind === 'paused' ? 'Paused this week' : s.kind === 'hit' ? w.done + '/' + person.goal + ' · Goal hit' : w.done + '/' + person.goal + ' · ' + s.text;
  return '<button class="' + cx('crew-row', s.kind === 'paused' && 'crew-row--paused') + '" type="button"' + toneAttr(person) +
    ' data-go="friend-' + person.id + '" aria-label="' + esc(person.name + ', ' + words + '. Open workouts') + '">' +
    Avatar(person) +
    '<span class="crew-row__body"><span class="crew-row__name">' + esc(person.name) + '</span><span class="crew-row__status num">' + esc(words) + '</span></span>' +
    Meter(person) + '</button>';
}

/* Weeks in a row on goal, counting this week only once it is hit */
function streakWeeks(){
  return STREAK_BEFORE_THIS_WEEK + (statusOf('me').kind === 'hit' ? 1 : 0);
}

/* One tap nudges every friend who is behind and not nudged today.
   Once nobody is left, it settles into a disabled "Nudged". */
function NudgeAll(){
  const ids = nudgeable();
  return ids.length
    ? Button({label:'Nudge', variant:'ghost', icon:'bell', act:'nudgeall',
        ariaLabel:'Nudge ' + listNames(ids.map(function(id){ return PEOPLE[id].name; }))})
    : Button({label:'Nudged', icon:'check', iconWeight:3, disabled:true, ariaLabel:'Everyone who can be nudged has been'});
}

export function HomePage(){
  const noDevice = anyDevice() ? '' : Banner({
    text: 'No device connected yet. Connect one and workouts appear here on their own.',
    trailing: Button({label:'Connect', variant:'action', go:'devices'})
  });

  return PageHeader({eyebrow:TODAY_LABEL, title:'Your week'}) +
    noDevice +
    Streak(streakWeeks()) +
    Timeline(PEOPLE.me) +
    WeekCard(PEOPLE.me, true) +
    '<section class="stack" aria-label="Your crew">' +
      '<div class="row"><h2 class="h2">Your crew</h2>' + NudgeAll() + '</div>' +
      '<div class="crew-list">' + CREW.map(function(id){ return CrewRow(PEOPLE[id]); }).join('') + '</div>' +
    '</section>';
}
