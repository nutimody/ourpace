/* ==========================================================================
   Router · maps the URL hash to a page and paints it.
     #home  #crew  #devices  #me  #friend-<id>  #welcome
   Focus management (WCAG 2.4.3):
     - a new screen moves focus to its h1, so screen readers announce it
     - re-painting the same screen after an action puts focus back on the
       control that was used (data-focus-key, or data-focus-alias when that
       control has been replaced by its next state)
   ========================================================================== */
import {PEOPLE} from './data.js';
import {icon} from './icons.js';
import {$} from './utils.js';
import {HomePage} from './pages/home.js';
import {CrewPage} from './pages/crew.js';
import {DevicesPage} from './pages/devices.js';
import {ProfilePage} from './pages/profile.js';
import {OnboardingPage, ob, STEPS} from './pages/onboarding.js';

export const TABS = [
  {id:'home',    label:'Home',    icon:'home'},
  {id:'crew',    label:'Crew',    icon:'crew'},
  {id:'devices', label:'Devices', icon:'devices'},
  {id:'me',      label:'Me',      icon:'me'}
];

const PAGES = {
  home: HomePage,
  crew: CrewPage,
  devices: DevicesPage,
  profile: ProfilePage,
  onboarding: OnboardingPage
};

/* -> {page, tab, id}. tab is the highlighted tab, or null to hide the tab bar. */
export function route(){
  const h = (location.hash || '#home').slice(1);
  if (h.indexOf('friend-') === 0){
    const id = h.slice(7);
    if (PEOPLE[id] && id !== 'me') return {page:'profile', tab:'home', id:id};
  }
  if (h === 'welcome') return {page:'onboarding', tab:null};
  if (h === 'crew') return {page:'crew', tab:'crew'};
  if (h === 'devices') return {page:'devices', tab:'devices'};
  if (h === 'me') return {page:'profile', tab:'me', id:'me'};
  return {page:'home', tab:'home'};
}

function pageTitle(r){
  if (r.page === 'onboarding') return 'Set up, step ' + (ob.step + 1) + ' of ' + STEPS;
  if (r.page === 'profile') return r.id === 'me' ? 'Me' : PEOPLE[r.id].name;
  return {home:'Your week', crew:'Crew', devices:'Devices'}[r.page];
}

export function TabBar(activeId){
  return TABS.map(function(t){
    return '<a class="tab" href="#' + t.id + '"' + (activeId === t.id ? ' aria-current="page"' : '') + '>' +
      '<span class="tab__indicator">' + icon(t.icon, 24) + '</span><span>' + t.label + '</span></a>';
  }).join('');
}

function focusKeyOf(el){
  if (!el || el === document.body) return null;
  return el.getAttribute('data-focus-key') || (el.id ? '#' + el.id : null);
}

function findByKey(view, key){
  if (key.charAt(0) === '#') return document.getElementById(key.slice(1));
  const all = view.querySelectorAll('[data-focus-key],[data-focus-alias]');
  let alias = null;
  for (let i = 0; i < all.length; i++){
    if (all[i].getAttribute('data-focus-key') === key) return all[i];
    if (!alias && (' ' + (all[i].getAttribute('data-focus-alias') || '') + ' ').indexOf(' ' + key + ' ') >= 0) alias = all[i];
  }
  return alias;
}

function focusHeading(view){
  const h = view.querySelector('h1');
  const target = h || view;
  target.setAttribute('tabindex', '-1');
  target.focus({preventScroll:true});
}

let lastHash = null;

/* opts.keep    stay put (scroll and focus) when re-painting the same screen after an action
   opts.focus   selector to focus after painting (overrides the default)
   opts.initial first paint: don't move focus */
export function render(opts){
  opts = opts || {};
  const r = route(), view = $('#view'), tabs = $('#tabs'), scrollTop = view.scrollTop;
  const same = lastHash === location.hash;
  const keep = !!opts.keep && same;
  const active = document.activeElement;
  const key = keep && view.contains(active) ? focusKeyOf(active) : null;

  view.innerHTML = PAGES[r.page](r.id);
  view.scrollTop = keep ? scrollTop : 0;
  tabs.hidden = !r.tab;
  tabs.innerHTML = TabBar(r.tab);
  document.title = pageTitle(r) + ' · OurPace';
  lastHash = location.hash;

  if (opts.initial) return;
  const wanted = opts.focus ? $(opts.focus) : null;
  if (wanted){ wanted.focus({preventScroll:keep}); return; }
  if (keep){
    if (key){
      const el = findByKey(view, key);
      if (el){ el.focus({preventScroll:true}); return; }
      view.focus({preventScroll:true});
    }
    return;
  }
  focusHeading(view);
}
