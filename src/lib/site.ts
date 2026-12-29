export const url = (path = '') => import.meta.env.BASE_URL.replace(/\/$/, '') + '/' + path.replace(/^\//, '')
export const href = (path: string) => {
  if (import.meta.env.BASE_URL !== '/' && path.startsWith('/documents/')) {
    return 'https://www.pgoval.ca/uploads/5/5/5/2/55526709/' + path.slice('/documents/'.length)
  }
  return path.startsWith('/') ? url(path) : path
}
export const pages = {
  visit: {
    label: 'Plan your visit',
    image: 'skate',
    intro: 'From lacing up at Canfor House to your first lap, here’s how a day at the Oval works.',
  },
  hours: {
    label: 'Hours and ice conditions',
    image: 'laps',
    intro: 'Check the latest ice update before you head out. The weather can change our hours.',
  },
  admission: {
    label: 'Admission and fees',
    image: 'pair',
    intro:
      'Pay for a single skate or pick up a season pass. Every visit helps volunteers keep the track in shape.',
  },
  rentals: {
    label: 'Skate rentals',
    image: 'laces',
    intro:
      'Try a longer blade for an afternoon. Volunteers run the rental desk on weekends when the Oval is open.',
  },
  rules: {
    label: 'Skating rules',
    image: 'speed',
    intro:
      'Everyone moves counterclockwise. Keep an eye out when you cross the track and pass on the outside.',
  },
  faq: {
    label: 'Common questions',
    image: 'picnic',
    intro: 'What to bring, where to change and how to share the ice.',
  },
  membership: {
    label: 'Memberships',
    image: 'family',
    intro:
      'A season pass covers your skating and makes you a member of the Outdoor Ice Oval Society of Prince George.',
  },
  events: {
    label: 'Events',
    image: 'friends',
    intro: 'From long track races to a disco on ice, the Oval brings Prince George together in winter.',
  },
  volunteer: {
    label: 'Volunteer',
    image: 'club',
    intro:
      'The people who flood the track, repair the equipment and fit skates are all volunteers. Join us for a shift.',
  },
  about: {
    label: 'About the Oval',
    image: 'aerial',
    intro:
      'A 400-metre natural ice track behind the CN Centre, open to first-time skaters and long track racers alike.',
  },
  society: {
    label: 'The Society',
    image: 'benches',
    intro:
      'The Outdoor Ice Oval Society of Prince George looks after the track in partnership with the City of Prince George.',
  },
  'chill-the-oval': {
    label: 'Chill the Oval',
    image: 'track',
    intro:
      'Help bring refrigeration to the Oval so skaters can count on a longer season, even in a warm winter.',
  },
  contact: {
    label: 'Location and contact',
    image: 'canfor',
    intro: 'Find us behind the CN Centre in Prince George, British Columbia.',
  },
  gallery: {
    label: 'Photo gallery',
    image: 'coaching',
    intro: 'First steps, fast laps and a look at the track from above.',
  },
} as const
export type Page = keyof typeof pages
export const pathFor = (page: Page) => url(page + '/')
export const groups: { title: string; items: Page[] }[] = [
  { title: 'Skating', items: ['visit', 'hours', 'admission', 'rentals', 'rules', 'faq'] },
  { title: 'Community', items: ['membership', 'events', 'volunteer', 'chill-the-oval'] },
  { title: 'About', items: ['about', 'society', 'gallery', 'contact'] },
]
export const nav: [Page, string][] = [
  ['hours', 'Hours'],
  ['admission', 'Admission'],
  ['rentals', 'Rentals'],
  ['membership', 'Memberships'],
  ['events', 'Events'],
  ['volunteer', 'Volunteer'],
  ['chill-the-oval', 'Chill the Oval'],
  ['about', 'About'],
]
