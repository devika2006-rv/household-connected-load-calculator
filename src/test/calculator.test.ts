import { describe, expect, it } from 'vitest';
import {
  APPLIANCE_CATEGORIES,
  createInitialQuantities,
} from '../data/appliances';
import type { CustomDevice } from '../types/appliance';
import {
  calculateConnectedLoad,
  formatKw,
  formatWatts,
  sanitizeQuantity,
  validateCustomDeviceDraft,
} from '../utils/calculator';

describe('Appliance Database integrity', () => {
  it('contains all 12 categories in the exact required order with exact wattages', () => {
    const snapshot = APPLIANCE_CATEGORIES.map((category) => ({
      name: category.name,
      types: category.types.map((t) => ({ label: t.label, wattage: t.wattage })),
    }));

    expect(snapshot).toEqual([
      { name: 'LED Bulb', types: [{ label: 'LED Bulb', wattage: 9 }] },
      { name: 'Tube Light', types: [{ label: 'LED Tube Light', wattage: 20 }] },
      {
        name: 'Ceiling Fan',
        types: [
          { label: 'Normal Fan', wattage: 70 },
          { label: 'BLDC Fan', wattage: 30 },
        ],
      },
      {
        name: 'Refrigerator',
        types: [
          { label: 'Single Door', wattage: 150 },
          { label: 'Double Door', wattage: 250 },
        ],
      },
      { name: 'Mixer Grinder', types: [{ label: 'Mixer Grinder', wattage: 600 }] },
      { name: 'Rice Cooker', types: [{ label: 'Rice Cooker', wattage: 700 }] },
      { name: 'Electric Iron', types: [{ label: 'Electric Iron', wattage: 1000 }] },
      {
        name: 'Washing Machine',
        types: [{ label: 'Washing Machine', wattage: 500 }],
      },
      { name: 'Television', types: [{ label: 'LED TV', wattage: 80 }] },
      {
        name: 'Water Pump',
        types: [
          { label: '0.5 HP', wattage: 375 },
          { label: '1 HP', wattage: 750 },
        ],
      },
      { name: 'Geyser', types: [{ label: 'Geyser', wattage: 2000 }] },
      {
        name: 'Air Conditioner',
        types: [
          { label: '1 Ton AC', wattage: 1000 },
          { label: '1.5 Ton AC', wattage: 1500 },
          { label: '2 Ton AC', wattage: 2000 },
        ],
      },
    ]);
  });
});

