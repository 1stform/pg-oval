import { test, expect, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { links, photos, rates, money, status, messages, schedule, type State } from '../src/data/oval'
import { seasons } from '../src/data/history'
import { sceneAt } from '../src/lib/clock'
import { pages } from '../src/lib/site'
const routes = ['/', ...Object.keys(pages).map((p) => '/' + p + '/'), '/404.html']
test('Built pages, assets, text and viewport', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('response', (r) => {
    if (!r.ok() && r.status() !== 304) errors.push(r.url())
  })
  for (const route of routes) {
    await page.goto(route)
    await expect(page.locator('h1')).toHaveCount(1)
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /.{12,}/)
    await page.evaluate(async () => {
      await document.fonts.ready
      await Promise.all(
        [...document.images]
          .filter((i) => i.id !== 'viewer')
          .map((i) => {
            i.loading = 'eager'
            return i.decode()
          }),
      )
    })
    expect(
      await page.evaluate(() =>
        ['900 48px Besley', '400 18px Overpass'].map(
          (font) =>
            document.fonts.check(font) &&
            [...document.fonts].some(
              (f) => font.includes(f.family.replaceAll('"', '')) && f.status === 'loaded',
            ),
        ),
      ),
    ).toEqual([true, true])
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
      route,
    ).toBeLessThanOrEqual(1)
  }
  expect(errors).toEqual([])
})
test('Small screen layouts and intermediate widths', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium')
  for (const width of [320, 375, 681, 961, 1024, 1200, 1241, 1280, 1920]) {
    await page.setViewportSize({ width, height: 900 })
    for (const route of width === 320 ? routes : ['/', '/hours/', '/membership/', '/admission/']) {
      await page.goto(route)
      await page.evaluate(() => document.fonts.ready)
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
        width + ' ' + route,
      ).toBeLessThanOrEqual(1)
      const clipped = await page.locator('.sessions li').evaluateAll((items) =>
        items
          .filter((i) => getComputedStyle(i.querySelector('.hours-text')!).position !== 'absolute')
          .filter((i) => {
            const text = i.querySelector('.hours-text')!.getBoundingClientRect()
            return text.right > i.getBoundingClientRect().right + 0.5
          })
          .map((i) => i.textContent),
      )
      expect(clipped, 'hours at ' + width + ' ' + route).toEqual([])
    }
  }
})
test('Navigation, timetable, old links', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('h1')).toContainText(status.headline.join(' '))
  await expect(page.locator('.lap-button')).toBeHidden()
  const menu = page.getByRole('button', { name: 'Menu', exact: true })
  const panel = page.locator('#all-pages')
  if (await menu.isVisible()) {
    await menu.click()
    await expect(panel.getByRole('link')).toHaveCount(Object.keys(pages).length)
    await page.keyboard.press('Escape')
    await expect(panel).toBeHidden()
    await expect(menu).toBeFocused()
    await menu.click()
    await panel.getByRole('link', { name: pages.hours.label }).click()
  } else await page.locator('.main-nav').getByRole('link', { name: 'Hours' }).click()
  await expect(page).toHaveURL(/hours\/$/)
  await expect(page.locator('.notice h2')).toContainText('Ice notice: ' + status.label)
  await expect(page.locator('.seasons tbody tr')).toHaveCount(seasons.length)
  await expect(page.locator('.seasons tbody tr').last()).toContainText('32')
  const days = page.locator('.days > li')
  await expect(days).toHaveCount(7)
  await expect(page.locator('.days > [aria-current=date]')).toHaveCount(1)
  await expect(days.nth(2).locator('.sessions li')).toHaveText([
    '11 am to 5 pm',
    /^5 to 6 pm, Ice crew/,
    /^6 to 7 pm, Blizzard/,
    /^7 to 8:30 pm, Speed skates/,
  ])
  await expect(days.nth(5).locator('.sessions li')).toHaveText([/^10 am to noon, Speed/, 'Noon to 8:30 pm'])
  await page.goto('/skating.html')
  await expect(page).toHaveURL(/visit\/$/)
  await page.goto('/paper-membership.html')
  await expect(page).toHaveURL(/membership\/#paper$/)
})
test('Visit cost calculator, official applications and store', async ({ page }) => {
  await page.goto('/admission/')
  await expect(page.locator('table')).toContainText(money(rates.family.online))
  await expect(page.locator('main a[href*="/store/"]').first()).toHaveAttribute('href', links.admission)
  await expect(page.locator('output')).toHaveText('Paying per visit saves you $1.')
  await page.selectOption('select[name=kind]', 'family')
  await expect(page.locator('output')).toHaveText('Both options cost the same.')
  await page.selectOption('select[name=payment]', 'online')
  await expect(page.locator('output')).toHaveText('A season pass saves you $6.')
  await page.locator('input[type=range]').press('ArrowRight')
  await expect(page.locator('output')).toHaveText('A season pass saves you $11.50.')
  await page.goto('/membership/')
  const urls = await page
    .locator('.plans a')
    .evaluateAll((items) => items.map((a) => (a as HTMLAnchorElement).href))
  expect(urls).toEqual(links.membership.flatMap((m) => [m.form, m.pay]))
  for (const [route, href] of [
    ['volunteer', links.volunteer],
    ['chill-the-oval', links.donate],
    ['rentals', links.rental],
    ['contact', links.maps],
  ]) {
    await page.goto('/' + route + '/')
    await expect(page.locator('main a.action.button').first()).toHaveAttribute('href', href)
  }
})
test('FAQ, keyboard and photo viewer', async ({ page }) => {
  await page.goto('/faq/')
  await page.locator('main summary').first().click()
  await expect(page.locator('main details p').first()).toBeVisible()
  await page.goto('/gallery/')
  await page.locator('.gallery a').first().click()
  const viewer = page.getByRole('dialog')
  await expect(viewer).toBeVisible()
  await expect(viewer).toContainText(photos.canfor)
  await page.keyboard.press('ArrowLeft')
  await expect(viewer).toContainText(photos.track)
  await viewer.getByRole('button', { name: 'Next photo' }).click()
  await expect(viewer).toContainText(photos.canfor)
  await page.keyboard.press('Escape')
  await expect(viewer).toBeHidden()
})
for (const colorScheme of ['light', 'dark'] as const)
  test('Automated accessibility checks on all pages – ' + colorScheme, async ({ page, browserName }) => {
    test.skip(browserName === 'firefox')
    await page.emulateMedia({ colorScheme })
    for (const route of routes) {
      await page.goto(route)
      await page.evaluate(() => document.fonts.ready)
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze()
      expect
        .soft(
          results.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
          route,
        )
        .toEqual([])
    }
  })

