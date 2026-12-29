import { chromium } from '@playwright/test'
import { mkdirSync } from 'node:fs'
const base = process.env.SITE || 'http://127.0.0.1:4321/'
mkdirSync('review', { recursive: true })
const browser = await chromium.launch()
try {
  for (const [name, width, height] of [
    ['desktop', 1440, 940],
    ['tablet', 820, 1100],
    ['mobile', 390, 844],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height },
      reducedMotion: 'reduce',
      colorScheme: 'light',
    })
    for (const path of ['', 'visit', 'hours', 'membership', 'admission', 'gallery']) {
      await page.goto(base + (path ? path + '/' : ''))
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
      const snap = (id, fullPage = false) =>
        page.screenshot({ path: 'review/' + id + '.jpg', type: 'jpeg', quality: 90, fullPage })
      await snap((path ? path + '-' : '') + name, true)
      await page.emulateMedia({ colorScheme: 'dark' })
      await snap((path ? path + '-' : '') + 'night-' + name, true)
      if (!path) await snap('hero-night-' + name)
      await page.emulateMedia({ colorScheme: 'light' })
      if (!path) {
        await snap('hero-' + name)
        if (width > 1080) continue
        await page.locator('.menu').click()
        await snap('menu-' + name)
      }
    }
    await page.close()
  }
} finally {
  await browser.close()
}
