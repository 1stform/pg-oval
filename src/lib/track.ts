// Shapes for the striped lane that runs through the site.
// Widths are in the units of a 1440-wide drawing.
const round = (n: number) => +n.toFixed(1)
export const bands = [
  ['edge', 142],
  ['red', 126],
  ['orange', 70],
  ['white', 40],
  ['line', 10],
] as const
/**
 * The lane starts as plain ice (0) and warms to dark red (1) on the way down the page.
 * Each band has five colours, --lane-red-0 to --lane-red-4, in global.css.
 */
export function colour(band: string, at: number) {
  const step = Math.min(3, Math.floor(at * 4))
  const mix = Math.round((at * 4 - step) * 1000) / 10
  const name = `var(--lane-${band}-`
  return mix === 0
    ? name + step + ')'
    : mix === 100
      ? name + (step + 1) + ')'
      : `color-mix(in oklab, ${name}${step + 1}) ${mix}%, ${name}${step}))`
}
/** Gradient stops for one band between two points of that journey. */
export function stops(band: string, from: number, to: number) {
  const between = [0, 0.25, 0.5, 0.75, 1].filter((p) => p > from && p < to)
  return [from, ...between, to].map(
    (p) => [colour(band, p), round(((p - from) / (to - from)) * 100)] as const,
  )
}
const gradient = (band: string, from: number, to: number) =>
  `linear-gradient(${stops(band, from, to)
    .map(([c, at]) => `${c} ${at}%`)
    .join(',')})`

type Reach = [from: number, to: number]
/** Inline styles for a straight length of lane behind a section: wide, tablet and phone. */
export function stem(wide: Reach, tablet = wide, phone = tablet) {
  const layers = ([from, to]: Reach) =>
    [...bands]
      .reverse()
      .map(([band]) => gradient(band, from, to))
      .join(',')
  return `--stem:${layers(wide)};--stem-tablet:${layers(tablet)};--stem-phone:${layers(phone)}`
}
/** The rings of lane around a page photo: ice along the top, dark red along the bottom. */
export const rings = [142, 126, 70, 40, 10, -10, -40, -70, -126].map((edge, i) => {
  const band = ['edge', 'red', 'orange', 'white', 'line', 'white', 'orange', 'red', 'edge'][i]
  return `--out:${(edge + 142) / 2};background:${gradient(band, 0, 1)}`
})
export type Box = [x: number, y: number, w: number, h: number]

/** A track outline, drawn counterclockwise from the middle of the near straight. */
export function outline([x, y, w, h]: Box) {
  const r = Math.min(w, h) / 2
  return w > h
    ? `M${x + w / 2} ${y + h}H${x + w - r}A${r} ${r} 0 0 0 ${x + w - r} ${y}H${x + r}A${r} ${r} 0 0 0 ${x + r} ${y + h}Z`
    : `M${x + w} ${y + h / 2}V${y + r}A${r} ${r} 0 0 0 ${x} ${y + r}V${y + h - r}A${r} ${r} 0 0 0 ${x + w} ${y + h - r}Z`
}
/** The point a share of the way around the track, pushed outward or inward from the centre line. */
export function along([x, y, w, h]: Box, share: number, aside = 0) {
  const r = Math.min(w, h) / 2
  const side = Math.max(w, h) - r * 2
  const total = 2 * side + 2 * Math.PI * r
  let s = (((share % 1) + 1) % 1) * total
  // Work on a track lying on its side, centred on 0, starting at the middle of the near straight.
  let px: number, py: number, angle: number
  const bend = Math.PI * r
  if (s < side / 2) [px, py, angle] = [s, r, 0]
  else if ((s -= side / 2) < bend) {
    angle = -s / r
    ;[px, py] = [side / 2 + r * Math.sin(-angle), r * Math.cos(angle)]
  } else if ((s -= bend) < side) [px, py, angle] = [side / 2 - s, -r, Math.PI]
  else if ((s -= side) < bend) {
    angle = Math.PI - s / r
    ;[px, py] = [-side / 2 - r * Math.sin(s / r), -r * Math.cos(s / r)]
  } else [px, py, angle] = [-side / 2 + s - bend, r, 0]
  px -= Math.sin(angle) * aside
  py += Math.cos(angle) * aside
  const [cx, cy] = [x + w / 2, y + h / 2]
  return w > h ? [round(cx + px), round(cy + py)] : [round(cx + py), round(cy - px)]
}
/** Herringbone cuts left by skates. */
export const cuts = (track: Box, count: number, size: number) =>
  Array.from({ length: count }, (_, i) => {
    const k = i % 2 ? size : -size
    const at = (step: number, aside: number) => along(track, (i + step) / count, k * aside).join(' ')
    return `M${at(0, -0.15)}Q${at(0.75, 0.35)} ${at(1.35, 1.25)}`
  })
/** Loose shapes lying on the ice: drifts of snow or puddles. */
export function patches(track: Box, count: number, scale: number, seed: number) {
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  return Array.from({ length: count }, (_, i) => {
    const [x, y] = along(track, (i + random() * 0.8) / count, (random() - 0.5) * 92 * scale)
    return { x, y, r: round((8 + random() * 15) * scale) }
  })
}
export const grow = ([x, y, w, h]: Box, by: number): Box => [x - by, y - by, w + by * 2, h + by * 2]

function distance(px: number, py: number, [x, y, w, h]: Box) {
  const r = Math.min(w, h) / 2
  const cx = Math.max(x + r, Math.min(x + w - r, px))
  const cy = Math.max(y + r, Math.min(y + h - r, py))
  return Math.hypot(px - cx, py - cy) - r
}

/** Spruce trees seen from above, scattered around the track. The seed keeps every build identical. */
export function spruces(
  count: number,
  scale: number,
  [width, height]: [number, number],
  track: Box,
  avoid: number[][],
  seed = 7,
) {
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const trees: { x: number; y: number; r: number; tone: number; d: string }[] = []
  for (let tries = 0; trees.length < count && tries < 20000; tries++) {
    const x = random() * width
    const y = random() * height
    const r = (9 + random() * 11) * scale
    if (distance(x, y, track) < r + 14 * scale) continue
    if (avoid.some(([a, b, c, d]) => x + r > a && x - r < c && y + r > b && y - r < d)) continue
    if (trees.some((t) => Math.hypot(t.x - x, t.y - y) < (t.r + r) * 0.85)) continue
    const start = random() * 6
    const points = Array.from({ length: 26 }, (_, i) => {
      const reach = i % 2 ? r * 0.74 : r * (0.92 + random() * 0.16)
      const angle = start + (i * Math.PI) / 13
      return round(x + Math.cos(angle) * reach) + ' ' + round(y + Math.sin(angle) * reach)
    })
    trees.push({
      x: round(x),
      y: round(y),
      r,
      tone: Math.floor(random() * 3),
      d: 'M' + points.join('L') + 'Z',
    })
  }
  return trees
}
