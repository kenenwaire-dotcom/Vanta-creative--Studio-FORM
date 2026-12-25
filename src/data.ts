export interface ModelOption {
  name: string
  price: number
  power: number
  speed: number
  time: number
  range: number
  drive: string
  motors: string
  torque: number
  description: string
}

export interface ConfigOption {
  name: string
  price: number
  color?: string
  description?: string
  power?: number
  range?: number
}

export interface CarConfig {
  model: number
  paint: number
  wheel: number
  cabin: number
  trim: number
  packs: number[]
}

export type GroupKey = keyof CarConfig

export interface OptionGroup {
  label: string
  items: ConfigOption[]
}

export const models: ModelOption[] = [
  {
    name: '01 Pure',
    price: 168000000,
    power: 560,
    speed: 155,
    time: 3.9,
    range: 448,
    drive: 'Rear-wheel drive',
    motors: 'One',
    torque: 510,
    description:
      'Single rear motor built for maximum range. Smooth, quiet, and effortless on long drives.',
  },
  {
    name: '01 S',
    price: 207000000,
    power: 740,
    speed: 174,
    time: 3.1,
    range: 412,
    drive: 'All-wheel drive',
    motors: 'Two',
    torque: 685,
    description:
      'Dual front and rear motors balance grip in rain, steep climbs, and winding roads.',
  },
  {
    name: '01 RS',
    price: 252000000,
    power: 940,
    speed: 198,
    time: 2.4,
    range: 376,
    drive: 'All-wheel drive',
    motors: 'Three',
    torque: 850,
    description:
      'Tri-motor power with torque vectoring at the rear wheels. Our fastest, most responsive model.',
  },
]

export const groups: Record<GroupKey, OptionGroup> = {
  model: { label: 'Model', items: models },
  paint: {
    label: 'Exterior color',
    items: [
      { name: 'Silver Metallic', price: 0, color: '#b7b8b9' },
      { name: 'Pearl White', price: 2700000, color: '#f7f5ee' },
      { name: 'Charcoal Grey', price: 3600000, color: '#3c3b3c' },
      { name: 'Deep Blue', price: 4350000, color: '#334b63' },
      { name: 'Burnt Orange', price: 5850000, color: '#f85b15' },
    ],
  },
  wheel: {
    label: 'Wheels',
    items: [
      { name: '21″ Aero', price: 0 },
      { name: '21″ Sport', price: 4200000 },
      { name: '21″ Performance', price: 5100000 },
    ],
  },
  cabin: {
    label: 'Interior',
    items: [
      { name: 'Tan leather', color: '#985532', price: 0 },
      { name: 'Black leather', color: '#282624', price: 2250000 },
      { name: 'Cream leather', color: '#dad5c9', price: 3300000 },
    ],
  },
  trim: {
    label: 'Interior trim',
    items: [
      { name: 'Brushed aluminum', price: 0, color: '#abaab0' },
      { name: 'Dark walnut', price: 1800000, color: '#66432f' },
      { name: 'Matte titanium', price: 2850000, color: '#303035' },
    ],
  },
  packs: {
    label: 'Packages',
    items: [
      {
        name: 'Comfort Package',
        price: 6300000,
        description:
          'Ventilated front seats with massage and adjustable lumbar support.',
      },
      {
        name: 'Premium Audio',
        price: 5400000,
        description:
          '24-speaker surround sound system with headrest speakers and custom sound zones.',
      },
      {
        name: 'Cold Weather Package',
        price: 3150000,
        description:
          'Heated steering wheel, heated rear seats, and heated windshield.',
      },
    ],
  },
}

export const initial: CarConfig = {
  model: 1,
  paint: 0,
  wheel: 0,
  cabin: 0,
  trim: 0,
  packs: [],
}

export const DEPOSIT = 1500000

export const NGN = (n: number): string =>
  n.toLocaleString('en-NG', {
    style: 'currency',
    currency: 'NGN',
    currencyDisplay: 'narrowSymbol',
    maximumFractionDigits: 0,
  })

export const selections = (c: CarConfig): ConfigOption[] =>
  (Object.entries(groups) as [GroupKey, OptionGroup][]).flatMap(([key, g]) =>
    (key === 'packs' ? c.packs : [c[key]]).map((i) => g.items[i]),
  )

export const total = (c: CarConfig): number =>
  selections(c).reduce((n, v) => n + v.price, 0)

export const valid = (c: unknown): c is CarConfig => {
  if (!c || typeof c !== 'object') return false
  const cfg = c as Record<string, unknown>
  if (!Array.isArray(cfg.packs)) return false
  if (new Set(cfg.packs).size !== cfg.packs.length) return false
  return (Object.keys(groups) as GroupKey[]).every((k) =>
    (k === 'packs' ? (cfg.packs as unknown[]) : [cfg[k]]).every(
      (i) => typeof i === 'number' && Number.isInteger(i) && !!groups[k].items[i],
    ),
  )
}

export function read<T>(key: string, fallback: T, check: (v: unknown) => v is T): T {
  try {
    const raw = localStorage.getItem('form.' + key)
    if (raw !== null) {
      const v: unknown = JSON.parse(raw)
      if (check(v)) return v
    }
  } catch {}
  return fallback
}

export function write(key: string, value: unknown): boolean {
  try {
    localStorage.setItem('form.' + key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

export type SpecRow = [string, (m: ModelOption) => string]
export type SpecSection = [string, SpecRow[]]

export const specs: SpecSection[] = [
  [
    'Performance',
    [
      ['Drivetrain', (m) => m.drive],
      ['Motors', (m) => m.motors],
      ['Horsepower', (m) => m.power + ' hp'],
      ['Torque', (m) => m.torque + ' lb-ft'],
      ['0–60 mph', (m) => m.time + ' s'],
      ['Top speed', (m) => m.speed + ' mph'],
    ],
  ],
  [
    'Battery & Charging',
    [
      ['Estimated range', (m) => m.range + ' mi'],
      ['Battery capacity', () => '112 kWh'],
      ['Voltage', () => '900 V'],
      ['Fast charging', () => '350 kW'],
      ['10–80% charge time', () => '18 min'],
      ['Home charging', () => '11 kW'],
    ],
  ],
  [
    'Dimensions & Chassis',
    [
      ['Length', () => '196.9 in'],
      ['Wheelbase', () => '119.3 in'],
      ['Width (without mirrors)', () => '78.3 in'],
      ['Height', () => '54.3 in'],
      ['Seating', () => '4'],
      ['Suspension', () => 'Dual-chamber air'],
      [
        'Brakes',
        (m) =>
          m === models[2] ? 'Carbon-ceramic brakes' : 'Ventilated disc brakes',
      ],
    ],
  ],
]
