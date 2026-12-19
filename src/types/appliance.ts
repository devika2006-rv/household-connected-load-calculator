export type ApplianceIconKey =
  | 'lightbulb'
  | 'tube'
  | 'fan'
  | 'refrigerator'
  | 'mixer'
  | 'rice-cooker'
  | 'iron'
  | 'washing-machine'
  | 'tv'
  | 'water-pump'
  | 'geyser'
  | 'ac';

export interface ApplianceType {
  /** Unique identifier across the entire catalog */
  readonly id: string;
  /** Label shown inside the appliance card */
  readonly label: string;
  /** Clear label used in the calculation breakdown table */
  readonly breakdownLabel: string;
  /** Exact wattage rating (W) from the Vasudha Foundation survey database */
  readonly wattage: number;
}

export interface ApplianceCategory {
  /** Unique category identifier */
  readonly id: string;
  /** Display name of the appliance category */
  readonly name: string;
  /** Icon key mapped to a Lucide icon component in the UI layer */
  readonly icon: ApplianceIconKey;
  /** True when the category has a single wattage option */
  readonly isSingleType: boolean;
  /** All types belonging to this category */
  readonly types: readonly ApplianceType[];
}

export interface CustomDevice {
  readonly id: string;
  readonly name: string;
  readonly wattage: number;
  readonly quantity: number;
}

export interface CustomDeviceDraft {
  readonly name: string;
  readonly wattage: string;
  readonly quantity: string;
}

export interface CustomDeviceErrors {
  name?: string;
  wattage?: string;
  quantity?: string;
}

export interface ValidatedCustomDevice {
  readonly name: string;
  readonly wattage: number;
  readonly quantity: number;
}

/** Map of predefined ApplianceType.id -> non-negative integer quantity */
export type ApplianceQuantities = Record<string, number>;

export interface BreakdownItem {
  readonly id: string;
  readonly name: string;
  readonly quantity: number;
  readonly wattage: number;
  readonly totalWatts: number;
  readonly isCustom: boolean;
}

export interface CalculationResult {
  readonly items: readonly BreakdownItem[];
  readonly totalWatts: number;
  readonly totalKw: number;
  readonly totalUnits: number;
}
