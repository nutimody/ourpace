/* Home · a short note on your week, then the whole circle's week in one grid. Your weekly card and month live on your profile. */
import {PEOPLE, CREW, DAYS, TODAY_IDX, TODAY_LABEL} from '../data.js';
import {anyDevice, statusOf, nudgeable, weekOf} from '../state.js';
import {Avatar, Banner, Button, WeekNote} from '../components.js';
import {cx, esc, listNames} from '../utils.js';

/* The circle's week in one grid: a row per person (you first), a column per day.
   Ink = a workout, outline = still to come, dashed = paused. Yellow marks today once,
   on the column header, and on your own empty cell (your move).
   The count at the end turns green when the goal is hit. Rows open that person. */
function CircleRow(person){
  const mine = person.id === 'me', s = statusOf(person.id), w = weekOf(person.id);
  const paused = s.kind === 'paused', hit = s.kind === 'hit';
  let cells = '';
  for (let i = 0; i < 7; i++){
    const cls = paused ? 'paused' : w.days[i] ? 'on' : mine && i === TODAY_IDX ? 'now' : i > TODAY_IDX ? 'later' : '';
    cells += '<i' + (cls ? ' class="' + cls + '"' : '') + '></i>';
  }
  const count = paused ? 'Paused' : w.done + '/' + person.goal;
  const words = paused ? 'paused this week' : w.done + ' of ' + person.goal + ' workouts' + (hit ? ', goal hit' : '');
  const name = mine ? 'You' : person.name;
  return '<button class="' + cx('circle-row', mine && 'circle-row--me', paused && 'circle-row--paused') + '" type="button" data-go="' + (mine ? 'me' : 'friend-' + person.id) + '"' +
    ' aria-label="' + esc(name + ', ' + words + '. Open workouts') + '">' +
    Avatar(person, {size:'sm'}) + '<span class="circle-row__name">' + esc(name) + '</span>' +
    '<span class="circle-row__days" aria-hidden="true">' + cells + '</span>' +
    '<span class="circle-row__count num" aria-hidden="true">' + (hit ? '<b class="circle-row__hit">' + esc(count) + '</b>' : esc(count)) + '</span></button>';
}

export function CircleWeek(){
  const heads = DAYS.map(function(d, i){ return '<span' + (i === TODAY_IDX ? ' class="now"' : '') + '>' + d + '</span>'; }).join('');
  return '<div class="circle-grid"><div class="circle-head" aria-hidden="true"><span class="circle-head__days">' + heads + '</span></div>' +
    [].concat('me', CREW).map(function(id){ return CircleRow(PEOPLE[id]); }).join('') + '</div>';
}

/* One tap nudges every friend who is behind and not nudged today. Docked at the
   bottom, in thumb reach, and names who it will nudge. Once nobody is left, it
   settles into a disabled "Nudged". */
function NudgeAll(){
  const ids = nudgeable(), names = ids.map(function(id){ return PEOPLE[id].name; });
  const who = names.length > 3 ? names.length + ' friends' : listNames(names);
  return '<div class="cta-dock">' + (ids.length
    ? Button({label:'Nudge ' + who, variant:'action', size:'lg', block:true, icon:'bell', act:'nudgeall', ariaLabel:'Nudge ' + listNames(names)})
    : Button({label:'Nudged', size:'lg', block:true, icon:'check', iconWeight:3, disabled:true, ariaLabel:'Everyone who can be nudged has been'})) + '</div>';
}

export function HomePage(){
  const noDevice = anyDevice() ? '' : Banner({
    text: 'No device connected yet. Connect one and workouts appear here on their own.',
    trailing: Button({label:'Connect', variant:'action', go:'devices'})
  });

  return '<header class="page-header"><span class="eyebrow">' + esc(TODAY_LABEL) + '</span><h1 class="h1">Your week</h1></header>' +
    noDevice +
    WeekNote(PEOPLE.me) +
    '<section class="stack" aria-label="Your circle">' +
      '<h2 class="h2">Your circle</h2>' +
      CircleWeek() +
    '</section>' +
    NudgeAll();
}
