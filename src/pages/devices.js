/* Devices · connect, sync and disconnect wearables. */
import {DEVICE_LIST} from '../data.js';
import {connectedDevices} from '../state.js';
import {DeviceRow, PageHeader} from '../components.js';

export function DevicesPage(){
  return PageHeader({
      title: 'Devices',
      lead: 'Workouts from every connected device land in your week automatically. ' + connectedDevices().length + ' connected.'
    }) +
    '<div class="list">' + DEVICE_LIST.map(DeviceRow).join('') + '</div>' +
    '<p class="footnote">Your crew sees workouts and totals only. Heart rate details stay private to you unless you open a workout to share it.</p>';
}
