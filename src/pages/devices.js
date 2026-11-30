/* Devices · connect, sync and disconnect wearables.
   Two sections: Your devices (connected) and Available to connect. */
import {DEVICE_LIST} from '../data.js';
import {isConnected} from '../state.js';
import {DeviceRow, PageHeader} from '../components.js';

function Section(id, title, rows, empty){
  return '<section class="stack" aria-labelledby="' + id + '"><h2 class="h2" id="' + id + '">' + title + '</h2>' +
    (rows.length ? '<div class="list">' + rows.map(DeviceRow).join('') + '</div>' : '<p class="list__empty muted">' + empty + '</p>') +
    '</section>';
}

export function DevicesPage(){
  const mine = DEVICE_LIST.filter(function(d){ return isConnected(d.id); });
  const available = DEVICE_LIST.filter(function(d){ return !isConnected(d.id); });
  return PageHeader({
      title: 'Devices',
      lead: 'Workouts from every connected device land in your week automatically.'
    }) +
    '<div class="device-sections">' +
      Section('devices-mine', 'Your devices', mine, 'No devices connected yet.') +
      Section('devices-available', 'Available to connect', available, 'All your devices are connected.') +
    '</div>' +
    '<p class="footnote">Don\u2019t see your device? Keep it nearby with Bluetooth turned on, then try again.</p>';
}
