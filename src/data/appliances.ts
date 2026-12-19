import type { ApplianceCategory } from '../types/appliance';

/**
 * Number of appliance categories displayed by default before "Show More Appliances".
 */
export const DEFAULT_VISIBLE_CATEGORY_COUNT = 5;

/**
 * Centralized Vasudha Foundation Household Energy Survey appliance database.
 * Categories are listed in the exact required survey order with exact wattage values.
 */
export const APPLIANCE_CATEGORIES: readonly ApplianceCategory[] = [
  {
    id: 'led-bulb',
    name: 'LED Bulb',
    icon: 'lightbulb',
    isSingleType: true,
    types: [
      {
        id: 'led-bulb-9w',
        label: 'LED Bulb',
        breakdownLabel: 'LED Bulb',
        wattage: 9,
      },
    ],
  },
  {
    id: 'tube-light',
    name: 'Tube Light',
    icon: 'tube',
    isSingleType: true,
    types: [
      {
        id: 'led-tube-light-20w',
        label: 'LED Tube Light',
        breakdownLabel: 'LED Tube Light',
        wattage: 20,
      },
    ],
  },
  {
    id: 'ceiling-fan',
    name: 'Ceiling Fan',
    icon: 'fan',
    isSingleType: false,
    types: [
      {
        id: 'normal-fan-70w',
        label: 'Normal Fan',
        breakdownLabel: 'Normal Fan',
        wattage: 70,
      },
      {
        id: 'bldc-fan-30w',
        label: 'BLDC Fan',
        breakdownLabel: 'BLDC Fan',
        wattage: 30,
      },
    ],
  },
  {
    id: 'refrigerator',
    name: 'Refrigerator',
    icon: 'refrigerator',
    isSingleType: false,
    types: [
      {
        id: 'refrigerator-single-door-150w',
        label: 'Single Door',
        breakdownLabel: 'Single Door Refrigerator',
        wattage: 150,
      },
      {
        id: 'refrigerator-double-door-250w',
        label: 'Double Door',
        breakdownLabel: 'Double Door Refrigerator',
        wattage: 250,
      },
    ],
  },
  {
    id: 'mixer-grinder',
    name: 'Mixer Grinder',
    icon: 'mixer',
    isSingleType: true,
    types: [
      {
        id: 'mixer-grinder-600w',
        label: 'Mixer Grinder',
        breakdownLabel: 'Mixer Grinder',
        wattage: 600,
      },
    ],
  },
  {
    id: 'rice-cooker',
    name: 'Rice Cooker',
    icon: 'rice-cooker',
    isSingleType: true,
    types: [
      {
        id: 'rice-cooker-700w',
        label: 'Rice Cooker',
        breakdownLabel: 'Rice Cooker',
        wattage: 700,
      },
    ],
  },
  {
    id: 'electric-iron',
    name: 'Electric Iron',
    icon: 'iron',
    isSingleType: true,
    types: [
      {
        id: 'electric-iron-1000w',
        label: 'Electric Iron',
        breakdownLabel: 'Electric Iron',
        wattage: 1000,
      },
    ],
  },
  {
    id: 'washing-machine',
    name: 'Washing Machine',
    icon: 'washing-machine',
    isSingleType: true,
    types: [
      {
        id: 'washing-machine-500w',
        label: 'Washing Machine',
        breakdownLabel: 'Washing Machine',
        wattage: 500,
      },
    ],
  },
  {
    id: 'television',
    name: 'Television',
    icon: 'tv',
    isSingleType: true,
    types: [
      {
        id: 'led-tv-80w',
        label: 'LED TV',
        breakdownLabel: 'LED TV',
        wattage: 80,
      },
    ],
  },
  {
    id: 'water-pump',
    name: 'Water Pump',
    icon: 'water-pump',
    isSingleType: false,
    types: [
      {
        id: 'water-pump-0.5hp-375w',
        label: '0.5 HP',
        breakdownLabel: 'Water Pump (0.5 HP)',
        wattage: 375,
      },
      {
        id: 'water-pump-1hp-750w',
        label: '1 HP',
        breakdownLabel: 'Water Pump (1 HP)',
        wattage: 750,
      },
    ],
  },
  {
    id: 'geyser',
    name: 'Geyser',
    icon: 'geyser',
    isSingleType: true,
    types: [
      {
        id: 'geyser-2000w',
        label: 'Geyser',
        breakdownLabel: 'Geyser',
        wattage: 2000,
      },
    ],
  },
  {
    id: 'air-conditioner',
    name: 'Air Conditioner',
    icon: 'ac',
    isSingleType: false,
    types: [
      {
        id: 'ac-1ton-1000w',
        label: '1 Ton AC',
        breakdownLabel: '1 Ton AC',
        wattage: 1000,
      },
      {
        id: 'ac-1.5ton-1500w',
        label: '1.5 Ton AC',
        breakdownLabel: '1.5 Ton AC',
        wattage: 1500,
      },
      {
        id: 'ac-2ton-2000w',
        label: '2 Ton AC',
        breakdownLabel: '2 Ton AC',
        wattage: 2000,
      },
    ],
  },
] as const;

/**
 * Creates a fresh zeroed quantity record for every predefined appliance type.
 */
export function createInitialQuantities(): Record<string, number> {
  const initial: Record<string, number> = {};
  for (const category of APPLIANCE_CATEGORIES) {
    for (const type of category.types) {
      initial[type.id] = 0;
    }
  }
  return initial;
}
