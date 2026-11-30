/* Home · your week at the top, your crew's rings below. */
import {PEOPLE, CREW, TODAY_LABEL} from '../data.js';
import {anyDevice, statusOf} from '../state.js';
import {Avatar, Banner, Button, PageHeader, Ring, WeekCard, toneAttr} from '../components.js';
import {cx, esc} from '../utils.js';

/* One friend: avatar, ring, status. Opens their profile. */
export function CrewTile(person){
  const s = statusOf(person.id);
  return '<button class="tile" type="button"' + toneAttr(person) + ' data-go="friend-' + person.id + '" aria-label="' + esc(person.name + ', ' + s.text + '. Open workouts') + '">' +
    '<div class="tile__top">' + Avatar(person) + '<span class="tile__name">' + esc(person.name) + '</span></div>' +
    '<div class="tile__ring">' + Ring(person, 84, 9, 26) + '</div>' +
    '<div class="' + cx('tile__status', s.kind === 'hit' && 'tile__status--hit') + '">' + s.text + '</div>' +
    '</button>';
}

export function HomePage(){
  const noDevice = anyDevice() ? '' : Banner({
    tone: '--color-accent',
    text: 'No device connected yet. Connect one and workouts appear here on their own.',
    trailing: Button({label:'Connect', variant:'accent', size:'sm', go:'devices'})
  });

  return PageHeader({eyebrow:TODAY_LABEL, title:'Your week'}) +
    noDevice +
    WeekCard(PEOPLE.me, true) +
    '<section class="stack" aria-label="Your crew">' +
      '<div class="row"><h2 class="h2">Your crew</h2>' + Button({label:'Nudge', variant:'ghost', size:'sm', icon:'bell', go:'crew'}) + '</div>' +
      '<div class="tile-grid">' + CREW.map(function(id){ return CrewTile(PEOPLE[id]); }).join('') + '</div>' +
    '</section>';
}