test('Logo and theme follow the device until the visitor selects a mode', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('/')
  const toggle = page.getByRole('button', { name: 'Night mode' })
  async function checkTheme(mode: 'day' | 'night') {
    await expect(page.locator('html')).toHaveAttribute('data-theme', mode)
    await expect(toggle).toHaveAttribute('aria-pressed', String(mode === 'night'))
    await expect(page.locator('header .logo img:visible')).toHaveAttribute(
      'src',
      '/brand/pg-oval-primary-' + mode + '.svg',
    )
    await expect(page.locator('footer img')).toHaveAttribute('src', '/brand/pg-oval-primary-night.svg')
  }
  await checkTheme('day')
  await page.emulateMedia({ colorScheme: 'dark' })
  await checkTheme('night')
  await toggle.click()
  await checkTheme('day')
  await page.goto('/admission/')
  await checkTheme('day')
  await toggle.focus()
  await page.keyboard.press('Space')
  await checkTheme('night')
  await page.emulateMedia({ colorScheme: 'light' })
  await page.reload()
  await checkTheme('night')
  await expect(page.locator('#compare')).toBeVisible()
})
test('Header fits with a mode button at every breakpoint', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium')
  await page.goto('/')
  await page.evaluate(() => document.fonts.ready)
  for (const width of [320, 360, 375, 381, 390, 680, 768, 960, 1080, 1081, 1141, 1280, 1440]) {
    await page.setViewportSize({ width, height: 820 })
    const layout = await page.locator('.header-wrap').evaluate((el) => {
      const logo = el.querySelector('.logo')!.getBoundingClientRect()
      const actions = el.querySelector('.header-actions')!.getBoundingClientRect()
      const nav = el.querySelector('nav')!.getBoundingClientRect()
      return {
        right: actions.right,
        height: el.getBoundingClientRect().height,
        width: logo.width,
        gap: nav.width ? actions.left - nav.right : actions.left - logo.right,
      }
    })
    expect(layout.width, 'logo at ' + width).toBeGreaterThanOrEqual(132)
    expect(layout.right, 'header at ' + width).toBeLessThanOrEqual(width)
    expect(layout.height, 'height at ' + width).toBeLessThanOrEqual(86)
    expect(layout.gap, 'spacing at ' + width).toBeGreaterThanOrEqual(4)
  }
})