describe('Required Calculation Test Cases (1 to 8)', () => {
  it('Test Case 1: 5 LED Bulbs × 9 W = 45 W (0.045 kW)', () => {
    const qty = { ...createInitialQuantities(), 'led-bulb-9w': 5 };
    const result = calculateConnectedLoad(qty, []);
    expect(result.totalWatts).toBe(45);
    expect(result.totalKw).toBe(0.045);
    expect(formatKw(result.totalKw)).toBe('0.045');
  });

  it('Test Case 2: 3 Normal Fans × 70 W = 210 W (0.210 kW)', () => {
    const qty = { ...createInitialQuantities(), 'normal-fan-70w': 3 };
    const result = calculateConnectedLoad(qty, []);
    expect(result.totalWatts).toBe(210);
    expect(result.totalKw).toBe(0.21);
    expect(formatKw(result.totalKw)).toBe('0.210');
  });

  it('Test Case 3: 2 BLDC Fans × 30 W = 60 W (0.060 kW)', () => {
    const qty = { ...createInitialQuantities(), 'bldc-fan-30w': 2 };
    const result = calculateConnectedLoad(qty, []);
    expect(result.totalWatts).toBe(60);
    expect(result.totalKw).toBe(0.06);
    expect(formatKw(result.totalKw)).toBe('0.060');
  });

  it('Test Case 4: 1 Single Door Refrigerator × 150 W = 150 W (0.150 kW)', () => {
    const qty = {
      ...createInitialQuantities(),
      'refrigerator-single-door-150w': 1,
    };
    const result = calculateConnectedLoad(qty, []);
    expect(result.totalWatts).toBe(150);
    expect(result.totalKw).toBe(0.15);
    expect(formatKw(result.totalKw)).toBe('0.150');
  });

  it('Test Case 5: 2 Water Pumps (0.5 HP) × 375 W = 750 W (0.750 kW)', () => {
    const qty = { ...createInitialQuantities(), 'water-pump-0.5hp-375w': 2 };
    const result = calculateConnectedLoad(qty, []);
    expect(result.totalWatts).toBe(750);
    expect(result.totalKw).toBe(0.75);
    expect(formatKw(result.totalKw)).toBe('0.750');
  });

  it('Test Case 6: 1 Ton AC × 1000 W = 1000 W (1.000 kW)', () => {
    const qty = { ...createInitialQuantities(), 'ac-1ton-1000w': 1 };
    const result = calculateConnectedLoad(qty, []);
    expect(result.totalWatts).toBe(1000);
    expect(result.totalKw).toBe(1);
    expect(formatKw(result.totalKw)).toBe('1.000');
  });

  it('Test Case 7: Custom Device 2 × 200 W = 400 W (0.400 kW)', () => {
    const customDevices: CustomDevice[] = [
      { id: 'custom-computer', name: 'Computer', wattage: 200, quantity: 2 },
    ];
    const result = calculateConnectedLoad(createInitialQuantities(), customDevices);
    expect(result.totalWatts).toBe(400);
    expect(result.totalKw).toBe(0.4);
    expect(result.items).toHaveLength(1);
    expect(result.items[0]).toMatchObject({
      name: 'Computer',
      quantity: 2,
      wattage: 200,
      totalWatts: 400,
      isCustom: true,
    });
  });

  it('Test Case 8: Combined calculation equals 1845 W / 1.845 kW', () => {
    const qty = {
      ...createInitialQuantities(),
      'led-bulb-9w': 5,
      'normal-fan-70w': 3,
      'bldc-fan-30w': 2,
      'refrigerator-single-door-150w': 1,
      'mixer-grinder-600w': 1,
      'rice-cooker-700w': 1,
      'led-tv-80w': 1,
    };
    const result = calculateConnectedLoad(qty, []);
    expect(result.totalWatts).toBe(1845);
    expect(result.totalKw).toBe(1.845);
    expect(result.totalUnits).toBe(14);
    expect(result.items).toHaveLength(7);
    expect(formatWatts(result.totalWatts)).toBe('1,845');
    expect(formatKw(result.totalKw)).toBe('1.845');
  });

  it('matches spec example: 5 LED Bulb + 3 Normal Fan + 2 BLDC Fan + 1 LED TV = 395 W / 0.395 kW', () => {
    const qty = {
      ...createInitialQuantities(),
      'led-bulb-9w': 5,
      'normal-fan-70w': 3,
      'bldc-fan-30w': 2,
      'led-tv-80w': 1,
    };
    const result = calculateConnectedLoad(qty, []);
    expect(result.totalWatts).toBe(395);
    expect(result.totalKw).toBe(0.395);
  });
});

