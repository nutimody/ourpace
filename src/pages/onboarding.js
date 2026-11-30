/* Onboarding · five steps: name, goal, devices, invites, recap. */
import {PEOPLE, DEVICE_LIST} from '../data.js';
import {state, anyDevice, connectedDevices} from '../state.js';
import {Avatar, Button, Chip, DeviceRow, ProgressBar, Ring, Stepper} from '../components.js';
import {icon} from '../icons.js';
import {esc} from '../utils.js';

export const STEPS = 5;
export const GOAL_MIN = 1;
export const GOAL_MAX = 7;

/* Draft answers. Only written to PEOPLE.me when the flow finishes. */
export const ob = {step:0, goal:PEOPLE.me.goal, name:PEOPLE.me.name, invite:'', photo:null};   /* photo: data URL picked here */

export function resetOnboarding(){
  ob.step = 0;
  ob.goal = PEOPLE.me.goal;
  ob.name = PEOPLE.me.name;
  ob.photo = null;
}

export function inviteLink(){
  const slug = (ob.name || 'me').trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'me';
  return 'crewweek.example/join/' + slug + '-4k2f';
}

export function goalCaption(n){
  return n <= 2 ? 'Light and steady' : n <= 4 ? 'A solid rhythm' : n <= 6 ? 'A big week' : 'Every single day';
}

/* The ring a new person would start with: empty, at the goal being chosen */
function previewRing(size, stroke, labelSize){
  return Ring({id:'__new', name:ob.name || 'You', goal:ob.goal, tone:'--color-person-me'}, size, stroke, labelSize);
}

/* Optional profile photo. The file input is visually hidden; its label is
   styled as the button, so it opens the native picker and stays keyboard
   reachable (focus shows on the label via :focus-within). */
function PhotoPicker(){
  const me = PEOPLE.me;
  const preview = {name:ob.name || me.name, photo:me.photo, photoData:ob.photo || me.photoData, tone:me.tone};
  const has = !!ob.photo;
  return '<div class="field"><label for="ob-photo">Photo <span class="muted">(optional)</span></label>' +
    '<div class="photo-picker">' + Avatar(preview, {size:'lg', tone:true}) +
      '<label class="button button--ghost photo-picker__button" for="ob-photo">' + icon('plus', 16) + (has ? 'Change photo' : 'Add photo') + '</label>' +
      '<input id="ob-photo" class="visually-hidden" type="file" accept="image/*">' +
      (has ? Button({label:'Remove', variant:'text', act:'obphotoremove'}) : '') +
    '</div></div>';
}

/* ---- steps: each returns {body, cta} ---- */
function stepName(){
  return {
    cta: 'Get started',
    body: '<span class="eyebrow">Welcome</span><h1 class="h1">Your week, with your people.</h1>' +
      '<p class="lead">Set your own goal, bring your own watch, and cheer each other on. No scoreboards and no shaming.</p>' +
      '<div class="field"><label for="ob-name">What should your crew call you?</label>' +
      '<input id="ob-name" class="input" type="text" value="' + esc(ob.name) + '" maxlength="20" autocomplete="given-name" enterkeyhint="next"></div>' +
      PhotoPicker()
  };
}

function stepGoal(){
  return {
    cta: 'Continue',
    body: '<span class="eyebrow">Your goal</span><h1 class="h1">How many workouts feel right for you?</h1>' +
      '<div class="preview">' + previewRing(128, 12, 32) + '</div>' +
      Stepper({value:ob.goal, min:GOAL_MIN, max:GOAL_MAX, minusAct:'goalminus', plusAct:'goalplus', minusLabel:'One fewer workout', plusLabel:'One more workout'}) +
      '<p class="caption">' + goalCaption(ob.goal) + ' · workouts a week</p>' +
      '<div class="points"><p>Everyone in your crew sets their own goal. Nobody is ranked on it.</p><p>Sick or travelling? Pause any week from your profile.</p></div>'
  };
}

function stepDevices(){
  return {
    cta: anyDevice() ? 'Continue' : 'Skip for now',
    body: '<span class="eyebrow">Your devices</span><h1 class="h1">Connect the watch you already wear.</h1>' +
      '<p class="lead">Workouts sync on their own. No logging by hand.</p>' +
      '<div class="list">' + DEVICE_LIST.map(DeviceRow).join('') + '</div>'
  };
}

function stepInvite(){
  const chips = state.invited.map(function(name, i){
    return Chip({label:name, remove:{act:'removeinvite', id:i, label:'Remove ' + name}});
  }).join('');
  return {
    cta: state.invited.length ? 'Continue' : 'Skip for now',
    body: '<span class="eyebrow">Your crew</span><h1 class="h1">Who do you want to move with?</h1>' +
      '<p class="lead">Friends join when they open your link. They bring their own goal and their own device.</p>' +
      '<div class="field"><label for="ob-link">Your invite link</label><div class="input-group">' +
        '<input id="ob-link" class="input input--compact" type="text" value="' + esc(inviteLink()) + '" readonly>' +
        Button({label:'Copy', variant:'accent', act:'copyinvite'}) + '</div></div>' +
      '<form class="field" id="invite-form"><label for="ob-invite">Or add a friend by name</label><div class="input-group">' +
        '<input id="ob-invite" class="input" type="text" value="' + esc(ob.invite) + '" maxlength="20" placeholder="Friend\'s name" autocomplete="off" enterkeyhint="done">' +
        Button({label:'Add', type:'submit'}) + '</div></form>' +
      (chips ? '<div class="chip-group" aria-label="Invited friends">' + chips + '</div>' : '')
  };
}

function stepRecap(){
  const devices = connectedDevices().map(function(d){ return d.name; });
  return {
    cta: 'Open my week',
    body: '<span class="eyebrow">All set</span><h1 class="h1">You\'re in, ' + esc(ob.name.trim() || 'friend') + '.</h1>' +
      '<div class="preview">' + previewRing(128, 12, 32) + '</div>' +
      '<div class="card recap">' +
        '<div><span>Weekly goal</span><b class="num">' + ob.goal + ' workouts</b></div>' +
        '<div><span>Devices</span><b>' + esc(devices.length ? devices.join(', ') : 'None yet') + '</b></div>' +
        '<div><span>Crew</span><b>' + esc(state.invited.length ? state.invited.join(', ') : 'No invites yet') + '</b></div>' +
      '</div>' +
      '<p class="footnote">You can change any of this later from Me and Devices.</p>'
  };
}

const STEP_VIEWS = [stepName, stepGoal, stepDevices, stepInvite, stepRecap];

export function OnboardingPage(){
  const s = ob.step, last = s === STEPS - 1, step = STEP_VIEWS[s]();

  const top = '<div class="onboarding__top">' + ProgressBar({steps:STEPS, current:s}) +
    (last ? '' : Button({label:'Skip setup', variant:'text', act:'obskip'})) + '</div>';

  const foot = '<div class="onboarding__foot">' +
    (s > 0 ? Button({label:'Back', variant:'ghost', size:'lg', act:'obback'}) : '') +
    Button({label:step.cta, variant:'accent', size:'lg', act:last ? 'obfinish' : 'obnext'}) + '</div>';

  return '<div class="onboarding">' + top + '<div class="onboarding__body">' + step.body + '</div>' + foot + '</div>';
}
