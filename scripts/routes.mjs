import { writeFileSync, existsSync, readFileSync, copyFileSync, readdirSync, mkdirSync } from 'node:fs'
import { load } from 'cheerio'
import { join } from 'node:path'
const aliases = {
  skating: 'visit',
  'hours-of-operation': 'hours',
  'admission-fees--membership': 'admission',
  'online-membership': 'membership',
  'paper-membership': 'membership/#paper',
  'skate-rental': 'rentals',
  'rules--regulations': 'rules',
  faqs: 'faq',
  'chill-the-oval': 'chill-the-oval',
  events: 'events',
  about: 'about',
  'outdoor-ice-oval-society': 'society',
  volunteer: 'volunteer',
  gallery: 'gallery',
}
const origin = new URL(process.env.GITHUB_PAGES_URL || 'https://www.pgoval.ca/')
const dir = process.argv[2] || 'dist'
const root = origin.pathname
if (process.env.GITHUB_PAGES_URL) {
  // Copy only visitor assets. Society records remain on pgoval.ca.
  for (const [folder, allowed] of Object.entries({
    brand: /^(favicon\.svg|palette\.css|pg-oval-primary-(day|night)\.svg)$/,
    photos: /\.webp$/,
    fonts: /(-OFL\.txt|\.woff2)$/,
  })) {
    mkdirSync(join(dir, folder), { recursive: true })
    for (const file of readdirSync(join('public', folder)).filter((name) => allowed.test(name)))
      copyFileSync(join('public', folder, file), join(dir, folder, file))
  }
  const unexpected = readdirSync(dir, { recursive: true, withFileTypes: true }).filter(
    (entry) =>
      !entry.isDirectory() &&
      (!entry.isFile() || !/\.(html|css|js|svg|woff2|webp|txt|xml)$/.test(entry.name)),
  )
  if (unexpected.length)
    throw Error('Unexpected preview files: ' + unexpected.map((entry) => entry.name).join(', '))
}
const paths = []
for (const [old, slug] of Object.entries(aliases)) {
  const target = root + slug + (slug.includes('#') ? '' : '/')
  const previous = old + '.html'
  paths.push(root + previous + ' ' + target + ' 301')
  writeFileSync(
    join(dir, previous),
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>PG Oval</title><link rel="canonical" href="${origin.origin + target}">${process.env.GITHUB_PAGES_URL ? '<meta name="robots" content="noindex">' : ''}<meta http-equiv="refresh" content="0;url=${target}"></head><body><a href="${target}">Continue to PG Oval</a></body></html>`,
  )
}
if (!process.env.GITHUB_PAGES_URL) writeFileSync(join(dir, '_redirects'), paths.join('\n') + '\n')
const slugs = ['', ...new Set(Object.values(aliases).map((x) => x.split('/')[0])), 'contact']
const locs = slugs.map((s) => new URL(s ? s + '/' : '', origin).href)
writeFileSync(
  join(dir, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    locs.map((loc) => '<url><loc>' + loc + '</loc></url>').join('\n') +
    '\n</urlset>\n',
)
writeFileSync(join(dir, 'robots.txt'), 'User-agent: *\nAllow: /\nSitemap: ' + origin.href + 'sitemap.xml\n')
const checked = new Set()
for (const s of [...slugs, '404.html']) {
  const getFile = (path) => join(dir, path, path.endsWith('/') || !path.includes('.') ? 'index.html' : '')
  const file = getFile(s)
  const $ = load(readFileSync(file, 'utf8'))
  for (const el of $('a[href],img[src],source[srcset],script[src],link[href]').toArray()) {
    const link = el.attribs.href || el.attribs.src || el.attribs.srcset
    if (!link.startsWith('/') && !link.startsWith('#')) continue
    const [local, frag] = link.split('#')
    if (local && !local.startsWith(root)) throw Error('Wrong base for ' + link)
    const dest = local ? getFile(local.slice(root.length)) : file
    if (!existsSync(dest)) throw Error('Missing ' + link + ' in ' + s)
    if (frag && !readFileSync(dest, 'utf8').includes('id="' + frag + '"'))
      throw Error('Broken anchor ' + link + ' in ' + s)
    checked.add(link)
  }
}
console.log(
  'Checked ' +
    checked.size +
    ' internal destinations across ' +
    (slugs.length + 1) +
    ' pages and added ' +
    paths.length +
    ' old addresses.',
)