describe('Edge cases and safeguards', () => {
  it('returns empty items and 0 totals when all quantities are zero', () => {
    const result = calculateConnectedLoad(createInitialQuantities(), []);
    expect(result.items).toEqual([]);
    expect(result.totalWatts).toBe(0);
    expect(result.totalKw).toBe(0);
    expect(result.totalUnits).toBe(0);
  });

  it('sanitizes negative, NaN, Infinity, and fractional quantities', () => {
    expect(sanitizeQuantity(-5)).toBe(0);
    expect(sanitizeQuantity(NaN)).toBe(0);
    expect(sanitizeQuantity(Infinity)).toBe(0);
    expect(sanitizeQuantity(-Infinity)).toBe(0);
    expect(sanitizeQuantity(3.9)).toBe(3);
  });

  it('ignores invalid custom device wattages/quantities and duplicate IDs', () => {
    const customDevices: CustomDevice[] = [
      { id: 'c1', name: 'Bad Zero', wattage: 0, quantity: 2 },
      { id: 'c2', name: 'Bad Negative', wattage: -100, quantity: 1 },
      { id: 'c3', name: 'Bad NaN', wattage: NaN, quantity: 1 },
      { id: 'c4', name: 'Bad Inf', wattage: Infinity, quantity: 1 },
      { id: 'c5', name: 'Valid Device', wattage: 12.5, quantity: 2 },
      { id: 'c5', name: 'Duplicate ID', wattage: 500, quantity: 1 },
      { id: 'c6', name: '   ', wattage: 100, quantity: 1 },
    ];
    const result = calculateConnectedLoad(createInitialQuantities(), customDevices);
    expect(result.items).toHaveLength(1);
    expect(result.totalWatts).toBe(25);
    expect(result.totalKw).toBe(0.025);
  });

  it('handles decimal wattages without floating-point drift', () => {
    const customDevices: CustomDevice[] = [
      { id: 'd1', name: 'Sensor A', wattage: 0.1, quantity: 1 },
      { id: 'd2', name: 'Sensor B', wattage: 0.2, quantity: 1 },
    ];
    const result = calculateConnectedLoad(createInitialQuantities(), customDevices);
    expect(result.totalWatts).toBe(0.3);
    expect(result.totalKw).toBe(0.0003);
    expect(formatKw(result.totalKw)).toBe('0.0003');
  });

  it('calculates multiple types within the same category independently', () => {
    const qty = {
      ...createInitialQuantities(),
      'ac-1ton-1000w': 1,
      'ac-1.5ton-1500w': 2,
      'ac-2ton-2000w': 1,
    };
    const result = calculateConnectedLoad(qty, []);
    expect(result.totalWatts).toBe(6000);
    expect(result.totalKw).toBe(6);
    expect(result.items).toHaveLength(3);
  });
});

describe('Custom device validation', () => {
  const existing: CustomDevice[] = [
    { id: 'c1', name: 'Computer', wattage: 200, quantity: 2 },
  ];

  it('accepts valid custom device input', () => {
    const res = validateCustomDeviceDraft(
      { name: 'Router', wattage: '15', quantity: '1' },
      existing
    );
    expect(res.errors).toEqual({});
    expect(res.value).toEqual({ name: 'Router', wattage: 15, quantity: 1 });
  });

  it('rejects empty name, zero/negative/invalid power, and invalid quantity', () => {
    expect(
      validateCustomDeviceDraft({ name: '   ', wattage: '100', quantity: '1' }, []).errors
        .name
    ).toBeDefined();
    expect(
      validateCustomDeviceDraft({ name: 'Lamp', wattage: '0', quantity: '1' }, []).errors
        .wattage
    ).toBeDefined();
    expect(
      validateCustomDeviceDraft({ name: 'Lamp', wattage: '-50', quantity: '1' }, []).errors
        .wattage
    ).toBeDefined();
    expect(
      validateCustomDeviceDraft({ name: 'Lamp', wattage: 'abc', quantity: '1' }, []).errors
        .wattage
    ).toBeDefined();
    expect(
      validateCustomDeviceDraft({ name: 'Lamp', wattage: 'Infinity', quantity: '1' }, [])
        .errors.wattage
    ).toBeDefined();
    expect(
      validateCustomDeviceDraft({ name: 'Lamp', wattage: '100', quantity: '0' }, []).errors
        .quantity
    ).toBeDefined();
    expect(
      validateCustomDeviceDraft({ name: 'Lamp', wattage: '100', quantity: '1.5' }, [])
        .errors.quantity
    ).toBeDefined();
  });

  it('prevents duplicate custom device names (case-insensitive) while allowing self-edit', () => {
    const dup = validateCustomDeviceDraft(
      { name: '  computer ', wattage: '250', quantity: '1' },
      existing
    );
    expect(dup.value).toBeNull();
    expect(dup.errors.name).toBeDefined();

    const selfEdit = validateCustomDeviceDraft(
      { name: 'Computer', wattage: '250', quantity: '3' },
      existing,
      'c1'
    );
    expect(selfEdit.errors).toEqual({});
    expect(selfEdit.value).toEqual({ name: 'Computer', wattage: 250, quantity: 3 });
  });
});
