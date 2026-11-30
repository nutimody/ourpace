/* ==========================================================================
   Entry point · boots the app. Load order is handled by the imports:
     data -> state -> components -> pages -> router -> actions
   ========================================================================== */
import {state} from './state.js';
import {render} from './router.js';
import {initOverlays} from './ui.js';
import {bindEvents} from './actions.js';

initOverlays();
bindEvents();

/* First visit starts in onboarding */
if (!state.onboarded && !location.hash){
  try { history.replaceState(null, '', '#welcome'); } catch (e) { location.hash = 'welcome'; }
}

render({initial:true});
window.__appReady = true;
