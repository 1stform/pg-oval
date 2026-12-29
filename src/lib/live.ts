// Keeps the ice notice in step with the clock while visitors have the page open.
import { status } from '../data/oval'
import { casts, local, sceneAt, today, type Scene } from './clock'

// Review builds accept ?now=2027-01-13T17:30 so every hour can be checked. The public site ignores it.
const preview = import.meta.env.DEV || import.meta.env.PUBLIC_ICE_STATE
const asked = preview && new URLSearchParams(location.search).get('now')
function now() {
  if (!asked) return local()
  const date = new Date(asked + ':00Z')
  return { day: (date.getUTCDay() + 6) % 7, hour: date.getUTCHours() + date.getUTCMinutes() / 60 }
}

function update() {
  const moment = now()
  let scene = status.state as Scene
  let line = status.state === 'check' ? today(moment) : ''
  if (status.state === 'open') {
    const live = sceneAt(moment)
    ;({ scene, line } = live)
    document.querySelectorAll('[data-headline]').forEach((el) => {
      ;[...el.children].forEach((part, i) => (part.textContent = live.headline[i]))
    })
  }
  // A notice that depends on the day goes stale quickly, so say how old it is.
  const age = Math.floor((Date.now() - Date.parse(status.date + 'T12:00:00-08:00')) / 864e5)
  const stale = !asked && age > 3 && ['open', 'check', 'snow', 'event'].includes(status.state)
  if (stale)
    line += ' Posted ' + age + ' days ago' + (status.state === 'check' ? '.' : ', so check Facebook first.')
  document.querySelectorAll<HTMLElement>('[data-live]').forEach((el) => {
    el.textContent = line.trim().replace(/(\d) (am|pm)/g, '$1\u00a0$2')
    el.hidden = !line
  })
  const tone = casts[scene].tone
  if (tone) document.querySelectorAll('.notice').forEach((el) => (el.className = 'sign notice ' + tone))
  const chart = document.querySelector<HTMLElement>('.week')
  chart?.querySelector('[aria-current]')?.removeAttribute('aria-current')
  const row = chart?.querySelectorAll<HTMLElement>('.days > li')[moment.day]
  row?.setAttribute('aria-current', 'date')
  const needle = chart?.querySelector<HTMLElement>('.needle')
  if (needle && row) {
    const [from, to] = [+needle.dataset.from!, +needle.dataset.to!]
    needle.hidden = status.state !== 'open' || moment.hour < from || moment.hour > to
    needle.style.left = ((moment.hour - from) / (to - from)) * 100 + '%'
    row.querySelector('.bars')!.append(needle)
  }
  const root = document.documentElement
  if (root.dataset.scene === scene) return
  root.dataset.scene = scene
  document.dispatchEvent(new CustomEvent('scene'))
}
update()
setInterval(update, 30000)
document.addEventListener('visibilitychange', () => document.hidden || update())
