/* ==========================================================================
   Interactions · every user action in one place.
   Components declare intent with data attributes; one delegated listener
   here turns them into state changes and a re-render.
     data-go="route"                navigate
     data-act="name" data-id="x"    actions[name](x)
   ========================================================================== */
import {PEOPLE, DEFAULT_NAME} from './data.js';
import {state, persist, todayKey, deviceById} from './state.js';
import {render} from './router.js';
import {toast, openSheet, closeSheet} from './ui.js';
import {ob, STEPS, GOAL_MIN, GOAL_MAX, inviteLink, resetOnboarding} from './pages/onboarding.js';
import {DeviceListItems} from './pages/devices.js';
import {draft, resetDraft, SettingsSheet} from './pages/settings.js';
import {Button} from './components.js';
import {$, esc} from './utils.js';

const CONNECT_MS = 1300; /* pretend network delay */
const MAX_INVITES = 8;

function deviceName(id){ return deviceById(id).name; }
function go(hash){ location.hash = hash; }

export const actions = {
  /* ---- workouts ---- */
  toggle: function(id){ state.open[id] = !state.open[id]; render(true); },
  cheer: function(id){ state.cheered[id] = !state.cheered[id]; persist(); render(true); },

  /* ---- crew ---- */
  nudge: function(id){
    state.sent[id] = todayKey(); persist(); render(true);
    toast('Nudge sent to ' + PEOPLE[id].name + '. Gentle and private.');
  },
  cheerfriend: function(id){
    state.sent[id] = todayKey(); persist(); render(true);
    toast('Cheer sent to ' + PEOPLE[id].name + '.');
  },

  /* ---- devices ---- */
  connect: function(id){
    state.connecting[id] = true; render(true);
    setTimeout(function(){
      delete state.connecting[id];
      state.devices[id] = {on:true, sync:'Synced just now'};
      persist(); render(true);
      toast(deviceName(id) + ' connected. Pulling your last 30 days.');
    }, CONNECT_MS);
  },
  manage: function(id){
    openSheet(
      '<h2 class="h2" id="sheet-title">' + esc(deviceName(id)) + '</h2>' +
      '<p class="muted">' + esc(state.devices[id].sync || 'Synced just now') + '</p>' +
      '<div class="sheet__actions">' +
        Button({label:'Sync now', variant:'accent', act:'sync', id:id}) +
        Button({label:'Disconnect', variant:'ghost', act:'disconnect', id:id}) +
        Button({label:'Cancel', variant:'ghost', act:'close'}) +
      '</div>'
    );
  },
  sync: function(id){
    state.devices[id].sync = 'Synced just now'; persist(); closeSheet(); render(true);
    toast('Synced ' + deviceName(id) + '.');
  },
  disconnect: function(id){
    state.devices[id] = {on:false}; persist(); closeSheet(); render(true);
    toast(deviceName(id) + ' disconnected. Past workouts stay in your feed.');
  },
  close: function(){ closeSheet(); },

  /* ---- me ---- */
  pausetoggle: function(){
    PEOPLE.me.paused = !PEOPLE.me.paused; persist(); render(true);
    toast(PEOPLE.me.paused ? 'Week paused. Your crew sees you are on a break.' : 'Welcome back. Your goal is on again.');
  },
  replay: function(){ resetOnboarding(); go('welcome'); },
  settings: function(){ resetDraft(); openSheet(SettingsSheet()); },
  settingsgoalminus: function(){ draft.goal = Math.max(GOAL_MIN, draft.goal - 1); refreshSettings('settingsgoalminus'); },
  settingsgoalplus: function(){ draft.goal = Math.min(GOAL_MAX, draft.goal + 1); refreshSettings('settingsgoalplus'); },
  settingssave: function(){
    PEOPLE.me.goal = draft.goal;
    PEOPLE.me.name = draft.name.trim() || DEFAULT_NAME;
    persist(); closeSheet(); render(true);
    toast('Saved. Your goal is ' + PEOPLE.me.goal + ' workout' + (PEOPLE.me.goal === 1 ? '' : 's') + ' a week.');
  },

  /* ---- onboarding ---- */
  obnext: function(){
    if (ob.step === 0) ob.name = ob.name.trim() || DEFAULT_NAME;
    ob.step = Math.min(STEPS - 1, ob.step + 1); render(false);
  },
  obback: function(){ ob.step = Math.max(0, ob.step - 1); render(false); },
  obskip: function(){ state.onboarded = true; persist(); go('home'); },
  goalminus: function(){ ob.goal = Math.max(GOAL_MIN, ob.goal - 1); render(true); },
  goalplus: function(){ ob.goal = Math.min(GOAL_MAX, ob.goal + 1); render(true); },
  copyinvite: function(){
    const ok = function(){ toast('Invite link copied.'); };
    const blocked = function(){ toast('Copy was blocked. Select the link and copy it.'); };
    try { navigator.clipboard.writeText(inviteLink()).then(ok, blocked); } catch (e) { blocked(); }
  },
  removeinvite: function(index){ state.invited.splice(+index, 1); persist(); render(true); },
  obfinish: function(){
    PEOPLE.me.name = ob.name.trim() || DEFAULT_NAME;
    PEOPLE.me.goal = ob.goal;
    PEOPLE.me.paused = false;
    state.onboarded = true; persist(); go('home');
    toast('Welcome, ' + PEOPLE.me.name + '. Your week starts now.');
  }
};

/* Redraw the settings sheet and keep focus on the control that was used
   (or its partner, if that one just became disabled at the min/max). */
function refreshSettings(act){
  openSheet(SettingsSheet());
  const other = act === 'settingsgoalminus' ? 'settingsgoalplus' : 'settingsgoalminus';
  const el = $('#sheet [data-act="' + act + '"]:not([disabled])') || $('#sheet [data-act="' + other + '"]');
  if (el) el.focus();
}

function addInvite(){
  const name = ob.invite.trim();
  if (!name) return;
  if (state.invited.length >= MAX_INVITES){ toast('That is plenty for now. Eight invites at a time.'); return; }
  if (state.invited.some(function(x){ return x.toLowerCase() === name.toLowerCase(); })){ toast(name + ' is already invited.'); return; }
  state.invited.push(name); ob.invite = ''; persist(); render(true);
  const field = $('#ob-invite');
  if (field) field.focus();
}

/* Wire the document once. Pages re-render freely; listeners never need rebinding. */
export function bindEvents(){
  document.addEventListener('click', function(e){
    const nav = e.target.closest('[data-go]');
    if (nav){
      closeSheet();
      const target = nav.getAttribute('data-go');
      if (('#' + target) === location.hash) render(false); else go(target);
      return;
    }
    const el = e.target.closest('[data-act]');
    const fn = el && actions[el.getAttribute('data-act')];
    if (fn){ e.preventDefault(); fn(el.getAttribute('data-id')); }
  });

  document.addEventListener('input', function(e){
    if (e.target.id === 'device-search'){
      state.deviceQuery = e.target.value;
      const list = $('#device-list');
      if (list) list.innerHTML = DeviceListItems(state.deviceQuery);
    }
    if (e.target.id === 'settings-name') draft.name = e.target.value;
    if (e.target.id === 'ob-invite') ob.invite = e.target.value;
    if (e.target.id === 'ob-name'){
      ob.name = e.target.value;
      const link = $('#ob-link');
      if (link) link.value = inviteLink();
    }
  });

  document.addEventListener('submit', function(e){
    if (e.target.id !== 'invite-form') return;
    e.preventDefault();
    addInvite();
  });

  window.addEventListener('hashchange', function(){ render(false); });
}
