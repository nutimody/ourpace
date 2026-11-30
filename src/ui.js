/* ==========================================================================
   UI overlays · toast and bottom sheet. Both live outside the page view.
   ========================================================================== */
import {$} from './utils.js';

const TOAST_MS = 2600;
let toastTimer;

export function toast(message){
  const el = $('#toast');
  el.textContent = message;
  el.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function(){ el.classList.remove('is-visible'); }, TOAST_MS);
}

/* o.danger: destructive confirmation, drawn with a pink edge */
export function openSheet(html, o){
  $('#sheet').innerHTML = html;
  $('#sheet').classList.toggle('sheet--danger', !!(o && o.danger));
  $('#scrim').classList.add('is-visible');
  const first = $('#sheet button');
  if (first) first.focus();
}

export function closeSheet(){
  $('#scrim').classList.remove('is-visible');
}

/* Tap the scrim or press Escape to dismiss */
export function initOverlays(){
  $('#scrim').addEventListener('click', function(e){ if (e.target.id === 'scrim') closeSheet(); });
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape') closeSheet(); });
}
