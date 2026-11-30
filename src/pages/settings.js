/* Settings · its own page, opened from the gear on your profile.
   Edits go into a draft. Save applies them and returns to your profile;
   leaving any other way discards them. Checkbox, radio and text edits only
   touch what they affect (no re-render), so focus never jumps. */
import {PEOPLE} from '../data.js';
import {state, SHARE_FIELDS} from '../state.js';
import {Button, Option, Stepper} from '../components.js';
import {GOAL_MIN, GOAL_MAX, goalCaption} from './onboarding.js';
import {esc} from '../utils.js';

const REMINDERS = [
  {value:'off',    label:'Off'},
  {value:'behind', label:'When I\u2019m behind'},
  {value:'daily',  label:'Daily'}
];

/* ---- draft ---- */
function saved(){
  return {goal:PEOPLE.me.goal, name:PEOPLE.me.name, prefs:JSON.parse(JSON.stringify(state.prefs))};
}
export let draft = saved();

/* Called by the router when you arrive on Settings from another page */
export function resetDraft(){ draft = saved(); }

export function isDirty(){ return JSON.stringify(draft) !== JSON.stringify(saved()); }

/* ---- page ---- */
function Group(id, title, body, role){
  return '<section class="settings-group" aria-labelledby="' + id + '"><h2 class="h2" id="' + id + '">' + title + '</h2>' +
    '<div class="card option-list" role="' + (role || 'group') + '" aria-labelledby="' + id + '">' + body + '</div></section>';
}

export function SettingsPage(){
  const p = draft.prefs;

  const back = '<div class="top-bar">' + Button({label:'Me', variant:'text', icon:'back', iconSize:24, go:'me', ariaLabel:'Back to your profile'}) + '</div>';

  const goal = '<section class="settings-group" aria-labelledby="set-goal"><h2 class="h2" id="set-goal">Weekly goal</h2>' +
    '<div class="card settings-goal">' +
      Stepper({value:draft.goal, min:GOAL_MIN, max:GOAL_MAX, minusAct:'setgoalminus', plusAct:'setgoalplus',
        minusLabel:'Fewer workouts a week', plusLabel:'More workouts a week'}) +
      '<p class="caption muted" aria-live="polite">' + draft.goal + ' workout' + (draft.goal === 1 ? '' : 's') + ' a week. ' + esc(goalCaption(draft.goal)) + '.</p>' +
    '</div></section>';

  const name = '<section class="settings-group"><h2 class="h2"><label for="set-name">Your name</label></h2>' +
    '<input id="set-name" class="input input--compact" type="text" value="' + esc(draft.name) + '" maxlength="20" autocomplete="given-name"></section>';

  /* Daily reveals a time field right under it */
  const time = '<div class="option-extra" id="reminder-time-row"' + (p.reminders === 'daily' ? '' : ' hidden') + '>' +
    '<label for="set-reminder-time">Time</label>' +
    '<input id="set-reminder-time" class="input input--compact option-extra__input" type="time" value="' + esc(p.reminderTime) + '"></div>';
  const reminders = Group('set-reminders', 'Reminders', REMINDERS.map(function(r){
    return Option({type:'radio', name:'reminders', value:r.value, label:r.label, checked:p.reminders === r.value, pref:'reminders'});
  }).join('') + time, 'radiogroup');

  const nudges = Group('set-nudges', 'Nudges', [
    Option({label:'Let my crew nudge me', hint:'Friends can send one gentle nudge a day', checked:p.allowNudges, pref:'allowNudges'}),
    Option({label:'Tell me when a friend hits their goal', hint:'So you can cheer them on', checked:p.friendGoalAlerts, pref:'friendGoalAlerts'})
  ].join(''));

  const share = Group('set-share', 'Share in workouts', SHARE_FIELDS.map(function(f){
    return Option({label:f.label, checked:p.share[f.id], pref:'share.' + f.id});
  }).join(''));

  const save = '<div class="cta-dock">' + Button({label:'Save', variant:'accent', block:true, act:'savesettings', disabled:!isDirty()}) + '</div>';

  return back + '<header class="page-header"><h1 class="h1">Settings</h1></header>' +
    goal + name + reminders + nudges + share + save;
}
