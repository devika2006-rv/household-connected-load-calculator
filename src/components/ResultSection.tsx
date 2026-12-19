import { Zap } from 'lucide-react';
import type { CalculationResult } from '../types/appliance';
import { formatKw, formatWatts } from '../utils/calculator';

interface ResultSectionProps {
  result: CalculationResult;
}

export function ResultSection({ result }: ResultSectionProps) {
  return (
    <section
      id="calculation-result"
      aria-labelledby="result-heading"
      aria-live="polite"
      className="mt-8 scroll-mt-6"
    >
      <h2
        id="result-heading"
        className="mb-3 text-xs font-bold tracking-[0.12em] text-brand-800 uppercase"
      >
        Connected Load Result
      </h2>

      <div className="overflow-hidden rounded-2xl border border-brand-200 bg-white shadow-sm">
        {/* Summary Hero */}
        <div className="bg-brand-800 px-5 py-6 text-white sm:px-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold tracking-[0.1em] text-brand-200 uppercase">
                Total Connected Load
              </p>
              <p
                className="mt-2 text-4xl font-extrabold tracking-tight text-white tabular-nums sm:text-5xl"
                data-testid="result-kw"
              >
                {formatKw(result.totalKw)} <span className="text-2xl font-bold text-brand-200 sm:text-3xl">kW</span>
              </p>
              <p
                className="mt-1.5 text-base font-medium text-brand-100 tabular-nums"
                data-testid="result-watts"
              >
                {formatWatts(result.totalWatts)} Watts
              </p>
            </div>
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/25">
              <Zap className="h-6 w-6 text-brand-100" strokeWidth={2.2} aria-hidden="true" />
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1 border-t border-white/15 pt-3 text-xs font-medium text-brand-100">
            <span className="tabular-nums">
              {result.items.length} appliance {result.items.length === 1 ? 'type' : 'types'}
            </span>
            <span className="tabular-nums">
              {result.totalUnits} total {result.totalUnits === 1 ? 'unit' : 'units'}
            </span>
          </div>
        </div>

        {/* Breakdown Table */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-brand-50/70 text-xs font-semibold text-brand-900 uppercase tracking-wider">
                <th scope="col" className="px-4 py-3 sm:px-6">
                  Appliance
                </th>
                <th scope="col" className="px-3 py-3 text-right">
                  Quantity
                </th>
                <th scope="col" className="px-3 py-3 text-right">
                  Power
                </th>
                <th scope="col" className="px-4 py-3 text-right sm:px-6">
                  Total
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {result.items.map((item) => (
                <tr key={item.id} className="transition-colors hover:bg-slate-50/70">
                  <td className="px-4 py-3 font-medium text-slate-900 sm:px-6">
                    <span className="inline-flex flex-wrap items-center gap-2">
                      {item.name}
                      {item.isCustom && (
                        <span className="inline-flex items-center rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-slate-600 uppercase">
                          Custom
                        </span>
                      )}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-right text-slate-700 tabular-nums">
                    {item.quantity}
                  </td>
                  <td className="px-3 py-3 text-right text-slate-600 tabular-nums whitespace-nowrap">
                    {formatWatts(item.wattage)} W
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-slate-900 tabular-nums whitespace-nowrap sm:px-6">
                    {formatWatts(item.totalWatts)} W
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="border-t-2 border-slate-200 bg-brand-50/50">
              <tr>
                <td
                  colSpan={3}
                  className="px-4 py-2.5 text-right text-xs font-bold tracking-wider text-slate-700 uppercase sm:px-6"
                >
                  Total
                </td>
                <td className="px-4 py-2.5 text-right text-sm font-bold text-slate-900 tabular-nums whitespace-nowrap sm:px-6">
                  {formatWatts(result.totalWatts)} W
                </td>
              </tr>
              <tr className="border-t border-brand-100 bg-brand-50">
                <td
                  colSpan={3}
                  className="px-4 py-3 text-right text-xs font-bold tracking-wider text-brand-900 uppercase sm:px-6"
                >
                  Connected Load
                </td>
                <td className="px-4 py-3 text-right text-base font-extrabold text-brand-800 tabular-nums whitespace-nowrap sm:px-6">
                  {formatKw(result.totalKw)} kW
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </section>
  );
}
