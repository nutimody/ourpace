/* ==========================================================================
   Interactions · every user action in one place.
   Components declare intent with data attributes; one delegated listener
   here turns them into state changes and a re-render.
     data-act="name" data-id="x"    actions[name](x)
   Controls with aria-disabled="true" are ignored. Navigation is plain links
   handled by the router on hashchange.
   ========================================================================== */
import {PEOPLE, DEFAULT_NAME} from './data.js';
import {state, persist, todayKey, deviceById} from './state.js';
import {render} from './router.js';
import {toast, announce, openSheet, closeSheet} from './ui.js';
import {ob, STEPS, GOAL_MIN, GOAL_MAX, inviteLink, resetOnboarding, goalCaption} from './pages/onboarding.js';
import {Button} from './components.js';
import {$, esc} from './utils.js';

const CONNECT_MS = 1300; /* pretend network delay */
const MAX_INVITES = 8;
const KEEP = {keep:true};

function deviceName(id){ return deviceById(id).name; }
function go(hash){ location.hash = hash; }

export const actions = {
  /* ---- workouts ---- */
  toggle: function(id){ state.open[id] = !state.open[id]; render(KEEP); },
  cheer: function(id){
    state.cheered[id] = !state.cheered[id]; persist(); render(KEEP);
    announce(state.cheered[id] ? 'Cheered.' : 'Cheer removed.');
  },

  /* ---- crew ---- */
  nudge: function(id){
    state.sent[id] = todayKey(); persist(); render(KEEP);
    toast('Nudge sent to ' + PEOPLE[id].name + '. Gentle and private.');
  },
  cheerfriend: function(id){
    state.sent[id] = todayKey(); persist(); render(KEEP);
    toast('Cheer sent to ' + PEOPLE[id].name + '.');
  },

  /* ---- devices ---- */
  connect: function(id){
    state.connecting[id] = true; render(KEEP);
    announce('Connecting ' + deviceName(id) + '.');
    setTimeout(function(){
      delete state.connecting[id];
      state.devices[id] = {on:true, sync:'Synced just now'};
      persist(); render(KEEP);
      toast(deviceName(id) + ' connected. Pulling your last 30 days.');
    }, CONNECT_MS);
  },
  manage: function(id){
    openSheet(
      '<h2 class="h2" id="sheet-title">' + esc(deviceName(id)) + '</h2>' +
      '<p>' + esc(state.devices[id].sync || 'Synced just now') + '</p>' +
      '<div class="sheet__actions">' +
        Button({label:'Sync now', variant:'primary', icon:'sync', act:'sync', id:id}) +
        Button({label:'Disconnect', act:'disconnect', id:id}) +
        Button({label:'Cancel', act:'close'}) +
      '</div>'
    );
  },
  sync: function(id){
    state.devices[id].sync = 'Synced just now'; persist(); closeSheet(); render(KEEP);
    toast('Synced ' + deviceName(id) + '.');
  },
  disconnect: function(id){
    state.devices[id] = {on:false}; persist(); closeSheet(); render(KEEP);
    toast(deviceName(id) + ' disconnected. Past workouts stay in your feed.');
  },
  close: function(){ closeSheet(); },

  /* ---- me ---- */
  pausetoggle: function(){
    PEOPLE.me.paused = !PEOPLE.me.paused; persist(); render(KEEP);
    toast(PEOPLE.me.paused ? 'Week paused. Your crew sees you are on a break.' : 'Welcome back. Your goal is on again.');
  },
  replay: function(){ resetOnboarding(); go('welcome'); },

  /* ---- onboarding ---- */
  obnext: function(){
    if (ob.step === 0) ob.name = ob.name.trim() || DEFAULT_NAME;
    ob.inviteError = ob.copyError = '';
    ob.step = Math.min(STEPS - 1, ob.step + 1); render();
  },
  obback: function(){ ob.inviteError = ob.copyError = ''; ob.step = Math.max(0, ob.step - 1); render(); },
  obskip: function(){ state.onboarded = true; persist(); go('home'); },
  goalminus: function(){ setGoal(ob.goal - 1); },
  goalplus: function(){ setGoal(ob.goal + 1); },
  copyinvite: function(){
    const ok = function(){ ob.copyError = ''; render(KEEP); toast('Invite link copied.'); };
    const blocked = function(){
      ob.copyError = 'Copying didn’t work here. Select the link above and copy it yourself.';
      render({keep:true, focus:'#ob-link'});
      announce(ob.copyError);
    };
    try { navigator.clipboard.writeText(inviteLink()).then(ok, blocked); } catch (e) { blocked(); }
  },
  removeinvite: function(index){
    const name = state.invited.splice(+index, 1)[0]; persist();
    render({keep:true, focus:'#ob-invite'});
    announce('Removed ' + name + '.');
  },
  obfinish: function(){
    PEOPLE.me.name = ob.name.trim() || DEFAULT_NAME;
    PEOPLE.me.goal = ob.goal;
    PEOPLE.me.paused = false;
    state.onboarded = true; persist(); go('home');
    toast('Welcome, ' + PEOPLE.me.name + '. Your week starts now.');
  }
};

function setGoal(n){
  const next = Math.max(GOAL_MIN, Math.min(GOAL_MAX, n));
  if (next === ob.goal) return;
  ob.goal = next; render(KEEP);
  announce(ob.goal + ' workouts a week. ' + goalCaption(ob.goal) + '.');
}

/* Errors are shown next to the field (and linked with aria-describedby), in plain, gentle words. */
function addInvite(){
  const name = ob.invite.trim();
  if (!name) ob.inviteError = 'Type a friend’s name first, then press Add.';
  else if (state.invited.length >= MAX_INVITES) ob.inviteError = 'That’s plenty for now. You can have eight invites at a time.';
  else if (state.invited.some(function(x){ return x.toLowerCase() === name.toLowerCase(); })) ob.inviteError = name + ' is already on your list.';
  else ob.inviteError = '';

  if (ob.inviteError){
    render({keep:true, focus:'#ob-invite'});
    announce(ob.inviteError);
    return;
  }
  state.invited.push(name); ob.invite = ''; persist();
  render({keep:true, focus:'#ob-invite'});
  announce(name + ' added to your crew list.');
}

/* Wire the document once. Pages re-render freely; listeners never need rebinding. */
export function bindEvents(){
  document.addEventListener('click', function(e){
    const el = e.target.closest('[data-act]');
    if (!el) return;
    e.preventDefault();
    if (el.getAttribute('aria-disabled') === 'true') return;
    const fn = actions[el.getAttribute('data-act')];
    if (fn) fn(el.getAttribute('data-id'));
  });

  document.addEventListener('input', function(e){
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

  /* Enter in the name field moves on, like the "next" key on a phone keyboard */
  document.addEventListener('keydown', function(e){
    if (e.key === 'Enter' && e.target.id === 'ob-name'){ e.preventDefault(); actions.obnext(); }
  });

  window.addEventListener('hashchange', function(){ closeSheet(); render(); });
}
