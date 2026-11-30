/* ==========================================================================
   Icons · one 24-unit stroke path each. icon(name, size) returns an inline
   SVG. Icons are always --text-primary (the .icon class), whatever the text
   around them. Sizes: 16, 24 or 32 only. Decorative by default (aria-hidden);
   the text next to an icon carries the meaning.
   ========================================================================== */
export const ICONS = {
  home:    'M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  crew:    'M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20M10 12a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M20 20v-1.5a3.5 3.5 0 0 0-2.5-3.3M15.5 5.2a3.5 3.5 0 0 1 0 6.6',
  devices: 'M8 3h8l1 4H7zM7 17h10l-1 4H8zM6.5 7h11v10h-11zM12 10v2.2l1.5 1',
  me:      'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21a8 8 0 0 1 16 0',
  back:    'M15 5l-7 7 7 7',
  down:    'M6 9l6 6 6-6',
  check:   'M5 12.5l4.5 4.5L19 7.5',
  plus:    'M12 5v14M5 12h14',
  minus:   'M5 12h14',
  close:   'M6 6l12 12M18 6L6 18',
  heart:   'M12 20.5C5 16 3 12.5 3 9.5A4.5 4.5 0 0 1 12 7.6 4.5 4.5 0 0 1 21 9.5c0 3-2 6.5-9 11z',
  bell:    'M6 16v-5a6 6 0 1 1 12 0v5l1.5 2h-15zM10 21h4',
  pause:   'M9 5v14M15 5v14',
  flame:   'M12 3c1 3 5 5.5 5 10a5 5 0 0 1-10 0c0-2.2 1-3.6 2-4.5.3 1.7 1.2 2.6 2 3 0-3.5-.5-6 1-8.5z',
  warning: 'M12 4l9 16H3zM12 10v4M12 17.5v.01',
  info:    'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 11v5M12 8v.01',
  clock:   'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 7v5l3 2',
  sync:    'M20 11a8 8 0 0 0-14.3-4.9L4 8M4 4v4h4M4 13a8 8 0 0 0 14.3 4.9L20 16M20 20v-4h-4',
  trophy:  'M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 20h8'
};

const SIZES = [16, 24, 32];

export function icon(name, size){
  const s = SIZES.indexOf(size) >= 0 ? size : 16;
  return '<svg class="icon" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"' +
    ' stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="' + ICONS[name] + '"/></svg>';
}
