/* ==========================================================================
   State · what the user has done, saved to localStorage, plus the selectors
   that derive week totals and goal status from the data.
   ========================================================================== */
import {PEOPLE, DEVICE_LIST, WORKOUTS} from './data.js';

/* v2: v1 always saved the goal, so a stale default would override data.js */
const STORAGE_KEY = 'crew-week-v2';
const DEFAULT_GOAL = PEOPLE.me.goal;

let saved = {};
try { saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') || {}; } catch (e) { saved = {}; }

export const state = {
  devices: saved.devices || {garmin:{on:false}, apple:{on:false}, google:{on:false}, oura:{on:false}},
  sent: saved.sent || {},        /* personId -> yyyy-m-d of the last nudge or cheer */
  cheered: saved.cheered || {},  /* workoutId -> true */
  invited: saved.invited || [],  /* names of friends invited during onboarding */
  onboarded: !!saved.onboarded,
  open: {},                      /* workoutId -> expanded (not saved) */
  connecting: {},                /* deviceId -> in progress (not saved) */
  deviceQuery: ''                /* Devices page search text (not saved) */
};

/* The signed-in person's own settings live on PEOPLE.me */
if (saved.meName) PEOPLE.me.name = saved.meName;
if (saved.meGoal) PEOPLE.me.goal = saved.meGoal;
if (saved.mePaused) PEOPLE.me.paused = true;

export function persist(){
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      devices: state.devices,
      sent: state.sent,
      cheered: state.cheered,
      invited: state.invited,
      onboarded: state.onboarded,
      meName: PEOPLE.me.name,
      meGoal: PEOPLE.me.goal !== DEFAULT_GOAL ? PEOPLE.me.goal : undefined, /* only a goal the user chose */
      mePaused: !!PEOPLE.me.paused
    }));
  } catch (e) { /* storage can be blocked; the demo still works for the session */ }
}

/* ---- selectors ---- */
export function isConnected(id){ return !!(state.devices[id] && state.devices[id].on); }
export function connectedDevices(){ return DEVICE_LIST.filter(function(d){ return isConnected(d.id); }); }
export function anyDevice(){ return connectedDevices().length > 0; }
export function deviceById(id){ return DEVICE_LIST.filter(function(d){ return d.id === id; })[0]; }

export function todayKey(){
  const d = new Date();
  return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
}

/* This week's workouts for one person, with totals */
export function weekOf(pid){
  const list = WORKOUTS.filter(function(w){ return w.who === pid && w.week === 'this'; });
  const days = {};
  list.forEach(function(w){ days[w.d] = true; });
  return {
    list: list,
    done: list.length,
    days: days,
    mins: list.reduce(function(a, w){ return a + w.mins; }, 0),
    kcal: list.reduce(function(a, w){ return a + w.kcal; }, 0)
  };
}

/* kind: 'hit' | 'behind' | 'paused' */
export function statusOf(pid){
  const p = PEOPLE[pid], w = weekOf(pid);
  if (p.paused && w.done < p.goal) return {text:'Paused this week', kind:'paused'};
  if (w.done >= p.goal) return {text:'Goal hit', kind:'hit'};
  return {text:(p.goal - w.done) + ' to go', kind:'behind'};
}
