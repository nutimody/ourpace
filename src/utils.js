/* ==========================================================================
   Utils · tiny helpers shared by components, pages and interactions.
   ========================================================================== */
import {WEEK_YEAR, WEEK_MONTH, WEEK_START_DAY} from './data.js';

export function $(selector, root){ return (root || document).querySelector(selector); }

const ESCAPES = {'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'};
/* Escape text before it goes into an HTML template (names are user input) */
export function esc(value){
  return String(value == null ? '' : value).replace(/[&<>"']/g, function(c){ return ESCAPES[c]; });
}

/* Join class names, skipping falsy ones: cx('button', isOn && 'button--accent') */
export function cx(){
  return Array.prototype.filter.call(arguments, Boolean).join(' ');
}

/* Build ' name="value"', or nothing when the value is null/undefined/false */
export function attr(name, value){
  return (value == null || value === false) ? '' : ' ' + name + '="' + esc(value) + '"';
}

/* Read a px token from styles/tokens.css (the single source of truth), cached.
   Used where JS needs a number, like ring geometry. */
const pxCache = {};
export function cssPx(name){
  if (!(name in pxCache)){
    pxCache[name] = parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name)) || 0;
  }
  return pxCache[name];
}

export function fmtDate(week, dayIndex){
  const date = new Date(WEEK_YEAR, WEEK_MONTH, WEEK_START_DAY[week] + dayIndex);
  return date.toLocaleDateString('en-US', {weekday:'short', month:'short', day:'numeric'});
}
