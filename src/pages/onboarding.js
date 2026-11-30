/* Onboarding · five steps: name, goal, devices, invites, recap. */
import {PEOPLE, DEVICE_LIST} from '../data.js';
import {state, anyDevice, connectedDevices} from '../state.js';
import {Button, Chip, DeviceRow, Field, ProgressBar, Ring, Stepper} from '../components.js';
import {esc} from '../utils.js';

export const STEPS = 5;
export const GOAL_MIN = 1;
export const GOAL_MAX = 7;

/* Draft answers. Only written to PEOPLE.me when the flow finishes.
   inviteError / copyError are shown next to their fields until fixed. */
export const ob = {step:0, goal:PEOPLE.me.goal, name:PEOPLE.me.name, invite:'', inviteError:'', copyError:''};

export function resetOnboarding(){
  ob.step = 0;
  ob.goal = PEOPLE.me.goal;
  ob.name = PEOPLE.me.name;
  ob.inviteError = ob.copyError = '';
}

export function inviteLink(){
  const slug = (ob.name || 'me').trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'me';
  return 'ourpace.example/join/' + slug + '-4k2f';
}

export function goalCaption(n){
  return n <= 2 ? 'Light and steady' : n <= 4 ? 'A solid rhythm' : n <= 6 ? 'A big week' : 'Every single day';
}

/* The ring a new person would start with: empty, at the goal being chosen */
function previewRing(){
  return Ring({id:'__new', name:ob.name || 'You', goal:ob.goal}, 'xl', {done:0});
}

/* ---- steps: each returns {body, cta} ---- */
function stepName(){
  return {
    cta: 'Get started',
    body: '<p class="caption">Welcome</p><h1 class="h1">Your week, with your people.</h1>' +
      '<p>Set your own goal, bring your own watch, and cheer each other on. No scoreboards and no shaming.</p>' +
      '<div class="field">' + Field({id:'ob-name', label:'What should your crew call you?', value:ob.name,
        attrs:' maxlength="20" autocomplete="given-name" enterkeyhint="next"'}) + '</div>'
  };
}

function stepGoal(){
  return {
    cta: 'Continue',
    body: '<p class="caption">Your goal</p><h1 class="h1">How many workouts feel right for you?</h1>' +
      '<div class="preview">' + previewRing() + '</div>' +
      Stepper({value:ob.goal, min:GOAL_MIN, max:GOAL_MAX, minusAct:'goalminus', plusAct:'goalplus',
        minusLabel:'One fewer workout', plusLabel:'One more workout', label:'Workouts a week'}) +
      '<p class="goal-caption">' + ob.goal + ' workouts a week · ' + goalCaption(ob.goal) + '</p>' +
      '<ul class="points"><li>Everyone in your crew sets their own goal. Nobody is ranked on it.</li><li>Sick or travelling? Pause any week from your profile.</li></ul>'
  };
}

function stepDevices(){
  return {
    cta: anyDevice() ? 'Continue' : 'Skip for now',
    body: '<p class="caption">Your devices</p><h1 class="h1">Connect the watch you already wear.</h1>' +
      '<p>Workouts sync on their own. No logging by hand.</p>' +
      '<ul class="list">' + DEVICE_LIST.map(DeviceRow).join('') + '</ul>'
  };
}

function stepInvite(){
  const chips = state.invited.map(function(name, i){
    return '<li>' + Chip({label:name, remove:{act:'removeinvite', id:i, label:'Remove ' + name}}) + '</li>';
  }).join('');
  return {
    cta: state.invited.length ? 'Continue' : 'Skip for now',
    body: '<p class="caption">Your crew</p><h1 class="h1">Who do you want to move with?</h1>' +
      '<p>Friends join when they open your link. They bring their own goal and their own device.</p>' +
      '<div class="field">' + Field({id:'ob-link', label:'Your invite link', value:inviteLink(), attrs:' readonly',
        error:ob.copyError, after:Button({label:'Copy', act:'copyinvite'})}) + '</div>' +
      '<form class="field" id="invite-form" novalidate>' + Field({id:'ob-invite', label:'Or add a friend by name', value:ob.invite,
        attrs:' maxlength="20" placeholder="Friend’s name" autocomplete="off" enterkeyhint="done"',
        error:ob.inviteError, after:Button({label:'Add', type:'submit', focusKey:'add-invite'})}) + '</form>' +
      (chips ? '<ul class="chip-group" aria-label="Invited friends">' + chips + '</ul>' : '')
  };
}

function stepRecap(){
  const devices = connectedDevices().map(function(d){ return d.name; });
  return {
    cta: 'Open my week',
    body: '<p class="caption">All set</p><h1 class="h1">You’re in, ' + esc(ob.name.trim() || 'friend') + '.</h1>' +
      '<div class="preview">' + previewRing() + '</div>' +
      '<dl class="card recap">' +
        '<div><dt>Weekly goal</dt><dd class="num">' + ob.goal + ' workouts</dd></div>' +
        '<div><dt>Devices</dt><dd>' + esc(devices.length ? devices.join(', ') : 'None yet') + '</dd></div>' +
        '<div><dt>Crew</dt><dd>' + esc(state.invited.length ? state.invited.join(', ') : 'No invites yet') + '</dd></div>' +
      '</dl>' +
      '<p class="caption">You can change any of this later from Me and Devices.</p>'
  };
}

const STEP_VIEWS = [stepName, stepGoal, stepDevices, stepInvite, stepRecap];

export function OnboardingPage(){
  const s = ob.step, last = s === STEPS - 1, step = STEP_VIEWS[s]();

  const top = '<div class="onboarding__top">' + ProgressBar({steps:STEPS, current:s}) +
    (last ? '' : Button({label:'Skip setup', act:'obskip'})) + '</div>';

  const foot = '<div class="onboarding__foot">' +
    (s > 0 ? Button({label:'Back', icon:'back', act:'obback'}) : '') +
    Button({label:step.cta, variant:'primary', act:last ? 'obfinish' : 'obnext'}) + '</div>';

  return '<div class="onboarding">' + top + '<div class="onboarding__body">' + step.body + '</div>' + foot + '</div>';
}
