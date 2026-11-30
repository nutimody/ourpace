/* ==========================================================================
   Interactions · every user action in one place.
   Components declare intent with data attributes; one delegated listener
   here turns them into state changes and a re-render.
     data-go="route"                navigate
     data-act="name" data-id="x"    actions[name](x)
   ========================================================================== */
import {PEOPLE, DEFAULT_NAME} from './data.js';
import {state, persist, todayKey, deviceById, nudgeable, addManual, removeManual} from './state.js';
import {render} from './router.js';
import {toast, openSheet, closeSheet} from './ui.js';
import {ob, STEPS, GOAL_MIN, GOAL_MAX, inviteLink, resetOnboarding} from './pages/onboarding.js';
import {DeviceListItems} from './pages/devices.js';
import {draft} from './pages/settings.js';
import {logDraft, LOG_MAX_MINS} from './pages/log.js';
import {squarePhoto} from './photo.js';
import {Button} from './components.js';
import {$, esc, listNames} from './utils.js';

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
  /* ---- manual workouts ---- */
  savelog: function(){
    const mins = Math.round(Number(logDraft.mins));
    if (!(mins >= 1 && mins <= LOG_MAX_MINS)){
      const err = $('#log-mins-error'), field = $('#log-mins');
      if (err){ err.textContent = 'Enter a duration between 1 and ' + LOG_MAX_MINS + ' minutes.'; err.hidden = false; }
      if (field){ field.setAttribute('aria-invalid', 'true'); field.focus(); }
      return;
    }
    addManual({id:'me-manual-' + Date.now(), type:logDraft.type, d:logDraft.d, mins:mins, note:logDraft.note.trim()});
    persist(); go('me');
    toast(logDraft.type + ' logged. It counts toward this week.');
  },
  deletelog: function(id){
    openSheet(
      '<h2 class="h2" id="sheet-title">Delete this workout?</h2>' +
      '<p class="muted">It will stop counting toward this week.</p>' +
      '<div class="sheet__actions">' +
        Button({label:'Delete', variant:'danger', act:'confirmdeletelog', id:id}) +
        Button({label:'Cancel', variant:'ghost', act:'close'}) +
      '</div>',
      {danger:true}
    );
  },
  confirmdeletelog: function(id){
    removeManual(id); persist(); closeSheet(); render(true);
    toast('Workout deleted.');
  },

  /* Home: nudge everyone who can be nudged, in one tap */
  nudgeall: function(){
    const ids = nudgeable();
    if (!ids.length) return;
    ids.forEach(function(id){ state.sent[id] = todayKey(); });
    persist(); render(true);
    toast('Nudge sent to ' + listNames(ids.map(function(id){ return PEOPLE[id].name; })) + '. Gentle and private.');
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
  setgoalminus: function(){ draft.goal = Math.max(GOAL_MIN, draft.goal - 1); render(true); keepFocus('setgoalminus'); },
  setgoalplus: function(){ draft.goal = Math.min(GOAL_MAX, draft.goal + 1); render(true); keepFocus('setgoalplus'); },
  savesettings: function(){
    PEOPLE.me.goal = draft.goal;
    PEOPLE.me.name = draft.name.trim() || DEFAULT_NAME;
    state.prefs = JSON.parse(JSON.stringify(draft.prefs));
    persist(); go('me');
    toast('Settings saved.');
  },

  /* ---- onboarding ---- */
  obnext: function(){
    if (ob.step === 0) ob.name = ob.name.trim() || DEFAULT_NAME;
    ob.step = Math.min(STEPS - 1, ob.step + 1); render(false);
  },
  obback: function(){ ob.step = Math.max(0, ob.step - 1); render(false); },
  obskip: function(){ state.onboarded = true; persist(); go('home'); },
  obphotoremove: function(){ ob.photo = null; render(true); focusPhotoButton(); },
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
    if (ob.photo) PEOPLE.me.photoData = ob.photo;
    PEOPLE.me.paused = false;
    state.onboarded = true; persist(); go('home');
    toast('Welcome, ' + PEOPLE.me.name + '. Your week starts now.');
  }
};

/* After a re-render, put focus back on the stepper button that was used
   (or its partner, if that one just became disabled at the min/max). */
function keepFocus(act){
  const other = act === 'setgoalminus' ? 'setgoalplus' : 'setgoalminus';
  const el = $('[data-act="' + act + '"]:not([disabled])') || $('[data-act="' + other + '"]');
  if (el) el.focus();
}

/* A checkbox or radio on the Settings page changed: update the draft, no
   re-render. data-pref is 'reminders', 'allowNudges' or 'share.<field>'. */
function setPref(input){
  const key = input.getAttribute('data-pref'), p = draft.prefs;
  if (key === 'reminders'){
    p.reminders = input.value;
    const row = $('#reminder-time-row');
    if (row) row.hidden = p.reminders !== 'daily';
  }
  else if (key.indexOf('share.') === 0) p.share[key.slice(6)] = input.checked;
  else p[key] = input.checked;
}

function focusPhotoButton(){ const el = $('#ob-photo'); if (el) el.focus(); }

/* Onboarding photo picked: square it, store it in the draft, redraw */
function pickPhoto(input){
  const file = input.files && input.files[0];
  if (!file) return;
  squarePhoto(file).then(function(dataUrl){
    ob.photo = dataUrl; render(true); focusPhotoButton();
    toast('Photo added.');
  }, function(){
    toast('That file could not be used as a photo. Try a JPG or PNG.');
  });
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
    if (e.target.id === 'set-name') draft.name = e.target.value;
    if (e.target.id === 'log-mins'){
      logDraft.mins = e.target.value;
      const err = $('#log-mins-error');
      if (err && !err.hidden){ err.hidden = true; e.target.removeAttribute('aria-invalid'); }
    }
    if (e.target.id === 'log-note') logDraft.note = e.target.value;
    if (e.target.id === 'set-reminder-time') draft.prefs.reminderTime = e.target.value || '08:00';
    if (e.target.id === 'device-search'){
      state.deviceQuery = e.target.value;
      const list = $('#device-list');
      if (list) list.innerHTML = DeviceListItems(state.deviceQuery);
    }
    if (e.target.id === 'ob-invite') ob.invite = e.target.value;
    if (e.target.id === 'ob-name'){
      ob.name = e.target.value;
      const link = $('#ob-link');
      if (link) link.value = inviteLink();
    }
  });

  document.addEventListener('change', function(e){
    if (e.target.getAttribute && e.target.getAttribute('data-pref') === 'log.type'){ logDraft.type = e.target.value; return; }
    if (e.target.id === 'log-day'){ logDraft.d = Number(e.target.value); return; }
    if (e.target.id === 'ob-photo'){ pickPhoto(e.target); return; }
    if (e.target.hasAttribute && e.target.hasAttribute('data-pref')) setPref(e.target);
  });

  document.addEventListener('submit', function(e){
    if (e.target.id !== 'invite-form') return;
    e.preventDefault();
    addInvite();
  });

  window.addEventListener('hashchange', function(){ render(false); });
}
