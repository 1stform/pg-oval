export type State = 'waiting' | 'making' | 'open' | 'check' | 'thaw' | 'snow' | 'event' | 'over'

// ICE NOTICE. To update the site, change these two lines, then rebuild.
// state: one of the names in the list below. updated: the date the crew posted the notice.
// While the state is 'open', the site follows the weekly hours by itself (src/lib/clock.ts).
const state: State = 'waiting'
const updated = '2026-12-18'

// The words shown for each state. Keep each headline line under about 14 letters so it fits inside the track.
type Message = {
  label: string
  headline: [string, string]
  note: string
  tone: 'red' | 'green' | 'orange' | 'blue'
}
export const messages: Record<State, Message> = {
  // Before the season
  waiting: {
    label: 'Closed',
    headline: ['No ice yet.', 'Too warm.'],
    note: 'Our crew needs a stretch of cold days to build 400 metres of natural ice. We’ll post an opening date once it’s ready.',
    tone: 'red',
  },
  making: {
    label: 'Closed, making ice',
    headline: ['Making ice.', 'Stay off it.'],
    note: 'It’s cold enough at last, and the crew is flooding the track in thin layers. Please keep off so each one can freeze smooth.',
    tone: 'blue',
  },
  // During the season
  open: {
    label: 'Open',
    headline: ['The ice is on.', 'Come skate.'],
    note: 'A warm afternoon can still close the track, so check here before you leave home.',
    tone: 'green',
  },
  check: {
    label: 'Check first',
    headline: ['Maybe today.', 'Check first.'],
    note: 'Weather or ice work may close the track at short notice. Look on Facebook before you leave home.',
    tone: 'orange',
  },
  thaw: {
    label: 'Closed, too warm',
    headline: ['Too soft.', 'Closed today.'],
    note: 'Warm weather has softened the ice, and skating on it now would ruin it. The crew will rebuild once the cold is back.',
    tone: 'red',
  },
  snow: {
    label: 'Closed, clearing snow',
    headline: ['Snowed in.', 'Digging out.'],
    note: 'The crew is clearing fresh snow off the track. We’ll post here when it’s ready to skate again.',
    tone: 'blue',
  },
  event: {
    label: 'Closed for an event',
    headline: ['Race day.', 'Back later.'],
    note: 'An event has the ice today. Public skating starts again once it finishes.',
    tone: 'orange',
  },
  // After the season
  over: {
    label: 'Closed for the season',
    headline: ['Ice is done.', 'Till winter.'],
    note: 'That’s the end of this season. Thank you to everyone who skated and to the crew who made the ice. We start again when the cold comes back.',
    tone: 'green',
  },
}

// PUBLIC_ICE_STATE lets us preview the other notices without editing this file. See the README.
const preview = import.meta.env?.PUBLIC_ICE_STATE as State | undefined
const current: State = preview && preview in messages ? preview : state
export const status = { date: updated, state: current, ...messages[current] }
export const updateDate = new Date(status.date + 'T12:00:00Z').toLocaleDateString('en-CA', {
  month: 'long',
  day: 'numeric',
  timeZone: 'America/Vancouver',
})
export const season = '2026–27'
export const rates = {
  single: { cash: 2, online: 2.5, pass: 25 },
  family: { cash: 5, online: 5.5, pass: 60 },
  rental: { cash: 5, online: 5.5 },
}
export const money = (n: number) => '$' + (Number.isInteger(n) ? n : n.toFixed(2))
export const pageHours = { from: 10, to: 20.5 }
export type Session = { kind: 'any' | 'long' | 'club' | 'crew'; from: number; to: number }
// Hours use a 24-hour clock. 20.5 is 8:30 pm.
const weekday: Session[] = [{ kind: 'any', from: 11, to: 20.5 }]
const weekend: Session[] = [
  { kind: 'long', from: 10, to: 12 },
  { kind: 'any', from: 12, to: 20.5 },
]
export const schedule: { day: string; sessions: Session[] }[] = [
  { day: 'Monday', sessions: weekday },
  { day: 'Tuesday', sessions: weekday },
  {
    day: 'Wednesday',
    sessions: [
      { kind: 'any', from: 11, to: 17 },
      { kind: 'crew', from: 17, to: 18 },
      { kind: 'club', from: 18, to: 19 },
      { kind: 'long', from: 19, to: 20.5 },
    ],
  },
  { day: 'Thursday', sessions: weekday },
  { day: 'Friday', sessions: weekday },
  { day: 'Saturday', sessions: weekend },
  { day: 'Sunday', sessions: weekend },
]
export const kinds: Record<Session['kind'], string> = {
  any: 'Any skates',
  long: 'Speed skates and Nordic blades only',
  club: 'Blizzard Speed Skating Club',
  crew: 'Ice crew at work',
}
export const time = (h: number, suffix = true) =>
  h === 12
    ? 'noon'
    : ((Math.floor(h) + 11) % 12) + 1 + (h % 1 ? ':30' : '') + (suffix ? (h < 12 ? ' am' : ' pm') : '')
