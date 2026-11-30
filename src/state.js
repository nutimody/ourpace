/* ==========================================================================
   State · what the user has done, saved to localStorage, plus the selectors
   that derive week totals and goal status from the data.
   ========================================================================== */
import {PEOPLE, CREW, DEVICE_LIST, WORKOUTS, DEFAULT_NAME, HISTORY, WEEKS_SHOWN, WEEK_YEAR, WEEK_MONTH, WEEK_START_DAY, TODAY_IDX} from './data.js';

/* v3: earlier versions saved the default name and goal on every action, so a
   stale default could override data.js. Now only values the user chose are saved. */
const STORAGE_KEY = 'crew-week-v3';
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
  prefs: loadPrefs(saved.prefs), /* Settings page choices */
  manual: [],                    /* workouts you logged by hand (saved, merged into WORKOUTS) */
  timelineBack: 0                /* months scrolled back on the timeline (not saved) */
};

/* ---- manual workouts ----
   Stored as {id, type, d, mins, note}. They join WORKOUTS so rings, day dots,
   streaks and nudges count them like synced ones. This week only. */
export const MANUAL_DEVICE = 'Logged manually';
function asWorkout(m){
  return {id:m.id, who:'me', week:'this', d:m.d, type:m.type, mins:m.mins, kcal:0, hr:0, km:0,
    note:m.note || '', time:'', device:MANUAL_DEVICE, manual:true};
}
export function addManual(m){
  state.manual.push(m);
  WORKOUTS.push(asWorkout(m));
}
export function removeManual(id){
  state.manual = state.manual.filter(function(m){ return m.id !== id; });
  const i = WORKOUTS.findIndex(function(w){ return w.id === id; });
  if (i !== -1) WORKOUTS.splice(i, 1);
}
(Array.isArray(saved.manual) ? saved.manual : []).forEach(function(m){
  if (m && m.id && m.type && m.mins > 0 && m.d >= 0 && m.d <= 6) addManual(m);
});

/* Settings defaults. Heart rate is private unless you choose to share it. */
export const SHARE_FIELDS = [
  {id:'mins', label:'Duration'},
  {id:'km',   label:'Distance'},
  {id:'kcal', label:'Calories'},
  {id:'hr',   label:'Average heart rate'},
  {id:'time', label:'Time of day'},
  {id:'note', label:'Notes'}
];
function loadPrefs(p){
  p = p || {};
  const share = {mins:true, km:true, kcal:true, hr:false, time:true, note:true};
  Object.keys(share).forEach(function(k){ if (p.share && typeof p.share[k] === 'boolean') share[k] = p.share[k]; });
  return {
    reminders: ['off', 'behind', 'daily'].indexOf(p.reminders) !== -1 ? p.reminders : 'behind',
    reminderTime: /^\d\d:\d\d$/.test(p.reminderTime) ? p.reminderTime : '08:00',   /* used when reminders is 'daily' */
    reminderMode: ['behind', 'daily'].indexOf(p.reminderMode) !== -1 ? p.reminderMode : 'behind',   /* restored when the toggle goes back on */
    allowNudges: p.allowNudges !== false,
    friendGoalAlerts: p.friendGoalAlerts !== false,
    share: share
  };
}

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
      meName: PEOPLE.me.name !== DEFAULT_NAME ? PEOPLE.me.name : undefined, /* only a name the user chose */
      meGoal: PEOPLE.me.goal !== DEFAULT_GOAL ? PEOPLE.me.goal : undefined, /* only a goal the user chose */
      mePaused: !!PEOPLE.me.paused,
      prefs: state.prefs,
      manual: state.manual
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

/* ---- timeline ----
   One month (WEEKS_SHOWN weeks) at a time, oldest first. n = weeks back from
   this week. Weeks with no data come back as null. */
const OLDEST_N = HISTORY.me.length + 1;   /* furthest week back we have */
export const TIMELINE_MAX_BACK = Math.ceil((OLDEST_N + 1) / WEEKS_SHOWN) - 1;
function daysOfWeek(pid, n){
  if (n === 0) return weekOf(pid).days;
  if (n === 1){
    const d = {};
    WORKOUTS.forEach(function(w){ if (w.who === pid && w.week === 'last') d[w.d] = true; });
    return d;
  }
  const row = (HISTORY[pid] || [])[n - 2];
  if (!row) return null;
  const d = {};
  row.split('').forEach(function(c, i){ if (c === '1') d[i] = true; });
  return d;
}
export function timelineWeeks(pid, back){
  const p = PEOPLE[pid], out = [];
  for (let k = WEEKS_SHOWN - 1; k >= 0; k--){
    const n = back * WEEKS_SHOWN + k, days = daysOfWeek(pid, n);
    if (!days){ out.push(null); continue; }
    const done = Object.keys(days).length;
    out.push({
      n: n, days: days, done: done, goal: p.goal,
      start: new Date(WEEK_YEAR, WEEK_MONTH, WEEK_START_DAY.this - 7 * n),
      kind: n === 0 && p.paused && done < p.goal ? 'paused' : done >= p.goal ? 'hit' : 'missed',
      current: n === 0, todayIdx: n === 0 ? TODAY_IDX : -1
    });
  }
  return out;
}

/* kind: 'hit' | 'behind' | 'paused' */
export function statusOf(pid){
  const p = PEOPLE[pid], w = weekOf(pid);
  if (p.paused && w.done < p.goal) return {text:'Paused this week', kind:'paused'};
  if (w.done >= p.goal) return {text:'Goal hit', kind:'hit'};
  return {text:(p.goal - w.done) + ' to go', kind:'behind'};
}

/* Friends a nudge can go to right now: behind on their goal (not hit, not
   paused) and not already nudged or cheered today. */
export function nudgeable(){
  return CREW.filter(function(id){ return statusOf(id).kind === 'behind' && state.sent[id] !== todayKey(); });
}