const states = 'http://127.0.0.1:4338/'
test('The lap runs, stops and starts again', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const button = page.locator('.lap-button')
  const skater = page.locator('.plan:visible .skater').first()
  // Nobody is on the track before the season until a visitor asks for a lap.
  await page.goto(states + 'waiting/')
  await expect(button).toHaveText('Skate a lap anyway')
  await expect(skater).toBeHidden()
  await button.click()
  await expect(skater).toBeVisible()
  await button.click()
  await expect(button).toHaveText('Skate a lap anyway')
  await page.goto(states + 'open/?now=2027-01-11T14:00')
  await expect(button).toHaveText('Stop')
  const moving = await skater.getAttribute('transform')
  await expect(skater).not.toHaveAttribute('transform', moving!)
  await button.click()
  await expect(button).toHaveText('Skate a lap')
})
test('Every minute of the week has a notice that fits', () => {
  for (let day = 0; day < 7; day++)
    for (let minute = 0; minute < 1440; minute++) {
      const { headline, line } = sceneAt({ day, hour: minute / 60 })
      for (const words of headline) expect(words.length, words).toBeLessThanOrEqual(14)
      expect(line, day + ' ' + minute).toMatch(/\.$/)
      expect(line + headline).not.toMatch(/undefined|NaN/)
    }
  expect(schedule.map((d) => d.day)[0]).toBe('Monday')
})
/** The words must stay inside the track wherever they are drawn on it. */
async function fits(page: Page, name: string, sizes: number[]) {
  for (const width of sizes) {
    await page.setViewportSize({ width, height: 900 })
    await page.evaluate(() => document.fonts.ready)
    const room = await page.evaluate(() => {
      const rink = [...document.querySelectorAll('.rink')]
        .map((r) => r.getBoundingClientRect())
        .find((r) => r.width)!
      const words = document.querySelector('.infield')!.getBoundingClientRect()
      const lines = [...document.querySelectorAll('.home .lines > span')].map((l) => {
        const range = document.createRange()
        range.selectNodeContents(l)
        return range.getClientRects().length
      })
      return { edges: [words.top - rink.top, rink.bottom - words.bottom].map(Math.round), lines }
    })
    expect(Math.min(...room.edges), name + ' at ' + width + ': ' + room.edges).toBeGreaterThanOrEqual(8)
    expect(room.lines, name + ' wraps at ' + width).toEqual([1, 1])
  }
}
const widths = [320, 360, 390, 430, 620, 1241, 1280, 1440, 1920, 2560]
for (const state of Object.keys(messages) as State[])
  test('Ice notice: ' + state, async ({ page, browserName }) => {
    const headline = messages[state].headline.join(' ')
    const query = state === 'open' ? '?now=2027-01-11T14:00' : ''
    const site = states + state + '/'
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.goto(site + query)
    await expect(page.locator('h1')).toContainText(headline)
    await fits(page, state, browserName === 'chromium' ? widths : [390, 1440])
    await page.goto(site + 'hours/' + query)
    await expect(page.locator('.notice h2')).toContainText(headline)
    await expect(page.locator('.notice')).toHaveClass(new RegExp(messages[state].tone))
    if (browserName === 'firefox') return
    for (const colorScheme of ['light', 'dark'] as const)
      for (const path of ['', 'hours/']) {
        await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' })
        await page.goto(site + path + query)
        await page.evaluate(() => document.fonts.ready)
        const { violations } = await new AxeBuilder({ page }).analyze()
        expect
          .soft(
            violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
            path + colorScheme,
          )
          .toEqual([])
      }
  })
test('While open, the notice follows the clock', async ({ page, browserName }) => {
  test.setTimeout(120000)
  for (const [at, headline, line, skaters, tone] of [
    ['2027-01-11T09:00', 'Lace up. Opens at 11.', 'Regular hours today are 11 am to 8:30 pm.', 0, 'blue'],
    ['2027-01-11T14:00', 'The ice is on. Come skate.', 'Any skates until 8:30 pm today.', 5, 'green'],
    [
      '2027-01-11T20:10',
      'Last laps. Closes 8:30.',
      'Any skates again tomorrow, 11 am to 8:30 pm.',
      2,
      'green',
    ],
    ['2027-01-11T21:30', 'Closed now. Back at 11.', 'Open tomorrow, 11 am to 8:30 pm.', 0, 'blue'],
    ['2027-01-13T17:20', 'Crew on ice. Stay off.', 'Fresh ice for the Blizzard club at 6 pm.', 0, 'blue'],
    ['2027-01-13T18:30', 'Club night. Until 7 pm.', 'Long blades 7 to 8:30 pm.', 4, 'orange'],
    ['2027-01-13T19:30', 'Long blades until 8:30.', 'Any skates again tomorrow', 3, 'orange'],
    ['2027-01-15T22:00', 'Closed now. Back at 10.', 'Long blades tomorrow, 10 am to noon.', 0, 'blue'],
    ['2027-01-16T08:30', 'Long blades start at 10.', 'Any skates from noon to 8:30 pm.', 0, 'blue'],
    ['2027-01-16T10:45', 'Long blades until noon.', 'Any skates from noon to 8:30 pm.', 3, 'orange'],
  ] as const) {
    await page.goto(states + 'open/?now=' + at)
    await expect(page.locator('h1')).toContainText(headline)
    await expect(page.locator('.live')).toContainText(line)
    await expect(page.locator('.plan:visible .skater[display=inline]')).toHaveCount(skaters)
    if (browserName === 'chromium') {
      await fits(page, at, [320, 390, 1241, 1440])
      await page.goto(states + 'open/hours/?now=' + at)
    } else await page.goto(states + 'open/hours/?now=' + at)
    await expect(page.locator('.notice')).toHaveClass('sign notice ' + tone)
    const hour = +at.slice(11, 13) + +at.slice(14) / 60
    const needle = page.locator('.days > [aria-current=date] .needle')
    if (hour >= 10 && hour <= 20.5) await expect(needle).toBeVisible()
    else await expect(page.locator('.needle')).toBeHidden()
  }
})
test('The public site ignores preview times', async ({ page }) => {
  await page.goto('/?now=2027-01-11T14:00')
  await expect(page.locator('h1')).toContainText(status.headline.join(' '))
})
