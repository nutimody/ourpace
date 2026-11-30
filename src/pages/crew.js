/* Crew · one nudge (or cheer) per friend per day. */
import {PEOPLE, CREW} from '../data.js';
import {state, statusOf, todayKey, weekOf} from '../state.js';
import {Avatar, Button, ListItem, Meter, PageHeader} from '../components.js';

function FriendRow(id){
  const p = PEOPLE[id], s = statusOf(id), w = weekOf(id);
  const hit = s.kind === 'hit', paused = s.kind === 'paused', sent = state.sent[id] === todayKey();

  /* Just the count; the button says cheer / nudge / paused */
  const subtitle = paused ? 'Paused this week' : w.done + '/' + p.goal + ' workouts';

  const label = hit ? 'Cheer' : 'Nudge';
  const trailing = paused ? Button({label:'Paused', disabled:true})
    : sent ? Button({label:'Sent', icon:'check', iconWeight:3, disabled:true})
    : Button({label:label, variant:'action', icon:hit ? 'heart' : 'bell', act:'nudge', id:id, ariaLabel:label + ' ' + p.name});

  return ListItem({tone:p.tone, leading:Avatar(p), title:p.name, subtitle:subtitle, extra:Meter(p), trailing:trailing,
    go:'friend-' + id, goLabel:'Open ' + p.name + '\u2019s page, ' + subtitle});
}

function InvitedRow(name){
  return ListItem({
    leading: Avatar({name:name}),
    title: name,
    subtitle: 'Invite sent. Waiting for them to join.',
    trailing: Button({label:'Invited', disabled:true})
  });
}

export function CrewPage(){
  return PageHeader({title:'Nudge your Crew', lead:'One gentle tap. Friends who are ahead get a cheer instead.'}) +
    '<div class="list list--ruled">' + CREW.map(FriendRow).join('') + state.invited.map(InvitedRow).join('') + '</div>' +
    '<p class="footnote">You can send each friend one nudge a day. Nudges never show who missed a goal.</p>';
}
