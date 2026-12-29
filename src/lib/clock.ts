// What the site says at each hour while the notice is 'open'. Everything here is worked out from the weekly schedule.
import { schedule, time, range, type Session, type State } from '../data/oval'

export type Scene = Exclude<State, 'open'> | 'before' | 'open' | 'last' | 'long' | 'club' | 'crew' | 'night'
type Cast = {
  skaters: number
  tone?: 'green' | 'orange' | 'blue'
  truck?: boolean
  marks?: boolean
  together?: boolean
  button?: string
}
/** Who is on the track in each scene, what the button under the message says, and the colour of the sign by the hour. */
export const casts: Record<Scene, Cast> = {
  waiting: { skaters: 0, button: 'Skate a lap anyway' },
  making: { skaters: 0, truck: true, button: 'Flood a lap' },
  check: { skaters: 2, marks: true, button: 'Skate a lap' },
  thaw: { skaters: 0 },
  snow: { skaters: 0, truck: true, button: 'Clear a lap' },
  event: { skaters: 4, marks: true, together: true, button: 'Race a lap' },
  over: { skaters: 0 },
  before: { skaters: 0, tone: 'blue' },
  open: { skaters: 5, tone: 'green', marks: true, button: 'Skate a lap' },
  last: { skaters: 2, tone: 'green', marks: true, button: 'Skate a lap' },
  long: { skaters: 3, tone: 'orange', marks: true, button: 'Skate a lap' },
  club: { skaters: 4, tone: 'orange', marks: true, together: true, button: 'Skate a lap' },
  crew: { skaters: 0, tone: 'blue', truck: true, marks: true, button: 'Flood a lap' },
  night: { skaters: 0, tone: 'blue', marks: true },
}

export type Moment = { day: number; hour: number }
/** The weekday (Monday is 0) and hour in Prince George. */
export function local(date = new Date()): Moment {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      weekday: 'long',
      hour: 'numeric',
      minute: 'numeric',
      hourCycle: 'h23',
      timeZone: 'America/Vancouver',
    })
      .formatToParts(date)
      .map((p) => [p.type, p.value]),
  )
  return {
    day: schedule.findIndex((d) => d.day === parts.weekday),
    hour: +parts.hour + +parts.minute / 60,
  }
}

const short = (h: number) => (h === 12 ? 'noon' : time(h, false))
const anySkates = (sessions: Session[]) => sessions.find((s) => s.kind === 'any')!

export function today({ day }: Moment) {
  return 'Regular hours today are ' + range(anySkates(schedule[day].sessions)) + '.'
}

export function sceneAt({ day, hour }: Moment): { scene: Scene; headline: [string, string]; line: string } {
  const { sessions } = schedule[day]
  const next = schedule[(day + 1) % 7].sessions
  const first = sessions[0]
  const close = sessions[sessions.length - 1].to
  const tomorrow = 'Any skates again tomorrow, ' + range(anySkates(next)) + '.'
  if (hour < first.from)
    return first.kind === 'any'
      ? {
          scene: 'before',
          headline: ['Lace up.', 'Opens at ' + short(first.from) + '.'],
          line: today({ day, hour }),
        }
      : {
          scene: 'before',
          headline: ['Long blades', 'start at ' + short(first.from) + '.'],
          line: 'Any skates from ' + range(anySkates(sessions)) + '.',
        }
  const index = sessions.findIndex((s) => hour >= s.from && hour < s.to)
  if (index < 0)
    return {
      scene: 'night',
      headline: ['Closed now.', 'Back at ' + short(next[0].from) + '.'],
      line:
        next[0].kind === 'any'
          ? 'Open tomorrow, ' + range(next[0]) + '.'
          : 'Long blades tomorrow, ' + range(next[0]) + '. Any skates after that.',
    }
  const { kind, to } = sessions[index]
  const later = sessions.slice(index + 1)
  if (kind === 'any')
    return to === close && hour >= close - 0.5
      ? { scene: 'last', headline: ['Last laps.', 'Closes ' + short(close) + '.'], line: tomorrow }
      : {
          scene: 'open',
          headline: ['The ice is on.', 'Come skate.'],
          line: 'Any skates until ' + time(to) + ' today.',
        }
  if (kind === 'long') {
    const any = later.find((s) => s.kind === 'any')
    return {
      scene: 'long',
      headline: ['Long blades', 'until ' + short(to) + '.'],
      line: any ? 'Any skates from ' + range(any) + '.' : tomorrow,
    }
  }
  if (kind === 'club')
    return {
      scene: 'club',
      headline: ['Club night.', 'Until ' + time(to) + '.'],
      line: later[0] ? 'Long blades ' + range(later[0]) + '. ' + tomorrow : tomorrow,
    }
  return {
    scene: 'crew',
    headline: ['Crew on ice.', 'Stay off.'],
    line: 'Fresh ice for the Blizzard club at ' + time(to) + '. ' + tomorrow,
  }
}
