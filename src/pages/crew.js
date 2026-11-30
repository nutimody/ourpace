/* Crew · one nudge (or cheer) per friend per day. */
import {PEOPLE, CREW} from '../data.js';
import {state, statusOf, todayKey, weekOf} from '../state.js';
import {Avatar, Button, ListItem, PageHeader} from '../components.js';

function FriendRow(id){
  const p = PEOPLE[id], s = statusOf(id), w = weekOf(id);
  const hit = s.kind === 'hit', paused = s.kind === 'paused', sent = state.sent[id] === todayKey();

  const subtitle = paused ? 'Paused this week. No nudges.'
    : hit ? 'Hit ' + p.goal + ' of ' + p.goal + ' this week'
    : w.done + ' of ' + p.goal + ' done, ' + (p.goal - w.done) + ' to go';

  const label = hit ? 'Cheer' : 'Nudge';
  const trailing = paused ? Button({label:'Paused', disabled:true})
    : sent ? Button({label:'Sent', icon:'check', iconWeight:3, disabled:true})
    : Button({label:label, variant:'accent', icon:hit ? 'heart' : 'bell', act:'nudge', id:id, ariaLabel:label + ' ' + p.name});

  return ListItem({tone:p.tone, leading:Avatar(p), title:p.name, subtitle:subtitle, trailing:trailing});
}

function InvitedRow(name){
  return ListItem({
    tone: '--color-text-muted',
    leading: Avatar({name:name}),
    title: name,
    subtitle: 'Invite sent. Waiting for them to join.',
    trailing: Button({label:'Invited', disabled:true})
  });
}

export function CrewPage(){
  return PageHeader({title:'Nudge your Crew', lead:'One gentle tap. Friends who are ahead get a cheer instead.'}) +
    '<div class="list">' + CREW.map(FriendRow).join('') + state.invited.map(InvitedRow).join('') + '</div>' +
    '<p class="footnote">You can send each friend one nudge a day. Nudges never show who missed a goal.</p>';
}
