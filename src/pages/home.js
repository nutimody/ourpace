/* Home · your week at the top, your crew's rings below. */
import {PEOPLE, CREW, TODAY_LABEL, STREAK_BEFORE_THIS_WEEK} from '../data.js';
import {anyDevice, statusOf} from '../state.js';
import {Banner, Button, Chip, PageHeader, Ring, WeekCard, toneAttr} from '../components.js';
import {cx, esc} from '../utils.js';

/* Short two-line status shown beside the ring */
const TILE_STATUS = {
  hit:    function(){ return ['Goal hit!', 'workouts']; },
  paused: function(){ return ['Paused', 'this week']; },
  behind: function(s){ return [s.text, 'workouts']; }
};

/* One friend: name, ring, status. The tile colour says how their week is going. Opens their profile. */
export function CrewTile(person){
  const s = statusOf(person.id), lines = TILE_STATUS[s.kind](s);
  return '<button class="' + cx('tile', s.kind === 'hit' && 'tile--hit', s.kind === 'paused' && 'tile--paused') + '" type="button"' + toneAttr(person) +
    ' data-go="friend-' + person.id + '" aria-label="' + esc(person.name + ', ' + s.text + '. Open workouts') + '">' +
    '<span class="tile__name">' + esc(person.name) + '</span>' +
    '<div class="tile__body"><div class="tile__ring">' + Ring(person, 64, 7, 20) + '</div>' +
    '<div class="' + cx('tile__status', s.kind === 'hit' && 'tile__status--hit') + '"><b>' + esc(lines[0]) + '</b><span>' + esc(lines[1]) + '</span></div></div>' +
    '</button>';
}

/* Weeks in a row on goal, counting this week only once it is hit */
function streakBadge(){
  const weeks = STREAK_BEFORE_THIS_WEEK + (statusOf('me').kind === 'hit' ? 1 : 0);
  return weeks > 1 ? Chip({label:weeks + '-week streak', variant:'accent-soft'}) : '';
}

export function HomePage(){
  const noDevice = anyDevice() ? '' : Banner({
    tone: '--color-selected',
    text: 'No device connected yet. Connect one and workouts appear here on their own.',
    trailing: Button({label:'Connect', variant:'accent', size:'sm', go:'devices'})
  });

  return PageHeader({eyebrow:TODAY_LABEL, title:'Your week', badge:streakBadge()}) +
    noDevice +
    WeekCard(PEOPLE.me, true) +
    '<section class="stack" aria-label="Your crew">' +
      '<div class="row"><h2 class="h2">Your crew</h2>' + Button({label:'Nudge', variant:'ghost', size:'sm', icon:'bell', go:'crew'}) + '</div>' +
      '<div class="tile-grid">' + CREW.map(function(id){ return CrewTile(PEOPLE[id]); }).join('') + '</div>' +
    '</section>';
}
