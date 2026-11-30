/* Log a workout · its own page, opened from "+ Log" on your profile.
   For workouts your devices missed. This week only, and only the basics you
   can know without a device: type, day, duration and an optional note. */
import {DAYS, TODAY_IDX, WEEK_YEAR, WEEK_MONTH, WEEK_START_DAY} from '../data.js';
import {Button, Option} from '../components.js';
import {esc} from '../utils.js';

export const LOG_TYPES = ['Run', 'Walk', 'Cycle', 'Strength', 'Yoga', 'Other'];
export const LOG_MAX_MINS = 600;

export let logDraft = fresh();
function fresh(){ return {type:'Run', d:TODAY_IDX, mins:'30', note:''}; }
/* Called by the router when you arrive on this page */
export function resetLogDraft(){ logDraft = fresh(); }

function dayLabel(i){
  const date = new Date(WEEK_YEAR, WEEK_MONTH, WEEK_START_DAY.this + i);
  return (i === TODAY_IDX ? 'Today, ' : '') + date.toLocaleDateString('en-US', {weekday:'long', month:'short', day:'numeric'});
}

export function LogPage(){
  const back = '<div class="top-bar">' + Button({label:'Me', variant:'text', icon:'back', iconSize:24, go:'me', ariaLabel:'Back to your profile'}) + '</div>';

  const type = '<section class="settings-group" aria-labelledby="log-type"><h2 class="h2" id="log-type">Activity</h2>' +
    '<div class="card option-list" role="radiogroup" aria-labelledby="log-type">' +
    LOG_TYPES.map(function(t){ return Option({type:'radio', name:'log-type', value:t, label:t, checked:logDraft.type === t, pref:'log.type'}); }).join('') +
    '</div></section>';

  let days = '';
  for (let i = 0; i <= TODAY_IDX; i++){
    days += '<option value="' + i + '"' + (logDraft.d === i ? ' selected' : '') + '>' + esc(dayLabel(i)) + '</option>';
  }
  const day = '<section class="settings-group"><h2 class="h2"><label for="log-day">Day</label></h2>' +
    '<select id="log-day" class="input input--compact">' + days + '</select></section>';

  const mins = '<section class="settings-group"><h2 class="h2"><label for="log-mins">Duration (minutes)</label></h2>' +
    '<input id="log-mins" class="input input--compact" type="number" inputmode="numeric" min="1" max="' + LOG_MAX_MINS + '" step="1" value="' + esc(logDraft.mins) + '" aria-describedby="log-mins-error">' +
    '<p class="field-error" id="log-mins-error" role="alert" hidden></p></section>';

  const note = '<section class="settings-group"><h2 class="h2"><label for="log-note">Note <span class="muted">(optional)</span></label></h2>' +
    '<input id="log-note" class="input input--compact" type="text" maxlength="60" value="' + esc(logDraft.note) + '" placeholder="How did it go?"></section>';

  const save = '<div class="cta-dock">' + Button({label:'Save workout', variant:'action', size:'lg', block:true, act:'savelog'}) + '</div>';

  return back + '<header class="page-header"><h1 class="h1">Log a workout</h1>' +
    '<p class="muted">For workouts your devices missed. It counts toward your goal and shows as logged manually.</p></header>' +
    type + day + mins + note + save;
}
