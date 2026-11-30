/* Settings · its own page, opened from the gear on your profile.
   Every change applies and saves straight away (no Save button). Checkbox
   and radio changes only touch what they affect, so focus never jumps. */
import {PEOPLE, WORKOUTS} from '../data.js';
import {state, SHARE_FIELDS} from '../state.js';
import {Button, Option, Stepper} from '../components.js';
import {GOAL_MIN, GOAL_MAX, goalCaption} from './onboarding.js';
import {esc} from '../utils.js';

const REMINDERS = [
  {value:'off',    label:'Off'},
  {value:'behind', label:'When I am behind', hint:'A nudge from us if your week needs it'},
  {value:'daily',  label:'Every day',        hint:'One reminder each morning'}
];

/* One of your own workouts, shown the way your crew would see it */
const SAMPLE = WORKOUTS.filter(function(w){ return w.who === 'me' && w.km; })[0];

export function sharePreview(share){
  const w = SAMPLE, parts = [];
  if (share.mins) parts.push(w.mins + ' min');
  if (share.km && w.km) parts.push(w.km + ' km');
  if (share.kcal) parts.push(w.kcal + ' kcal');
  if (share.hr) parts.push(w.hr + ' bpm avg');
  if (share.time) parts.push(w.time);
  let text = w.type + (parts.length ? ' · ' + parts.join(' · ') : '');
  if (share.note && w.note) text += ' \u201c' + w.note + '\u201d';
  return 'Your crew sees: <b>' + esc(text) + '</b>';
}

function Group(id, title, body, role){
  return '<section class="settings-group" aria-labelledby="' + id + '"><h2 class="h2" id="' + id + '">' + title + '</h2>' +
    '<div class="card option-list" role="' + (role || 'group') + '" aria-labelledby="' + id + '">' + body + '</div></section>';
}

export function SettingsPage(){
  const p = state.prefs, me = PEOPLE.me;

  const back = '<div class="top-bar">' + Button({label:'Me', variant:'text', icon:'back', iconSize:24, go:'me', ariaLabel:'Back to your profile'}) + '</div>';

  const goal = '<section class="settings-group" aria-labelledby="set-goal"><h2 class="h2" id="set-goal">Weekly goal</h2>' +
    '<div class="card settings-goal">' +
      Stepper({value:me.goal, min:GOAL_MIN, max:GOAL_MAX, minusAct:'setgoalminus', plusAct:'setgoalplus',
        minusLabel:'Fewer workouts a week', plusLabel:'More workouts a week'}) +
      '<p class="caption muted" aria-live="polite">' + me.goal + ' workout' + (me.goal === 1 ? '' : 's') + ' a week. ' + esc(goalCaption(me.goal)) + '.</p>' +
    '</div></section>';

  const name = '<section class="settings-group"><h2 class="h2"><label for="set-name">Your name</label></h2>' +
    '<input id="set-name" class="input input--compact" type="text" value="' + esc(me.name) + '" maxlength="20" autocomplete="given-name"></section>';

  const reminders = Group('set-reminders', 'Reminders', REMINDERS.map(function(r){
    return Option({type:'radio', name:'reminders', value:r.value, label:r.label, hint:r.hint, checked:p.reminders === r.value, pref:'reminders'});
  }).join(''), 'radiogroup');

  const nudges = Group('set-nudges', 'Nudges', [
    Option({label:'Let my crew nudge me', hint:'Friends can send one gentle nudge a day', checked:p.allowNudges, pref:'allowNudges'}),
    Option({label:'Tell me when a friend hits their goal', hint:'So you can cheer them on', checked:p.friendGoalAlerts, pref:'friendGoalAlerts'})
  ].join(''));

  const share = Group('set-share', 'Share in workouts', SHARE_FIELDS.map(function(f){
    return Option({label:f.label, checked:p.share[f.id], pref:'share.' + f.id});
  }).join('')) +
    '<p class="footnote settings-preview" id="share-preview" aria-live="polite">' + sharePreview(p.share) + '</p>';

  return back + '<header class="page-header"><h1 class="h1">Settings</h1><p class="muted">Changes save as you make them.</p></header>' +
    goal + name + reminders + nudges + share;
}