export const range = ({ from, to }: { from: number; to: number }) =>
  time(from, from < 12 !== to < 12 || to === 12) + ' to ' + time(to)
export const capital = (text: string) => text[0].toUpperCase() + text.slice(1)
export const email = 'outdoorovalpg@gmail.com'
export const address = '4249 18th Avenue'
export const mail = (subject: string) => 'mailto:' + email + '?subject=' + encodeURIComponent(subject)
export const society = 'Outdoor Ice Oval Society of Prince George'
export const name = 'Prince George Outdoor Ice Oval'
const store = 'https://www.pgoval.ca/store/'
export const links = {
  facebook: 'https://www.facebook.com/skatewithuspg',
  instagram: 'https://www.instagram.com/outdooroval_pg/',
  maps: 'https://www.google.com/maps/dir/?api=1&destination=Prince+George+Outdoor+Ice+Oval+4249+18th+Avenue+Prince+George+BC',
  iceClub: 'https://www.pgblizzard.ca/',
  iceman: 'https://www.pgiceman.ca/',
  volunteer: 'https://form.jotform.com/243368611426053',
  donate: 'https://www.canadahelps.org/en/charities/QD-123084-city-of-prince-george/campaign/ice-oval/',
  rental: store + 'p13/Skate_Rental.html',
  admission: store + 'c6/Admission_Fee.html',
  gift: store + 'p12/Membership_Gift_Card.html',
  membership: [
    {
      title: 'Individual',
      price: rates.single.pass,
      copy: 'One season pass and one Society membership.',
      form: 'https://form.jotform.com/223198661221252',
      pay: store + 'p3/Individual_Membership_2026-2027_Season.html',
    },
    {
      title: 'Family',
      price: rates.family.pass,
      copy: 'Skating for your family, including up to two adults and two Society memberships.',
      form: 'https://form.jotform.com/223200724542242',
      pay: store + 'p2/Family_Membership_for_2026-2027_Season.html',
    },
  ],
}
export const photos = {
  canfor: 'A speed skater rounding the bend by the red roof of Canfor House',
  family: 'A parent lifting a young skater between her knees on the ice',
  speed: 'A long blade skater striding down the straightaway',
  aerial: 'Aerial view of the natural ice track behind the CN Centre',
  pair: 'Two skaters crossing the ice together in the winter sun',
  laps: 'Skaters following the bend around to Canfor House',
  skate: 'An adult and a child holding hands on the ice',
  club: 'A skater helping a child outside the red equipment building',
  picnic: 'A family at a blue picnic table outside the equipment building',
  laces: 'A skater lacing up at the rinkside benches',
  benches: 'Boots and skates lining the benches at the edge of the track',
  training: 'A skater gliding along the straightaway',
  blue: 'A child in a blue snowsuit skating ahead of an adult',
  coaching: 'An adult crouched on the ice encouraging a young skater',
  friends: 'Two friends on the ice under a winter sky',
  track: 'Skaters on the far side of the Oval with the forest behind them',
}
export type Photo = keyof typeof photos
