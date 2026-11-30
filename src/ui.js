/* ==========================================================================
   UI overlays · toast, live announcements and the bottom sheet.
   - announce(text): polite screen-reader announcement (persistent sr-only region)
   - toast(text, {persist}): visible message above the tab bar with a Dismiss
     button. Confirmations hide after --toast-ms (their result is visible on
     screen anyway); errors pass persist:true and stay until dismissed. The
     timer pauses while the pointer or focus is on the toast.
   - openSheet / closeSheet: modal bottom sheet. The page behind is inert,
     Escape or the backdrop closes it, focus returns to the control that opened it.
   ========================================================================== */
import {$, cssPx} from './utils.js';

let toastTimer = null, toastPersist = false, sheetReturn = null;

export function announce(text){
  const el = $('#announcer');
  el.textContent = '';
  /* a tick later, so repeating the same message is still announced */
  setTimeout(function(){ el.textContent = text; }, 50);
}

function hideToast(){
  clearTimeout(toastTimer);
  const box = $('#toast');
  const hadFocus = box.contains(document.activeElement);
  box.hidden = true;
  if (hadFocus) $('#view').focus({preventScroll:true});
}

function scheduleHide(){
  clearTimeout(toastTimer);
  if (!toastPersist) toastTimer = setTimeout(hideToast, cssPx('--toast-ms'));
}

export function toast(message, o){
  toastPersist = !!(o && o.persist);
  $('#toast-message').textContent = message;
  $('#toast').hidden = false;
  announce(message);
  scheduleHide();
}

const BACKGROUND = ['#view', '#tabs', '#toast-region'];

export function openSheet(html){
  sheetReturn = document.activeElement;
  $('#sheet').innerHTML = html;
  $('#scrim').classList.add('is-visible');
  BACKGROUND.forEach(function(s){ $(s).inert = true; });
  const first = $('#sheet button');
  if (first) first.focus();
}

export function closeSheet(){
  if (!$('#scrim').classList.contains('is-visible')) return;
  $('#scrim').classList.remove('is-visible');
  BACKGROUND.forEach(function(s){ $(s).inert = false; });
  if (sheetReturn && document.contains(sheetReturn)) sheetReturn.focus();
  sheetReturn = null;
}

export function initOverlays(){
  $('#scrim').addEventListener('click', function(e){ if (e.target.id === 'scrim') closeSheet(); });
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape') closeSheet(); });

  const box = $('#toast');
  $('#toast-dismiss').addEventListener('click', hideToast);
  box.addEventListener('mouseenter', function(){ clearTimeout(toastTimer); });
  box.addEventListener('mouseleave', scheduleHide);
  box.addEventListener('focusin', function(){ clearTimeout(toastTimer); });
  box.addEventListener('focusout', function(e){ if (!box.contains(e.relatedTarget)) scheduleHide(); });
}
