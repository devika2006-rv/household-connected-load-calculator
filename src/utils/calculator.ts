import { APPLIANCE_CATEGORIES } from '../data/appliances';
import type {
  ApplianceCategory,
  ApplianceQuantities,
  BreakdownItem,
  CalculationResult,
  CustomDevice,
  CustomDeviceDraft,
  CustomDeviceErrors,
  ValidatedCustomDevice,
} from '../types/appliance';

const STRICT_POSITIVE_DECIMAL_RE = /^(?:\d+(?:\.\d+)?|\.\d+)$/;
const STRICT_INTEGER_RE = /^\d+$/;

/**
 * Normalizes a quantity to a safe non-negative integer.
 * Rejects NaN, Infinity, negative numbers, and fractional parts.
 */
export function sanitizeQuantity(value: unknown): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) {
    return 0;
  }
  return Math.floor(value);
}

/**
 * Checks whether a numeric wattage value is strictly valid (finite and > 0).
 */
export function isValidWattage(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0;
}

/**
 * Returns decimal precision length of a finite decimal number string.
 */
function getDecimalPlaces(value: number): number {
  const str = value.toString().toLowerCase();
  if (str.includes('e-')) {
    const [base, expStr] = str.split('e-');
    const exp = parseInt(expStr, 10);
    const fracLen = base.includes('.') ? base.split('.')[1].length : 0;
    return fracLen + exp;
  }
  const dotIndex = str.indexOf('.');
  return dotIndex === -1 ? 0 : str.length - dotIndex - 1;
}

/**
 * Multiplies quantity and wattage while avoiding binary floating-point artifacts
 * (e.g., 3 * 0.1 becoming 0.30000000000000004).
 */
function multiplyExact(quantity: number, wattage: number): number {
  const decimals = Math.min(getDecimalPlaces(wattage), 8);
  if (decimals === 0) {
    return quantity * wattage;
  }
  const factor = 10 ** decimals;
  return Math.round(wattage * factor) * quantity / factor;
}

/**
 * Sums an array of finite numbers using dynamic decimal scaling so intermediate
 * and final totals avoid floating-point representation drift.
 */
function sumExact(values: readonly number[]): number {
  if (values.length === 0) {
    return 0;
  }
  const maxDecimals = Math.min(
    values.reduce((max, v) => Math.max(max, getDecimalPlaces(v)), 0),
    8
  );
  if (maxDecimals === 0) {
    return values.reduce((acc, v) => acc + v, 0);
  }
  const factor = 10 ** maxDecimals;
  const scaledSum = values.reduce((acc, v) => acc + Math.round(v * factor), 0);
  return scaledSum / factor;
}

/**
 * Calculates total connected load in Watts and Kilowatts for all selected
 * predefined appliances and added custom devices.
 *
 * Only entries with quantity > 0 and valid positive wattage are included.
 * Duplicate IDs are strictly ignored to prevent double-counting.
 */
export function calculateConnectedLoad(
  quantities: ApplianceQuantities,
  customDevices: readonly CustomDevice[],
  categories: readonly ApplianceCategory[] = APPLIANCE_CATEGORIES
): CalculationResult {
  const items: BreakdownItem[] = [];
  const seenIds = new Set<string>();

  for (const category of categories) {
    for (const type of category.types) {
      if (seenIds.has(type.id)) {
        continue;
      }
      seenIds.add(type.id);

      const quantity = sanitizeQuantity(quantities[type.id]);
      if (quantity <= 0 || !isValidWattage(type.wattage)) {
        continue;
      }

      items.push({
        id: type.id,
        name: type.breakdownLabel,
        quantity,
        wattage: type.wattage,
        totalWatts: multiplyExact(quantity, type.wattage),
        isCustom: false,
      });
    }
  }

  for (const device of customDevices) {
    if (seenIds.has(device.id)) {
      continue;
    }
    seenIds.add(device.id);

    const trimmedName = device.name.trim();
    const quantity = sanitizeQuantity(device.quantity);
    if (!trimmedName || quantity <= 0 || !isValidWattage(device.wattage)) {
      continue;
    }

    items.push({
      id: device.id,
      name: trimmedName,
      quantity,
      wattage: device.wattage,
      totalWatts: multiplyExact(quantity, device.wattage),
      isCustom: true,
    });
  }

  const totalWatts = sumExact(items.map((item) => item.totalWatts));
  const totalKw = totalWatts / 1000;
  const totalUnits = items.reduce((acc, item) => acc + item.quantity, 0);

  return {
    items,
    totalWatts,
    totalKw,
    totalUnits,
  };
}

