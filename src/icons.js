/* ==========================================================================
   Icons · one 24px stroke path each. icon(name) returns an inline SVG that
   inherits its colour from the surrounding text.
   ========================================================================== */
export const ICONS = {
  home:    'M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  crew:    'M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20M10 12a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M20 20v-1.5a3.5 3.5 0 0 0-2.5-3.3M15.5 5.2a3.5 3.5 0 0 1 0 6.6',
  devices: 'M8 3h8l1 4H7zM7 17h10l-1 4H8zM6.5 7h11v10h-11zM12 10v2.2l1.5 1',
  me:      'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21a8 8 0 0 1 16 0',
  back:    'M15 5l-7 7 7 7',
  chevron: 'M9 5l7 7-7 7',
  down:    'M6 9l6 6 6-6',
  check:   'M5 12.5l4.5 4.5L19 7.5',
  plus:    'M12 5v14M5 12h14',
  minus:   'M5 12h14',
  close:   'M6 6l12 12M18 6L6 18',
  heart:   'M12 20.5C5 16 3 12.5 3 9.5A4.5 4.5 0 0 1 12 7.6 4.5 4.5 0 0 1 21 9.5c0 3-2 6.5-9 11z',
  bell:    'M6 16v-5a6 6 0 1 1 12 0v5l1.5 2h-15zM10 21h4',
  search:  'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14M20 20l-4.2-4.2',
  settings:'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.6 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z'
};

/* NavIcon(name) · a tab-bar icon from assets/icons/<name>.svg.
   The SVG is used as a CSS mask, so only its shape counts and the colour
   still comes from the surrounding text (see .nav-icon in components.css). */
export const NAV_ICONS = ['home', 'crew', 'devices', 'me'];

export function NavIcon(name){
  return '<span class="nav-icon nav-icon--' + name + '" aria-hidden="true"></span>';
}

export function icon(name, size, strokeWidth){
  const s = size || 20;
  return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (strokeWidth || 2) +
    '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + ICONS[name] + '"/></svg>';
}
