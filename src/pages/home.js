/* Home · a thin month strip, your week, then the whole circle's week in one grid. */
import {PEOPLE, CREW, DAYS, TODAY_IDX, TODAY_LABEL, STREAK_BEFORE_THIS_WEEK} from '../data.js';
import {anyDevice, statusOf, nudgeable, weekOf} from '../state.js';
import {Avatar, Banner, Button, PageHeader, Timeline, WeekCard} from '../components.js';
import {cx, esc, listNames} from '../utils.js';

/* The circle's week in one grid: a row per person (you first), a column per day.
   Ink = a workout, yellow = today, outline = still to come, dashed = paused.
   The count at the end turns green when the goal is hit. Rows open that person. */
function CircleRow(person){
  const mine = person.id === 'me', s = statusOf(person.id), w = weekOf(person.id);
  const paused = s.kind === 'paused', hit = s.kind === 'hit';
  let cells = '';
  for (let i = 0; i < 7; i++){
    const cls = paused ? 'paused' : w.days[i] ? 'on' : i === TODAY_IDX ? 'now' : i > TODAY_IDX ? 'later' : '';
    cells += '<i' + (cls ? ' class="' + cls + '"' : '') + '></i>';
  }
  const count = paused ? 'Paused' : w.done + '/' + person.goal;
  const words = paused ? 'paused this week' : w.done + ' of ' + person.goal + ' workouts' + (hit ? ', goal hit' : '');
  const name = mine ? 'You' : person.name;
  return '<button class="' + cx('circle-row', mine && 'circle-row--me', paused && 'circle-row--paused') + '" type="button" data-go="' + (mine ? 'me' : 'friend-' + person.id) + '"' +
    ' aria-label="' + esc(name + ', ' + words + '. Open workouts') + '">' +
    Avatar(person, {size:'sm'}) + '<span class="circle-row__name">' + esc(name) + '</span>' +
    '<span class="circle-row__days" aria-hidden="true">' + cells + '</span>' +
    '<span class="' + cx('circle-row__count', 'num', hit && 'circle-row__count--hit') + '" aria-hidden="true">' + esc(count) + '</span></button>';
}

export function CircleWeek(){
  const heads = DAYS.map(function(d, i){ return '<span' + (i === TODAY_IDX ? ' class="now"' : '') + '>' + d + '</span>'; }).join('');
  return '<div class="circle-grid"><div class="circle-head" aria-hidden="true"><span class="circle-head__days">' + heads + '</span></div>' +
    [].concat('me', CREW).map(function(id){ return CircleRow(PEOPLE[id]); }).join('') + '</div>';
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
    Timeline(PEOPLE.me, {compact:true, note:streakWeeks() + '-week streak'}) +
    WeekCard(PEOPLE.me, true) +
    '<section class="stack" aria-label="Your circle">' +
      '<div class="row"><h2 class="h2">Your circle</h2>' + NudgeAll() + '</div>' +
      CircleWeek() +
    '</section>';
}