/**
 * Computes summary counts and subtotal wattage for a single appliance category.
 */
export function getCategorySummary(
  category: ApplianceCategory,
  quantities: ApplianceQuantities
): { count: number; totalWatts: number } {
  let count = 0;
  const lineTotals: number[] = [];

  for (const type of category.types) {
    const qty = sanitizeQuantity(quantities[type.id]);
    if (qty > 0 && isValidWattage(type.wattage)) {
      count += qty;
      lineTotals.push(multiplyExact(qty, type.wattage));
    }
  }

  return {
    count,
    totalWatts: sumExact(lineTotals),
  };
}

/**
 * Validates custom device form inputs strictly before adding or updating a device.
 */
export function validateCustomDeviceDraft(
  draft: CustomDeviceDraft,
  existingDevices: readonly CustomDevice[],
  editingId?: string
): { value: ValidatedCustomDevice | null; errors: CustomDeviceErrors } {
  const errors: CustomDeviceErrors = {};

  const trimmedName = draft.name.trim();
  if (!trimmedName) {
    errors.name = 'Enter a device name.';
  } else {
    const normalized = trimmedName.toLowerCase();
    const duplicate = existingDevices.some(
      (device) => device.id !== editingId && device.name.trim().toLowerCase() === normalized
    );
    if (duplicate) {
      errors.name = `"${trimmedName}" is already added. Update its quantity or edit the existing card.`;
    }
  }

  const trimmedWatts = draft.wattage.trim();
  let parsedWattage = NaN;
  if (!trimmedWatts) {
    errors.wattage = 'Enter the device power in watts.';
  } else if (!STRICT_POSITIVE_DECIMAL_RE.test(trimmedWatts)) {
    errors.wattage = 'Enter a valid positive number (e.g., 200).';
  } else {
    parsedWattage = Number(trimmedWatts);
    if (!Number.isFinite(parsedWattage) || parsedWattage <= 0) {
      errors.wattage = 'Power must be greater than 0 W.';
    }
  }

  const trimmedQty = draft.quantity.trim();
  let parsedQuantity = NaN;
  if (!trimmedQty) {
    errors.quantity = 'Enter a quantity.';
  } else if (!STRICT_INTEGER_RE.test(trimmedQty)) {
    errors.quantity = 'Quantity must be a whole number (1 or more).';
  } else {
    parsedQuantity = Number(trimmedQty);
    if (!Number.isSafeInteger(parsedQuantity) || parsedQuantity < 1) {
      errors.quantity = 'Quantity must be at least 1.';
    }
  }

  if (Object.keys(errors).length > 0) {
    return { value: null, errors };
  }

  return {
    value: {
      name: trimmedName,
      wattage: parsedWattage,
      quantity: parsedQuantity,
    },
    errors: {},
  };
}

/**
 * Formats wattage cleanly for UI display without unnecessary trailing zeros.
 * Rounds only for display — never used for intermediate arithmetic.
 */
export function formatWatts(watts: number): string {
  if (!Number.isFinite(watts)) {
    return '0';
  }
  const rounded = Math.round(watts * 1000) / 1000;
  return new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 3,
  }).format(rounded);
}

/**
 * Formats kilowatt values for UI display.
 * Uses 3 decimal places for standard watt-derived values (e.g., 0.395, 1.845, 2.000)
 * and expands up to 6 decimals when sub-watt custom values are present.
 */
export function formatKw(kw: number): string {
  if (!Number.isFinite(kw)) {
    return '0.000';
  }
  const rounded3 = Math.round(kw * 1000) / 1000;
  if (Math.abs(kw - rounded3) < 1e-9) {
    return rounded3.toFixed(3);
  }
  return parseFloat(kw.toFixed(6)).toString();
}
