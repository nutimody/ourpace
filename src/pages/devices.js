/* Devices · search, connect, sync and disconnect wearables. */
import {DEVICE_LIST} from '../data.js';
import {state, connectedDevices} from '../state.js';
import {DeviceRow, PageHeader, SearchField} from '../components.js';
import {esc} from '../utils.js';

/* Case-insensitive match on the device name and its description */
function matches(device, query){
  const q = query.trim().toLowerCase();
  return !q || (device.name + ' ' + device.sub).toLowerCase().indexOf(q) !== -1;
}

/* The rows for a query. actions.js calls this on every keystroke and swaps
   only #device-list, so the search field keeps focus while typing. */
export function DeviceListItems(query){
  const found = DEVICE_LIST.filter(function(d){ return matches(d, query || ''); });
  return found.length
    ? found.map(DeviceRow).join('')
    : '<p class="list__empty muted">No devices match \u201c' + esc(query.trim()) + '\u201d. Try a brand like Garmin or Oura.</p>';
}

export function DevicesPage(){
  return PageHeader({
      title: 'Devices',
      lead: 'Workouts from every connected device land in your week automatically. ' + connectedDevices().length + ' connected.'
    }) +
    SearchField({id:'device-search', value:state.deviceQuery, placeholder:'Search devices', label:'Search devices'}) +
    '<div class="list" id="device-list" aria-live="polite">' + DeviceListItems(state.deviceQuery) + '</div>' +
    '<p class="footnote">Your crew sees workouts and totals only. Heart rate details stay private to you unless you open a workout to share it.</p>';
}
