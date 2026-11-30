/* Settings · a bottom sheet opened from your profile.
   Edits a draft; nothing changes until Save, so Cancel or Escape discards. */
import {PEOPLE} from '../data.js';
import {Button, Stepper} from '../components.js';
import {GOAL_MIN, GOAL_MAX, goalCaption} from './onboarding.js';
import {esc} from '../utils.js';

export const draft = {goal:PEOPLE.me.goal, name:PEOPLE.me.name};

/* Start a fresh draft from the saved values */
export function resetDraft(){
  draft.goal = PEOPLE.me.goal;
  draft.name = PEOPLE.me.name;
}

export function SettingsSheet(){
  return '<h2 class="h2" id="sheet-title">Settings</h2>' +
    '<div class="field"><label id="settings-goal-label">Workouts per week</label>' +
      '<div role="group" aria-labelledby="settings-goal-label">' +
        Stepper({value:draft.goal, min:GOAL_MIN, max:GOAL_MAX, minusAct:'settingsgoalminus', plusAct:'settingsgoalplus',
          minusLabel:'Fewer workouts a week', plusLabel:'More workouts a week'}) +
      '</div>' +
      '<p class="caption muted">' + esc(goalCaption(draft.goal)) + '. Changes count from this week.</p></div>' +
    '<div class="field"><label for="settings-name">Your name</label>' +
      '<input id="settings-name" class="input input--compact" type="text" value="' + esc(draft.name) + '" maxlength="20" autocomplete="given-name"></div>' +
    '<div class="sheet__actions">' +
      Button({label:'Save', variant:'accent', act:'settingssave'}) +
      Button({label:'Cancel', variant:'ghost', act:'close'}) +
    '</div>';
}
