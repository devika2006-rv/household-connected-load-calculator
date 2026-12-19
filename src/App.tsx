import {
  AlertCircle,
  Calculator,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Zap,
} from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { ApplianceCard } from './components/ApplianceCard';
import { CustomDeviceSection } from './components/CustomDeviceSection';
import { ResetConfirmModal } from './components/ResetConfirmModal';
import { ResultSection } from './components/ResultSection';
import {
  APPLIANCE_CATEGORIES,
  createInitialQuantities,
  DEFAULT_VISIBLE_CATEGORY_COUNT,
} from './data/appliances';
import type {
  ApplianceQuantities,
  CustomDevice,
  CustomDeviceDraft,
} from './types/appliance';
import {
  calculateConnectedLoad,
  getCategorySummary,
  sanitizeQuantity,
} from './utils/calculator';

const EMPTY_CUSTOM_DRAFT: CustomDeviceDraft = {
  name: '',
  wattage: '',
  quantity: '1',
};

function generateCustomDeviceId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `custom-${crypto.randomUUID()}`;
  }
  return `custom-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export default function App() {
  const [quantities, setQuantities] = useState<ApplianceQuantities>(() =>
    createInitialQuantities()
  );
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(
    () => new Set()
  );
  const [showAllCategories, setShowAllCategories] = useState(false);
  const [customDevices, setCustomDevices] = useState<CustomDevice[]>([]);
  const [customDraft, setCustomDraft] =
    useState<CustomDeviceDraft>(EMPTY_CUSTOM_DRAFT);
  const [hasCalculated, setHasCalculated] = useState(false);
  const [emptySelectionError, setEmptySelectionError] = useState(false);
  const [uncommittedWarning, setUncommittedWarning] = useState(false);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);

  const resultAnchorRef = useRef<HTMLDivElement | null>(null);

  const visibleCategories = showAllCategories
    ? APPLIANCE_CATEGORIES
    : APPLIANCE_CATEGORIES.slice(0, DEFAULT_VISIBLE_CATEGORY_COUNT);

  const hiddenSelectedCount = useMemo(() => {
    if (showAllCategories) {
      return 0;
    }
    return APPLIANCE_CATEGORIES.slice(DEFAULT_VISIBLE_CATEGORY_COUNT).reduce(
      (count, category) => {
        const summary = getCategorySummary(category, quantities);
        return count + (summary.count > 0 ? 1 : 0);
      },
      0
    );
  }, [quantities, showAllCategories]);

  const currentCalculation = useMemo(
    () => calculateConnectedLoad(quantities, customDevices),
    [quantities, customDevices]
  );

  const hasAnyDataEntered = useMemo(() => {
    const anyPredefined = Object.values(quantities).some((qty) => qty > 0);
    const anyCustom = customDevices.length > 0;
    const anyDraft =
      customDraft.name.trim().length > 0 || customDraft.wattage.trim().length > 0;
    return anyPredefined || anyCustom || anyDraft || hasCalculated;
  }, [quantities, customDevices, customDraft, hasCalculated]);

  const handleToggleCategory = (categoryId: string) => {
    setExpandedCategories((prev) => {
      const next = new Set(prev);
      if (next.has(categoryId)) {
        next.delete(categoryId);
      } else {
        next.add(categoryId);
      }
      return next;
    });
  };

  const handleQuantityChange = (typeId: string, nextValue: number) => {
    const safeValue = sanitizeQuantity(nextValue);
    setQuantities((prev) => ({
      ...prev,
      [typeId]: safeValue,
    }));
    if (safeValue > 0 && emptySelectionError) {
      setEmptySelectionError(false);
    }
  };

  const handleAddCustomDevice = (device: Omit<CustomDevice, 'id'>) => {
    setCustomDevices((prev) => [
      ...prev,
      {
        ...device,
        id: generateCustomDeviceId(),
      },
    ]);
    setUncommittedWarning(false);
    if (device.quantity > 0 && emptySelectionError) {
      setEmptySelectionError(false);
    }
  };

  const handleUpdateCustomDevice = (
    id: string,
    updates: Omit<CustomDevice, 'id'>
  ) => {
    setCustomDevices((prev) =>
      prev.map((device) =>
        device.id === id ? { ...updates, id: device.id } : device
      )
    );
    if (updates.quantity > 0 && emptySelectionError) {
      setEmptySelectionError(false);
    }
  };

  const handleCustomQuantityChange = (id: string, nextQuantity: number) => {
    const safeQty = sanitizeQuantity(nextQuantity);
    setCustomDevices((prev) =>
      prev.map((device) =>
        device.id === id ? { ...device, quantity: safeQty } : device
      )
    );
    if (safeQty > 0 && emptySelectionError) {
      setEmptySelectionError(false);
    }
  };

  const handleRemoveCustomDevice = (id: string) => {
    setCustomDevices((prev) => prev.filter((device) => device.id !== id));
  };

  const handleCustomDraftChange = (nextDraft: CustomDeviceDraft) => {
    setCustomDraft(nextDraft);
    const hasUncommittedText =
      nextDraft.name.trim().length > 0 || nextDraft.wattage.trim().length > 0;
    if (!hasUncommittedText && uncommittedWarning) {
      setUncommittedWarning(false);
    }
  };

  const handleCalculate = () => {
    const hasUncommittedText =
      customDraft.name.trim().length > 0 || customDraft.wattage.trim().length > 0;
    setUncommittedWarning(hasUncommittedText);

    const latest = calculateConnectedLoad(quantities, customDevices);
    if (latest.items.length === 0) {
      setEmptySelectionError(true);
      setHasCalculated(false);
      return;
    }

    setEmptySelectionError(false);
    setHasCalculated(true);

    requestAnimationFrame(() => {
      resultAnchorRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    });
  };

  const handleResetConfirm = () => {
    setQuantities(createInitialQuantities());
    setExpandedCategories(new Set());
    setShowAllCategories(false);
    setCustomDevices([]);
    setCustomDraft(EMPTY_CUSTOM_DRAFT);
    setHasCalculated(false);
    setEmptySelectionError(false);
    setUncommittedWarning(false);
    setIsResetModalOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const showResultSection = hasCalculated && currentCalculation.items.length > 0;
  const showClearedAfterCalcWarning =
    hasCalculated && currentCalculation.items.length === 0;

  return (
    <div className="min-h-screen bg-surface pb-14">
      {/* Compact Utility Header */}
      <header className="border-b border-brand-100 bg-white">
        <div className="mx-auto max-w-2xl px-4 py-6 sm:px-6 sm:py-7">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-700 text-white shadow-sm">
              <Zap className="h-5 w-5" strokeWidth={2.4} aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-[28px] sm:leading-tight">
                Connected Load Calculator
              </h1>
              <p className="mt-0.5 text-sm font-semibold text-brand-700">
                Household Energy Survey | Vasudha Foundation
              </p>
            </div>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-slate-600">
            Select household appliances and enter their quantities to calculate the
            total connected load.
          </p>
        </div>
      </header>

      {/* Main Calculator Content */}
      <main className="mx-auto max-w-2xl px-4 pt-6 sm:px-6 sm:pt-7">
        {/* Predefined Appliances Section */}
        <section aria-labelledby="appliances-heading">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2
              id="appliances-heading"
              className="text-xs font-bold tracking-[0.12em] text-brand-800 uppercase"
            >
              Select Household Appliances
            </h2>
            <span className="text-xs font-medium text-slate-500 tabular-nums">
              {visibleCategories.length} of {APPLIANCE_CATEGORIES.length} shown
            </span>
          </div>

          <div className="space-y-3">
            {visibleCategories.map((category) => (
              <ApplianceCard
                key={category.id}
                category={category}
                quantities={quantities}
                isExpanded={expandedCategories.has(category.id)}
                onToggle={handleToggleCategory}
                onQuantityChange={handleQuantityChange}
              />
            ))}
          </div>

          {/* Show More / Show Less Toggle */}
          <div className="mt-4">
            <button
              type="button"
              onClick={() => setShowAllCategories((prev) => !prev)}
              aria-expanded={showAllCategories}
              className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-brand-200 bg-white px-4 text-sm font-semibold text-brand-800 shadow-2xs transition-colors hover:border-brand-300 hover:bg-brand-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
            >
              {showAllCategories ? (
                <>
                  Show Less
                  <ChevronUp className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
                </>
              ) : (
                <>
                  Show More Appliances
                  {hiddenSelectedCount > 0 && (
                    <span className="inline-flex items-center rounded-full bg-brand-100 px-2 py-0.5 text-xs font-bold text-brand-800 tabular-nums">
                      {hiddenSelectedCount} selected
                    </span>
                  )}
                  <ChevronDown className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
                </>
              )}
            </button>
          </div>
        </section>

        {/* Custom Devices Section */}
        <CustomDeviceSection
          devices={customDevices}
          onAddDevice={handleAddCustomDevice}
          onUpdateDevice={handleUpdateCustomDevice}
          onQuantityChange={handleCustomQuantityChange}
          onRemoveDevice={handleRemoveCustomDevice}
          draft={customDraft}
          onDraftChange={handleCustomDraftChange}
          uncommittedWarning={uncommittedWarning}
        />

        {/* Validation Alert */}
        {(emptySelectionError || showClearedAfterCalcWarning) && (
          <div
            role="alert"
            className="mt-6 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3.5 text-sm text-red-800"
          >
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" aria-hidden="true" />
            <p className="font-medium leading-snug">
              Please select at least one appliance or add a custom device with a
              quantity greater than 0 to calculate the connected load.
            </p>
          </div>
        )}

        {/* Primary Action Buttons */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={handleCalculate}
            className="flex h-13 flex-1 cursor-pointer items-center justify-center gap-2.5 rounded-xl bg-brand-700 px-6 text-sm font-bold tracking-wider text-white uppercase shadow-sm transition-colors hover:bg-brand-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 active:bg-brand-900 sm:text-[15px]"
          >
            <Calculator className="h-5 w-5" strokeWidth={2.2} aria-hidden="true" />
            Calculate Connected Load
          </button>

          <button
            type="button"
            onClick={() => setIsResetModalOpen(true)}
            disabled={!hasAnyDataEntered}
            className="flex h-13 cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 shadow-2xs transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-slate-200 disabled:hover:bg-white disabled:hover:text-slate-700 sm:w-auto"
          >
            <RotateCcw className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
            Reset
          </button>
        </div>

        {/* Calculation Result Section */}
        <div ref={resultAnchorRef}>
          {showResultSection && <ResultSection result={currentCalculation} />}
        </div>
      </main>

      <ResetConfirmModal
        open={isResetModalOpen}
        onCancel={() => setIsResetModalOpen(false)}
        onConfirm={handleResetConfirm}
      />
    </div>
  );
}
