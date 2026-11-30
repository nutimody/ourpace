/* ==========================================================================
   Router · maps the URL hash to a page and paints it.
     #home  #crew  #devices  #me  #settings(-profile|-privacy|-goal|-help|-about)  #log  #friend-<id>  #welcome
   ========================================================================== */
import {PEOPLE} from './data.js';
import {NavIcon} from './icons.js';
import {$} from './utils.js';
import {HomePage} from './pages/home.js';
import {CrewPage} from './pages/crew.js';
import {DevicesPage} from './pages/devices.js';
import {ProfilePage} from './pages/profile.js';
import {OnboardingPage} from './pages/onboarding.js';
import {SettingsPage, SettingsProfilePage, SettingsPrivacyPage, SettingsGoalPage, SettingsHelpPage, SettingsAboutPage, resetDraft} from './pages/settings.js';
import {LogPage, resetLogDraft} from './pages/log.js';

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
  onboarding: OnboardingPage,
  settings: SettingsPage,
  'settings-profile': SettingsProfilePage,
  'settings-privacy': SettingsPrivacyPage,
  'settings-goal': SettingsGoalPage,
  'settings-help': SettingsHelpPage,
  'settings-about': SettingsAboutPage,
  log: LogPage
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
  if (h === 'settings' || PAGES[h] && h.indexOf('settings-') === 0) return {page:h, tab:'me'};
  if (h === 'log') return {page:'log', tab:'me'};
  return {page:'home', tab:'home'};
}

export function TabBar(activeId){
  return TABS.map(function(t){
    return '<button class="tab" type="button" data-go="' + t.id + '"' + (activeId === t.id ? ' aria-current="page"' : '') + '>' + NavIcon(t.icon) + t.label + '</button>';
  }).join('');
}

let lastHash = '';
let lastPage = '';

/* keepScroll: stay put when re-painting the same page after an action */
export function render(keepScroll){
  const r = route(), view = $('#view'), tabs = $('#tabs'), scrollTop = view.scrollTop;
  if (r.page.indexOf('settings-') === 0 && lastPage !== r.page) resetDraft();   /* fresh draft per sub-page */
  if (r.page === 'log' && lastPage !== 'log') resetLogDraft();
  lastPage = r.page;
  view.innerHTML = PAGES[r.page](r.id);
  view.scrollTop = (keepScroll && location.hash === lastHash) ? scrollTop : 0;
  lastHash = location.hash;
  tabs.style.display = r.tab ? '' : 'none';
  $('#app').classList.toggle('has-tabs', !!r.tab);   /* floating tab bar: see .has-tabs in base.css */
  tabs.innerHTML = TabBar(r.tab);
}
