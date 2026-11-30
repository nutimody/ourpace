/* Devices · search, connect, sync and disconnect wearables.
   Two sections: Your devices (connected) and Available to connect. */
import {DEVICE_LIST} from '../data.js';
import {state, isConnected} from '../state.js';
import {DeviceRow, PageHeader, SearchField} from '../components.js';
import {esc} from '../utils.js';

/* Case-insensitive match on the device name and its description */
function matches(device, query){
  const q = query.trim().toLowerCase();
  return !q || (device.name + ' ' + device.sub).toLowerCase().indexOf(q) !== -1;
}

function Section(id, title, rows, empty){
  return '<section class="stack" aria-labelledby="' + id + '"><h2 class="h2" id="' + id + '">' + title + '</h2>' +
    (rows.length ? '<div class="list">' + rows.map(DeviceRow).join('') + '</div>' : '<p class="list__empty muted">' + empty + '</p>') +
    '</section>';
}

/* Both sections for a query. actions.js calls this on every keystroke and
   swaps only #device-list, so the search field keeps focus while typing. */
export function DeviceListItems(query){
  query = query || '';
  const found = DEVICE_LIST.filter(function(d){ return matches(d, query); });
  if (!found.length){
    return '<p class="list__empty muted">No devices match \u201c' + esc(query.trim()) + '\u201d. Try a brand like Garmin or Oura.</p>';
  }
  const searching = !!query.trim();
  const mine = found.filter(function(d){ return isConnected(d.id); });
  const available = found.filter(function(d){ return !isConnected(d.id); });
  return Section('devices-mine', 'Your devices', mine, searching ? 'None of your devices match.' : 'No devices connected yet.') +
    Section('devices-available', 'Available to connect', available, searching ? 'No other devices match.' : 'All your devices are connected.');
}

export function DevicesPage(){
  return PageHeader({
      title: 'Devices',
      lead: 'Workouts from every connected device land in your week automatically.'
    }) +
    SearchField({id:'device-search', value:state.deviceQuery, placeholder:'Search devices', label:'Search devices'}) +
    '<div class="device-sections" id="device-list" aria-live="polite">' + DeviceListItems(state.deviceQuery) + '</div>' +
    '<p class="footnote">Don\u2019t see your device? Keep it nearby with Bluetooth turned on, then try again.</p>';
}
