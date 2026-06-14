import type {
  Category,
  Channel,
  ExpenseCategory,
  Product,
  Region,
} from '../types'

/**
 * Andina Coffee Co. — a Bogotá-based specialty coffee roaster selling
 * direct-to-consumer and wholesale across Latin America and the US.
 */
export const COMPANY = {
  name: 'Andina Coffee Co.',
  hq: 'Bogotá HQ',
  currency: 'USD',
} as const

export const PRODUCTS: readonly Product[] = [
  { id: 'huila', name: 'Huila Reserve 340g', category: 'Whole Bean', price: 18.5, cost: 7.4 },
  { id: 'sierra', name: 'Sierra Nevada Origin 340g', category: 'Whole Bean', price: 19.0, cost: 7.8 },
  { id: 'geisha', name: 'Geisha Microlot 250g', category: 'Whole Bean', price: 34.0, cost: 15.5 },
  { id: 'breakfast', name: 'Bogotá Breakfast Blend 340g', category: 'Ground', price: 14.5, cost: 5.6 },
  { id: 'decaf', name: 'Tolima Decaf 340g', category: 'Ground', price: 15.0, cost: 6.1 },
  { id: 'coldbrew', name: 'Cold Brew Concentrate 500ml', category: 'Drip & Cold Brew', price: 12.0, cost: 4.3 },
  { id: 'dripbags', name: 'Drip Bags 10-pack', category: 'Drip & Cold Brew', price: 16.0, cost: 6.5 },
  { id: 'pourover', name: 'Pour-Over Kit', category: 'Gear', price: 42.0, cost: 19.0 },
  { id: 'mug', name: 'Andina Stone Mug', category: 'Gear', price: 22.0, cost: 8.2 },
]

export const PRODUCT_BY_ID: Record<string, Product> = Object.fromEntries(
  PRODUCTS.map((p) => [p.id, p]),
)

export const REGIONS: readonly Region[] = [
  'Colombia',
  'Mexico',
  'United States',
  'Brazil',
  'Chile',
  'Peru',
]

export const REGION_WEIGHTS: ReadonlyArray<readonly [Region, number]> = [
  ['Colombia', 28],
  ['Mexico', 22],
  ['United States', 18],
  ['Brazil', 12],
  ['Chile', 11],
  ['Peru', 9],
]

export const CHANNELS: readonly Channel[] = ['Online', 'Wholesale', 'Retail']

export const CHANNEL_WEIGHTS: ReadonlyArray<readonly [Channel, number]> = [
  ['Online', 56],
  ['Wholesale', 24],
  ['Retail', 20],
]

export const CATEGORIES: readonly Category[] = [
  'Whole Bean',
  'Ground',
  'Drip & Cold Brew',
  'Gear',
]

export const EXPENSE_CATEGORIES: readonly ExpenseCategory[] = [
  'Green Coffee',
  'Payroll',
  'Logistics',
  'Marketing',
  'Rent & Utilities',
]

/** [category, weight, minAmount, maxAmount, sample notes] */
export const EXPENSE_PROFILE: ReadonlyArray<
  readonly [ExpenseCategory, number, number, number, readonly string[]]
> = [
  [
    'Green Coffee',
    26,
    800,
    4200,
    ['Green lot purchase — Huila co-op', 'Microlot auction — Tolima', 'Parchment delivery — Sierra Nevada'],
  ],
  [
    'Payroll',
    14,
    1500,
    3800,
    ['Roastery shift payroll', 'Customer support team', 'Logistics crew overtime'],
  ],
  [
    'Logistics',
    28,
    140,
    920,
    ['Carrier invoice — last-mile MX', 'Export freight — Valparaíso', 'Customs brokerage — Miami', 'Packaging restock'],
  ],
  [
    'Marketing',
    20,
    180,
    1500,
    ['Paid social — new origin drop', 'Influencer brew kit seeding', 'Marketplace ads — Brazil'],
  ],
  [
    'Rent & Utilities',
    12,
    350,
    2100,
    ['Roastery rent — Bogotá', 'Power & water — roastery', 'Retail lease — Medellín'],
  ],
]

export const ONLINE_CUSTOMERS: readonly string[] = [
  'Mariana López',
  'Diego Ramírez',
  'Valentina Ortiz',
  'Lucas Ferreira',
  'Camila Duarte',
  'Andrés Gutiérrez',
  'Sofía Herrera',
  'Mateo Vargas',
  'Isabella Rojas',
  'Emily Carter',
  'Daniel Kim',
  'Fernanda Souza',
  'Tomás Aravena',
  'Paula Mendoza',
  'Jorge Castillo',
]

export const WHOLESALE_CUSTOMERS: readonly string[] = [
  'Café Madrigal (CDMX)',
  'Hotel Tequendama (Bogotá)',
  'Brew Lab Roasters (Austin)',
  'Padaria Estrela (São Paulo)',
  'Café del Puerto (Valparaíso)',
  'La Despensa Gourmet (Lima)',
  'Nordic Coffee Club (Miami)',
  'Bistró Andino (Medellín)',
]

export const RETAIL_STORES: readonly string[] = [
  'Flagship — Bogotá Chapinero',
  'Store — Medellín Laureles',
  'Pop-up — CDMX Roma Norte',
]
