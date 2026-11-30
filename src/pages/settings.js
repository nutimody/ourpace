/* Settings · a menu of groups, like a phone's settings app.
   Toggles apply straight away. Rows with a chevron open a sub-page that edits
   a draft and has a Save button (Save returns here; leaving discards). */
import {PEOPLE} from '../data.js';
import {state, SHARE_FIELDS} from '../state.js';
import {Button, MenuRow, Option, Stepper, SwitchRow} from '../components.js';
import {GOAL_MIN, GOAL_MAX, goalCaption} from './onboarding.js';
import {esc} from '../utils.js';

/* ---- draft (sub-pages only) ---- */
function saved(){
  return {goal:PEOPLE.me.goal, name:PEOPLE.me.name, prefs:JSON.parse(JSON.stringify(state.prefs))};
}
export let draft = saved();
/* Called by the router when you open a sub-page from elsewhere */
export function resetDraft(){ draft = saved(); }

function perWeek(n){ return n + ' workout' + (n === 1 ? '' : 's') + ' per week'; }

function Group(title, rows){
  const id = 'set-' + title.toLowerCase().replace(/[^a-z]+/g, '-');
  return '<section class="settings-group" aria-labelledby="' + id + '"><h2 class="h2" id="' + id + '">' + esc(title) + '</h2>' +
    '<div class="card menu-list">' + rows.join('') + '</div></section>';
}

function BackToSettings(){
  return '<div class="top-bar">' + Button({label:'Settings', variant:'text', icon:'back', iconSize:24, go:'settings', ariaLabel:'Back to settings'}) + '</div>';
}
function Header(title, lead){
  return '<header class="page-header"><h1 class="h1">' + esc(title) + '</h1>' + (lead ? '<p class="muted">' + esc(lead) + '</p>' : '') + '</header>';
}
function Save(){
  return '<div class="cta-dock">' + Button({label:'Save', variant:'action', size:'lg', block:true, act:'savesettings'}) + '</div>';
}

/* ---- main menu ---- */
export function SettingsPage(){
  const p = state.prefs, me = PEOPLE.me;
  return '<header class="page-header"><span class="eyebrow">Make it yours</span><h1 class="h1">Settings</h1></header>' +
    Group('Account', [
      MenuRow({title:'Personal details', hint:'Your name', go:'settings-profile'}),
      MenuRow({title:'Privacy & sharing', hint:'What your crew sees', go:'settings-privacy'})
    ]) +
    Group('Preferences', [
      SwitchRow({title:'Workout reminders', hint:'A little push to get moving', checked:p.reminders !== 'off', toggle:'reminders'}),
      SwitchRow({title:'Crew nudges', hint:'Let your friends nudge you', checked:p.allowNudges, toggle:'allowNudges'}),
      MenuRow({title:'Weekly goal', hint:perWeek(me.goal), go:'settings-goal'})
    ]) +
    Group('Support', [
      MenuRow({title:'Help & support', go:'settings-help'}),
      MenuRow({title:'About & legal', go:'settings-about'})
    ]);
}

/* ---- sub-pages ---- */
export function SettingsProfilePage(){
  return BackToSettings() + Header('Personal details') +
    '<section class="settings-group"><h2 class="h2"><label for="set-name">Your name</label></h2>' +
    '<input id="set-name" class="input input--compact" type="text" value="' + esc(draft.name) + '" maxlength="20" autocomplete="given-name"></section>' +
    Save();
}

export function SettingsPrivacyPage(){
  return BackToSettings() + Header('Privacy & sharing', 'Choose which stats your crew sees on your workouts.') +
    '<section class="settings-group" aria-labelledby="set-share"><h2 class="h2" id="set-share">Share in workouts</h2>' +
    '<div class="card option-list" role="group" aria-labelledby="set-share">' +
    SHARE_FIELDS.map(function(f){ return Option({label:f.label, checked:draft.prefs.share[f.id], pref:'share.' + f.id}); }).join('') +
    '</div></section>' + Save();
}

export function SettingsGoalPage(){
  return BackToSettings() + Header('Weekly goal') +
    '<div class="card settings-goal">' +
      Stepper({value:draft.goal, min:GOAL_MIN, max:GOAL_MAX, minusAct:'setgoalminus', plusAct:'setgoalplus',
        minusLabel:'Fewer workouts a week', plusLabel:'More workouts a week'}) +
      '<p class="caption muted" aria-live="polite">' + perWeek(draft.goal) + '. ' + esc(goalCaption(draft.goal)) + '.</p>' +
    '</div>' + Save();
}

function QA(q, a){ return '<div class="faq"><h3 class="faq__q">' + esc(q) + '</h3><p class="faq__a muted">' + esc(a) + '</p></div>'; }

export function SettingsHelpPage(){
  return BackToSettings() + Header('Help & support') +
    '<div class="card faq-list">' +
      QA('How do my workouts get here?', 'Connect a device on the Devices tab. Workouts it records show up in your week on their own.') +
      QA('My watch missed a workout.', 'Use + Log on your profile to add it by hand. It counts toward your goal.') +
      QA('What does a nudge do?', 'It sends a friend one gentle reminder, at most once a day. It never says who missed a goal.') +
      QA('Taking a break?', 'Pause your week from your profile. Your goal and nudges switch off until you resume.') +
    '</div>';
}

export function SettingsAboutPage(){
  return BackToSettings() + Header('About & legal') +
    '<div class="card faq-list">' +
      QA('Crew Week', 'A prototype for staying active with friends. Version 0.1.') +
      QA('Your data', 'Everything you change is saved in this browser only. Nothing is sent anywhere.') +
      QA('Photos', 'Profile photos in this demo are sample portraits.') +
    '</div>';
}
