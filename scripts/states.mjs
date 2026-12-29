// Builds the site once for each ice notice into .work/states, with an index page that links to every scenario.
import { execFile } from 'node:child_process'
import { rmSync, writeFileSync } from 'node:fs'
import { promisify } from 'node:util'
const run = promisify(execFile)
const states = ['waiting', 'making', 'open', 'check', 'thaw', 'snow', 'event', 'over']
// Moments worth looking at while the ice is open. The dates are in the week of January 11, 2027.
export const moments = [
  ['Weekday, before opening', '2027-01-11T09:00'],
  ['Weekday afternoon', '2027-01-11T14:00'],
  ['Last half hour', '2027-01-11T20:10'],
  ['After closing', '2027-01-11T21:30'],
  ['Wednesday, crew flooding', '2027-01-13T17:20'],
  ['Wednesday, club practice', '2027-01-13T18:30'],
  ['Wednesday, long blades', '2027-01-13T19:30'],
  ['Weekend, before opening', '2027-01-16T08:30'],
  ['Weekend morning, long blades', '2027-01-16T10:45'],
]
const build = (state) =>
  run('npx', ['astro', 'build', '--silent'], {
    env: { ...process.env, GITHUB_PAGES_URL: '', PUBLIC_ICE_STATE: state },
  })
rmSync('.work/states', { recursive: true, force: true })
for (const state of states) await build(state)
const link = (label, to) =>
  `<li><a href="${to}">${label}</a> <a href="${to.replace('/?', '/hours/?').replace(/\/$/, '/hours/')}">hours page</a></li>`
writeFileSync(
  '.work/states/index.html',
  `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Every ice notice</title><style>body{font:18px/1.7 system-ui;max-width:40em;margin:2em auto;padding:0 1em}li a+a{margin-left:1em;font-size:.85em}</style><h1>Every ice notice</h1><h2>Posted by the crew</h2><ul>${states
    .filter((s) => s !== 'open')
    .map((s) => link(s, s + '/'))
    .join('')}</ul><h2>Open, through the week</h2><ul>${moments
    .map(([label, at]) => link(label, 'open/?now=' + at))
    .join('')}</ul></html>`,
)
console.log('Built ' + states.length + ' notices in .work/states')
