/* Crew · one nudge (or cheer) per friend per day. */
import {PEOPLE, CREW} from '../data.js';
import {state, statusOf, todayKey, weekOf} from '../state.js';
import {Avatar, Button, ListItem, PageHeader, Status} from '../components.js';

function FriendRow(id){
  const p = PEOPLE[id], s = statusOf(id), w = weekOf(id);
  const hit = s.kind === 'hit', paused = s.kind === 'paused', sent = state.sent[id] === todayKey();
  const act = hit ? 'cheerfriend' : 'nudge';

  const subtitle = paused ? 'Paused this week. No nudges.'
    : hit ? 'Hit ' + p.goal + ' of ' + p.goal + ' this week'
    : w.done + ' of ' + p.goal + ' done, ' + (p.goal - w.done) + ' to go';

  /* One accent element per screen: these row actions are secondary buttons. */
  const trailing = paused ? Status({kind:'paused', text:'Paused'})
    : sent ? Status({kind:'sent', text:hit ? 'Cheer sent' : 'Nudge sent', focusKey:act + ':' + id})
    : Button({label:hit ? 'Cheer' : 'Nudge', icon:hit ? 'heart' : 'bell', act:act, id:id, ariaLabel:(hit ? 'Cheer ' : 'Nudge ') + p.name});

  return ListItem({leading:Avatar(p), title:p.name, subtitle:subtitle, trailing:trailing});
}

function InvitedRow(name){
  return ListItem({
    leading: Avatar({name:name}, {pending:true}),
    title: name,
    subtitle: 'Invite sent. Waiting for them to join.',
    trailing: Status({kind:'invited', text:'Invited'})
  });
}

export function CrewPage(){
  return PageHeader({title:'Nudge your Crew', lead:'One gentle tap. Friends who are ahead get a cheer instead.'}) +
    '<ul class="list">' + CREW.map(FriendRow).join('') + state.invited.map(InvitedRow).join('') + '</ul>' +
    '<p class="caption">You can send each friend one nudge a day. Nudges never show who missed a goal.</p>';
}
