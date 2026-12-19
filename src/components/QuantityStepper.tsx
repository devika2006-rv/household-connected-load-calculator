import { Minus, Plus } from 'lucide-react';
import { sanitizeQuantity } from '../utils/calculator';

interface QuantityStepperProps {
  label: string;
  value: number;
  onChange: (nextValue: number) => void;
  min?: number;
  inputId?: string;
}

export function QuantityStepper({
  label,
  value,
  onChange,
  min = 0,
  inputId,
}: QuantityStepperProps) {
  const safeMin = sanitizeQuantity(min);
  const safeValue = Math.max(safeMin, sanitizeQuantity(value));

  const handleDecrement = () => {
    onChange(Math.max(safeMin, safeValue - 1));
  };

  const handleIncrement = () => {
    onChange(safeValue + 1);
  };

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const raw = event.target.value;
    if (raw === '') {
      onChange(safeMin);
      return;
    }
    if (!/^\d+$/.test(raw)) {
      return;
    }
    const parsed = Number(raw);
    if (Number.isSafeInteger(parsed) && parsed >= safeMin) {
      onChange(parsed);
    }
  };

  const atMin = safeValue <= safeMin;

  return (
    <div
      className="inline-flex items-center rounded-xl border border-slate-200 bg-white p-0.5 shadow-2xs"
      role="group"
      aria-label={`${label} quantity controls`}
    >
      <button
        type="button"
        onClick={handleDecrement}
        disabled={atMin}
        aria-label={`Decrease ${label} quantity`}
        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-slate-700 transition-colors hover:bg-brand-50 hover:text-brand-700 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-600 disabled:cursor-not-allowed disabled:text-slate-300 disabled:hover:bg-transparent disabled:hover:text-slate-300"
      >
        <Minus className="h-4 w-4" strokeWidth={2.25} />
      </button>

      <input
        id={inputId}
        type="number"
        inputMode="numeric"
        min={safeMin}
        step={1}
        value={safeValue}
        onChange={handleInputChange}
        onFocus={(e) => e.currentTarget.select()}
        aria-label={`${label} quantity`}
        className="h-9 w-12 bg-transparent text-center text-sm font-semibold text-slate-900 tabular-nums focus:outline-none"
      />

      <button
        type="button"
        onClick={handleIncrement}
        aria-label={`Increase ${label} quantity`}
        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg bg-brand-700 text-white transition-colors hover:bg-brand-800 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-600 active:bg-brand-900"
      >
        <Plus className="h-4 w-4" strokeWidth={2.5} />
      </button>
    </div>
  );
}
