import {
  Blend,
  ChevronDown,
  CookingPot,
  Droplets,
  Fan,
  Flame,
  Lightbulb,
  Refrigerator,
  Tv,
  WashingMachine,
  Wind,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import type {
  ApplianceCategory,
  ApplianceIconKey,
  ApplianceQuantities,
} from '../types/appliance';
import { formatWatts, getCategorySummary, sanitizeQuantity } from '../utils/calculator';
import { QuantityStepper } from './QuantityStepper';

function FluorescentTubeIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="2" y="9" width="20" height="6" rx="2" />
      <line x1="6" y1="9" x2="6" y2="15" />
      <line x1="18" y1="9" x2="18" y2="15" />
      <line x1="9" y1="5" x2="9" y2="6.5" />
      <line x1="12" y1="4.5" x2="12" y2="6.5" />
      <line x1="15" y1="5" x2="15" y2="6.5" />
      <line x1="9" y1="17.5" x2="9" y2="19" />
      <line x1="12" y1="17.5" x2="12" y2="19.5" />
      <line x1="15" y1="17.5" x2="15" y2="19" />
    </svg>
  );
}

const ICON_MAP: Record<Exclude<ApplianceIconKey, 'tube'>, LucideIcon> = {
  lightbulb: Lightbulb,
  fan: Fan,
  refrigerator: Refrigerator,
  mixer: Blend,
  'rice-cooker': CookingPot,
  iron: Zap,
  'washing-machine': WashingMachine,
  tv: Tv,
  'water-pump': Droplets,
  geyser: Flame,
  ac: Wind,
};

function CategoryIcon({ icon, active }: { icon: ApplianceIconKey; active: boolean }) {
  const colorClass = active ? 'text-brand-700' : 'text-slate-600';
  if (icon === 'tube') {
    return <FluorescentTubeIcon className={`h-5 w-5 ${colorClass}`} />;
  }
  const Icon = ICON_MAP[icon];
  return <Icon className={`h-5 w-5 ${colorClass}`} strokeWidth={1.9} aria-hidden="true" />;
}

interface ApplianceCardProps {
  category: ApplianceCategory;
  quantities: ApplianceQuantities;
  isExpanded: boolean;
  onToggle: (categoryId: string) => void;
  onQuantityChange: (typeId: string, nextValue: number) => void;
}

export function ApplianceCard({
  category,
  quantities,
  isExpanded,
  onToggle,
  onQuantityChange,
}: ApplianceCardProps) {
  const summary = getCategorySummary(category, quantities);
  const hasSelection = summary.count > 0;
  const panelId = `appliance-panel-${category.id}`;
  const headerId = `appliance-header-${category.id}`;

  const wattageHint = category.isSingleType
    ? `${formatWatts(category.types[0].wattage)} W`
    : `${category.types.length} types · ${category.types
        .map((t) => `${formatWatts(t.wattage)} W`)
        .join(' / ')}`;

  return (
    <div
      className={`overflow-hidden rounded-2xl border bg-white transition-all duration-200 ${
        hasSelection
          ? 'border-brand-300 shadow-sm ring-1 ring-brand-100'
          : isExpanded
            ? 'border-brand-200 shadow-sm'
            : 'border-slate-200 shadow-2xs hover:border-brand-200'
      }`}
    >
      <button
        id={headerId}
        type="button"
        onClick={() => onToggle(category.id)}
        aria-expanded={isExpanded}
        aria-controls={panelId}
        className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-brand-50/40 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-brand-600 sm:px-5 sm:py-4"
      >
        <div className="flex min-w-0 items-center gap-3.5">
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors ${
              hasSelection ? 'bg-brand-100' : 'bg-slate-100'
            }`}
          >
            <CategoryIcon icon={category.icon} active={hasSelection || isExpanded} />
          </div>
          <div className="min-w-0">
            <h3 className="truncate text-[15px] font-semibold text-slate-900 sm:text-base">
              {category.name}
            </h3>
            <p className="mt-0.5 text-xs font-medium text-slate-500 tabular-nums">
              {wattageHint}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2.5">
          {hasSelection && (
            <span className="inline-flex items-center rounded-full bg-brand-100 px-2.5 py-1 text-xs font-semibold text-brand-800 tabular-nums">
              {summary.count} {summary.count === 1 ? 'unit' : 'units'} ·{' '}
              {formatWatts(summary.totalWatts)} W
            </span>
          )}
          <ChevronDown
            className={`h-5 w-5 text-slate-400 transition-transform duration-200 ${
              isExpanded ? 'rotate-180 text-brand-700' : ''
            }`}
            aria-hidden="true"
          />
        </div>
      </button>

      {isExpanded && (
        <div
          id={panelId}
          role="region"
          aria-labelledby={headerId}
          className="border-t border-slate-100 bg-brand-50/25 px-4 py-3 sm:px-5"
        >
          <div className="divide-y divide-slate-100">
            {category.types.map((type) => {
              const qty = sanitizeQuantity(quantities[type.id]);
              const subtotal = qty * type.wattage;

              return (
                <div
                  key={type.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-2.5 first:pt-1 last:pb-1"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-medium text-slate-800">
                        {type.label}
                      </span>
                      <span className="inline-flex items-center rounded-md bg-white px-2 py-0.5 text-xs font-semibold text-brand-700 ring-1 ring-slate-200 tabular-nums">
                        {formatWatts(type.wattage)} W
                      </span>
                    </div>
                    {qty > 0 && (
                      <p className="mt-1 text-xs font-medium text-brand-700 tabular-nums">
                        {qty} × {formatWatts(type.wattage)} W = {formatWatts(subtotal)} W
                      </p>
                    )}
                  </div>

                  <QuantityStepper
                    label={type.breakdownLabel}
                    value={qty}
                    inputId={`qty-${type.id}`}
                    onChange={(nextValue) => onQuantityChange(type.id, nextValue)}
                  />
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
