import { defineConfig } from '@playwright/test'
const baseURL = 'http://127.0.0.1:4337'
export default defineConfig({
  testDir: 'tests',
  timeout: 90000,
  workers: 3,
  retries: 0,
  use: {
    baseURL,
    timezoneId: 'America/Vancouver',
    reducedMotion: 'reduce',
    actionTimeout: 5500,
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'chromium', use: { browserName: 'chromium', viewport: { width: 1440, height: 900 } } },
    { name: 'firefox', use: { browserName: 'firefox', viewport: { width: 960, height: 768 } } },
    {
      name: 'webkit',
      use: { browserName: 'webkit', isMobile: true, hasTouch: true, viewport: { width: 390, height: 844 } },
    },
  ],
  // The site itself, then one copy for each ice notice (scripts/states.mjs).
  webServer: [
    [4337, 'dist', ''],
    [4338, '.work/states', 'waiting/'],
  ].map(([port, folder, path]) => ({
    command: `python3 -m http.server ${port} --directory ${folder} --bind 127.0.0.1`,
    url: `http://127.0.0.1:${port}/${path}`,
    stderr: 'ignore' as const,
  })),
})
