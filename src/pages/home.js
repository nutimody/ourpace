/* Home · your week at the top, your crew's rings below. */
import {PEOPLE, CREW, TODAY_LABEL} from '../data.js';
import {anyDevice, statusOf, weekOf} from '../state.js';
import {Avatar, Banner, Button, PageHeader, Ring, Status, WeekCard} from '../components.js';
import {esc} from '../utils.js';

/* One friend: avatar, ring, status. A tappable card that links to their profile. */
export function CrewTile(person){
  const s = statusOf(person.id);
  const w = weekOf(person.id);
  /* The link's name comes from its visible text: "Maya, 4 of 4 workouts this week, Goal hit" */
  return '<li><a class="card card--tappable tile" href="#friend-' + person.id + '">' +
    '<span class="tile__top">' + Avatar(person) + '<span class="h3 name">' + esc(person.name) + '</span></span>' +
    Ring(person, 'sm', {decorative:true}) + '<span class="sr-only">, ' + w.done + ' of ' + person.goal + ' workouts this week,</span>' + Status(s) +
    '</a></li>';
}

export function HomePage(){
  const noDevice = anyDevice() ? '' : Banner({
    icon: 'devices',
    text: 'No device connected yet. Connect one and your workouts show up here on their own.',
    trailing: Button({label:'Connect', variant:'primary', href:'#devices'})
  });

  return PageHeader({eyebrow:TODAY_LABEL, title:'Your week'}) +
    noDevice +
    WeekCard(PEOPLE.me, true) +
    '<section class="stack" aria-labelledby="crew-heading">' +
      '<div class="row"><h2 class="h2" id="crew-heading">Your crew</h2>' + Button({label:'Nudge your crew', variant:'accent', icon:'bell', href:'#crew'}) + '</div>' +
      '<ul class="tile-grid">' + CREW.map(function(id){ return CrewTile(PEOPLE[id]); }).join('') + '</ul>' +
    '</section>';
}
