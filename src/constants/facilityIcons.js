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

export const AirConditionerIcon = createSvgIcon([
  el('rect', { x: 3, y: 4, width: 18, height: 8, rx: 2 }),
  el('path', { d: 'M7 8h10' }),
  el('path', { d: 'M7 16c1.5-1.5 3-1.5 4.5 0s3 1.5 4.5 0' }),
])

export const TvIcon = createSvgIcon([
  el('rect', { x: 3, y: 4, width: 18, height: 12, rx: 2 }),
  el('path', { d: 'M8 20h8M12 16v4' }),
])

export const WifiIcon = createSvgIcon([
  el('path', { d: 'M5 12.5a10 10 0 0 1 14 0' }),
  el('path', { d: 'M8.5 16a5 5 0 0 1 7 0' }),
  el('circle', { cx: 12, cy: 19, r: 1 }),
])

export const WaterHeaterIcon = createSvgIcon([
  el('path', { d: 'M12 3c2 3 5 4.5 5 8.5a5 5 0 0 1-10 0C7 9 8.5 7 10 5.5c.4 1.4 1.2 2.2 2 2.5.6-2 .6-3.5 0-5Z' }),
])

export const BalconyIcon = createSvgIcon([
  el('path', { d: 'M4 21V8h16v13' }),
  el('path', { d: 'M4 12h16' }),
  el('path', { d: 'M8 8V4M16 8V4M12 4v4' }),
  el('path', { d: 'M7 21v-6M12 21v-6M17 21v-6' }),
])

export const GamepadIcon = createSvgIcon([
  el('path', { d: 'M2 12a5 5 0 0 1 5-5h10a5 5 0 0 1 5 5 5 5 0 0 1-5 5h-3l-1-1h-2l-1 1H7a5 5 0 0 1-5-5Z' }),
  el('path', { d: 'M7 12h4M9 10v4' }),
  el('circle', { cx: 16, cy: 11, r: 1 }),
  el('circle', { cx: 18, cy: 13, r: 1 }),
])

export const MinibarIcon = createSvgIcon([
  el('path', { d: 'M5 4h14l-7 8v6' }),
  el('path', { d: 'M9 21h6' }),
])

export const PoolIcon = createSvgIcon([
  el('path', { d: 'M2 16c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 4-2' }),
  el('path', { d: 'M2 20c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 4-2' }),
  el('path', { d: 'M7 4v8M13 4v8M7 7h6' }),
])

export const ParkingIcon = createSvgIcon([
  el('circle', { cx: 12, cy: 12, r: 9 }),
  el('path', { d: 'M9 16V8h4a3 3 0 0 1 0 6H9' }),
])

export const GymIcon = createSvgIcon([
  el('path', { d: 'M6 7v10M18 7v10M3 9v6M21 9v6M6 12h12' }),
])

export const BreakfastIcon = createSvgIcon([
  el('path', { d: 'M4 9h13v4a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9Z' }),
  el('path', { d: 'M17 10h1a3 3 0 0 1 0 6h-1' }),
  el('path', { d: 'M4 21h16' }),
  el('path', { d: 'M8 3v3M12 3v3' }),
])

export const LaundryIcon = createSvgIcon([
  el('rect', { x: 4, y: 3, width: 16, height: 18, rx: 2 }),
  el('circle', { cx: 12, cy: 14, r: 4 }),
  el('circle', { cx: 12, cy: 14, r: 1.5 }),
  el('path', { d: 'M8 7h.01M12 7h.01' }),
])

export const ElevatorIcon = createSvgIcon([
  el('rect', { x: 4, y: 3, width: 16, height: 18, rx: 2 }),
  el('path', { d: 'M12 3v18' }),
  el('path', { d: 'm7 10 1.5-2L10 10' }),
  el('path', { d: 'm14 14 1.5 2L17 14' }),
])

export const SpaIcon = createSvgIcon([
  el('path', { d: 'M12 21c-4-4-7-7-7-11a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 4-3 7-7 11Z' }),
  el('path', { d: 'M12 21V9' }),
])

export const PetIcon = createSvgIcon([
  el('circle', { cx: 8, cy: 8, r: 1.5 }),
  el('circle', { cx: 12, cy: 6, r: 1.5 }),
  el('circle', { cx: 16, cy: 8, r: 1.5 }),
  el('path', { d: 'M7 15c0-2 2-3 5-3s5 1 5 3-2 4-5 4-5-2-5-4Z' }),
])

export const SafeIcon = createSvgIcon([
  el('rect', { x: 3, y: 11, width: 18, height: 9, rx: 2 }),
  el('path', { d: 'M7 11V8a5 5 0 0 1 10 0v3' }),
  el('circle', { cx: 12, cy: 15, r: 1 }),
])

export const FACILITY_ICONS = [
  { key: 'ac', label: 'AC', Icon: AirConditionerIcon },
  { key: 'tv', label: 'TV', Icon: TvIcon },
  { key: 'wifi', label: 'WiFi', Icon: WifiIcon },
  { key: 'water-heater', label: 'Water Heater', Icon: WaterHeaterIcon },
  { key: 'balcony', label: 'Balkon', Icon: BalconyIcon },
  { key: 'gamepad', label: 'Hiburan', Icon: GamepadIcon },
  { key: 'minibar', label: 'Mini Bar', Icon: MinibarIcon },
  { key: 'pool', label: 'Kolam Renang', Icon: PoolIcon },
  { key: 'parking', label: 'Parkir', Icon: ParkingIcon },
  { key: 'gym', label: 'Gym', Icon: GymIcon },
  { key: 'breakfast', label: 'Sarapan', Icon: BreakfastIcon },
  { key: 'laundry', label: 'Laundry', Icon: LaundryIcon },
  { key: 'elevator', label: 'Lift', Icon: ElevatorIcon },
  { key: 'spa', label: 'Spa', Icon: SpaIcon },
  { key: 'pet', label: 'Hewan Peliharaan', Icon: PetIcon },
  { key: 'safe', label: 'Brankas', Icon: SafeIcon },
]

export const FACILITY_ICON_MAP = FACILITY_ICONS.reduce((map, option) => {
  map[option.key] = option
  return map
}, {})

export function getFacilityIcon(key) {
  return FACILITY_ICON_MAP[key]?.Icon ?? FACILITY_ICONS[0].Icon
}

export function getFacilityLabel(key) {
  return FACILITY_ICON_MAP[key]?.label ?? FACILITY_ICONS[0].label
}
