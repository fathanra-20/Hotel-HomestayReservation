import { createElement } from 'react'

const el = (tag, props = {}, ...children) => createElement(tag, props, ...children)

function createSvgIcon(children) {
  return function Icon({ className = 'h-5 w-5' }) {
    return el(
      'svg',
      {
        className,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.8,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': 'true',
      },
      ...children,
    )
  }
}

export const AudioIcon = createSvgIcon([
  el('path', { d: 'M4 10h4l5-4v12l-5-4H4z' }),
  el('path', { d: 'M17 9a5 5 0 0 1 0 6M19 6a9 9 0 0 1 0 12' }),
])

export const WifiIcon = createSvgIcon([
  el('path', { d: 'M5 12.5a10 10 0 0 1 14 0' }),
  el('path', { d: 'M8.5 16a5 5 0 0 1 7 0' }),
  el('circle', { cx: 12, cy: 19, r: 1 }),
])

export const GamepadIcon = createSvgIcon([
  el('path', { d: 'M2 12a5 5 0 0 1 5-5h10a5 5 0 0 1 5 5 5 5 0 0 1-5 5h-3l-1-1h-2l-1 1H7a5 5 0 0 1-5-5Z' }),
  el('path', { d: 'M7 12h4M9 10v4' }),
  el('circle', { cx: 16, cy: 11, r: 1 }),
  el('circle', { cx: 18, cy: 13, r: 1 }),
])

export const ButlerIcon = createSvgIcon([
  el('path', { d: 'M4 17h16M6 17a6 6 0 0 1 12 0M3 21h18' }),
  el('path', { d: 'M12 5v2' }),
  el('circle', { cx: 12, cy: 4, r: 1 }),
])

export const PoolIcon = createSvgIcon([
  el('path', { d: 'M2 16c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 4-2' }),
  el('path', { d: 'M2 20c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 4-2' }),
  el('path', { d: 'M7 4v8M13 4v8M7 7h6' }),
])

export const OceanViewIcon = createSvgIcon([
  el('circle', { cx: 17, cy: 7, r: 2.5 }),
  el('path', { d: 'M2 14h20M2 17c2 0 2-1.5 4-1.5S8 17 10 17s2-1.5 4-1.5S16 17 18 17s2-1.5 4-1.5M2 21c2 0 2-1.5 4-1.5S8 21 10 21s2-1.5 4-1.5S16 21 18 21s2-1.5 4-1.5' }),
])

export const GymIcon = createSvgIcon([
  el('path', { d: 'M6 7v10M18 7v10M3 9v6M21 9v6M6 12h12' }),
])

export const FoodIcon = createSvgIcon([
  el('circle', { cx: 13, cy: 13, r: 7 }),
  el('circle', { cx: 13, cy: 13, r: 3.5 }),
  el('path', { d: 'M3 3v7M1.5 3v3a1.5 1.5 0 0 0 3 0V3M3 9v12' }),
  el('path', { d: 'M21 3c-2 2-3 5-3 8h3V3M21 11v10' }),
])

export const CoffeeIcon = createSvgIcon([
  el('path', { d: 'M4 8h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V8Z' }),
  el('path', { d: 'M17 10h1a3 3 0 0 1 0 6h-1M3 21h17M8 3c0 1 1 1 1 2M12 3c0 1 1 1 1 2' }),
])

export const SpaIcon = createSvgIcon([
  el('path', { d: 'M12 21c-4-4-7-7-7-11a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 4-3 7-7 11Z' }),
  el('path', { d: 'M12 21V9' }),
])

export const BathtubIcon = createSvgIcon([
  el('path', { d: 'M3 12h18v2a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5v-2Z' }),
  el('path', { d: 'M5 12V6a3 3 0 0 1 6 0M7 20v1M17 20v1' }),
])

export const GenericFacilityIcon = createSvgIcon([
  el('path', { d: 'm12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z' }),
  el('path', { d: 'm19 16 .8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z' }),
])

export const FACILITY_ICONS = [
  { key: 'audio', label: 'Audio', Icon: AudioIcon },
  { key: 'wifi', label: 'WiFi', Icon: WifiIcon },
  { key: 'gamepad', label: 'Hiburan', Icon: GamepadIcon },
  { key: 'butler', label: 'Layanan Butler', Icon: ButlerIcon },
  { key: 'pool', label: 'Kolam Renang', Icon: PoolIcon },
  { key: 'ocean-view', label: 'Pemandangan Laut', Icon: OceanViewIcon },
  { key: 'gym', label: 'Gym', Icon: GymIcon },
  { key: 'breakfast', label: 'Sarapan', Icon: FoodIcon },
  { key: 'coffee', label: 'Kopi / Teh', Icon: CoffeeIcon },
  { key: 'spa', label: 'Spa', Icon: SpaIcon },
  { key: 'bathtub', label: 'Bathtub', Icon: BathtubIcon },
]

export const FACILITY_ICON_MAP = FACILITY_ICONS.reduce((map, option) => {
  map[option.key] = option
  return map
}, {})

export function getFacilityIcon(key) {
  return FACILITY_ICON_MAP[key]?.Icon ?? GenericFacilityIcon
}
