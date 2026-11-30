/* ==========================================================================
   Data · sample people, workouts and devices for the demo.
   Nothing here touches the DOM. Swap this module for a real API later and the
   pages keep working as long as the shapes stay the same.
   ========================================================================== */

/* tone = the design token for this person's colour. Colour means a role, not
   an identity: you are one colour, every friend shares another. Status
   (goal hit, paused) is shown separately by the tiles and cards.
   photo = a file in assets/avatars/ (optional; the avatar falls back to an initial). */
export const PEOPLE = {
  me:    {id:'me',    name:'Jane',  goal:3, tone:'--color-person-me',        device:'Garmin', photo:'me.jpg'},
  maya:  {id:'maya',  name:'Maya',  goal:4, tone:'--color-person-friend',  device:'Apple Watch', photo:'maya.jpg'},
  dev:   {id:'dev',   name:'Dave',  goal:4, tone:'--color-person-friend',  device:'Fitbit', photo:'dev.jpg'},
  sam:   {id:'sam',   name:'Sam',   goal:3, tone:'--color-person-friend',  device:'Garmin', photo:'sam.jpg', paused:true},
  priya: {id:'priya', name:'Priya', goal:4, tone:'--color-person-friend',  device:'Oura', photo:'priya.jpg'}
};

export const DEFAULT_NAME = 'Jane';

/* Friends shown on Home and Crew, in display order */
export const CREW = ['maya','dev','sam','priya'];

/* The demo is frozen on Sunday Nov 29, 2026.
   This week: Mon Nov 23 to Sun Nov 29. Last week: Mon Nov 16 to Sun Nov 22. */
export const DAYS = ['M','T','W','T','F','S','S'];
export const TODAY_IDX = 6;
export const TODAY_LABEL = 'Sunday, Nov 29';
export const WEEK_LABEL = 'Nov 23 to 29';
export const WEEK_YEAR = 2026;
export const WEEK_MONTH = 10; /* zero-based: November */
export const WEEK_START_DAY = {this:23, last:16};
export const WEEKS_SHOWN = 5;   /* one month on the timeline at a time */
export const WEEKS_ON_GOAL = '6 of 8';
/* Weeks in a row on goal BEFORE this one. This week adds 1 once the goal is hit. */
export const STREAK_BEFORE_THIS_WEEK = 5;

/* Older weeks for the timeline. Index 0 is two weeks back, then further back.
   Seven characters per week, Monday first, 1 = a workout that day. Last week and
   this week come from WORKOUTS below. Goals are assumed unchanged.
   Jane: five weeks on goal before this one, then two missed (6 of 8 weeks). */
export const HISTORY = {
  me:    ['1010100','0101010','1100101','1010100','0100100','0001001','1010100','1101000','0010010','1010101','1100100','0101010','1000110'],
  maya:  ['1101100','1010110','1110100','0101011','1101001','1100110','0110101','1101100','1011010','0101110','1110001','1010101','1101100'],
  dev:   ['1010101','0110100','1001010','1100100','0101010','1010011','0011010','1010100','1100101','0010110','1101000','0100110','1010100'],
  priya: ['1011001','1010100','0101010','1100101','0011100','1010101','1101001','0110010','1011000','1100110','0101001','1010110','1101010'],
  sam:   ['1010100','0101010','1010100','0100100','1010110','0011010','1100100','1010100','0100110','1010101','0101100','1100010','1010100']
};

/* Specific models, as they would show up nearby. battery = % shown once connected. */
export const DEVICE_LIST = [
  {id:'apple',  name:'Apple Watch Series 9',  battery:82},
  {id:'google', name:'Fitbit Charge 6',       battery:91},
  {id:'garmin', name:'Garmin Forerunner 265', battery:64},
  {id:'oura',   name:'Oura Ring 4',           battery:57}
];

/* Workouts. d = day index within the week (0 = Monday). km of 0 means no distance. */
export const WORKOUTS = [];
function W(who, week, d, type, mins, kcal, hr, km, note, time){
  WORKOUTS.push({
    id: who + '-' + week + '-' + d,
    who: who, week: week, d: d, type: type,
    mins: mins, kcal: kcal, hr: hr, km: km,
    note: note || '', time: time || '7:10 AM',
    device: PEOPLE[who].device
  });
}

W('me','this',0,'Run',38,402,156,4.8,'Easy pace, legs felt good.','7:05 AM');
W('me','this',2,'Strength',45,280,122,0,'Lower body day.','6:30 PM');
W('me','this',4,'Yoga',30,120,98,0,'Slow flow after a long week.','8:00 AM');
W('me','last',1,'Run',30,318,152,3.9,'','7:15 AM');
W('me','last',3,'Strength',40,250,118,0,'','6:45 PM');
W('me','last',5,'Walk',55,210,104,4.2,'Long walk, no phone.','10:20 AM');

W('maya','this',0,'Pilates',50,240,110,0,'Reformer class.','6:00 PM');
W('maya','this',1,'Run',42,445,162,6.1,'Tempo intervals.','6:40 AM');
W('maya','this',3,'Climb',90,520,134,0,'Finally sent the purple route.','7:30 PM');
W('maya','this',5,'Walk',60,230,102,5.0,'','9:15 AM');
W('maya','last',0,'Run',35,370,158,5.2,'','6:40 AM');
W('maya','last',2,'Pilates',50,240,108,0,'','6:00 PM');
W('maya','last',4,'Climb',75,430,130,0,'','7:00 PM');

W('dev','this',0,'Run',35,380,160,5.0,'','6:50 AM');
W('dev','this',2,'Cycle',60,540,141,20.4,'Windy on the way back.','5:45 PM');
W('dev','this',5,'Swim',40,350,128,1.5,'','8:10 AM');
W('dev','last',1,'Run',32,340,157,4.6,'','6:50 AM');
W('dev','last',4,'Cycle',55,490,139,18.0,'','5:30 PM');

W('priya','this',1,'Strength',55,330,125,0,'New program, week 2.','7:00 AM');
W('priya','last',0,'Strength',55,320,124,0,'','7:00 AM');
W('priya','last',2,'Run',28,300,155,4.1,'','7:10 AM');
W('priya','last',3,'Yoga',40,150,96,0,'','7:30 PM');
W('priya','last',5,'Tennis',70,480,138,0,'Doubles with the Saturday group.','10:00 AM');

W('sam','last',0,'Run',30,330,154,4.4,'','6:45 AM');
W('sam','last',2,'Yoga',45,160,95,0,'','6:30 PM');
W('sam','last',4,'Tennis',60,410,136,0,'','5:30 PM');
