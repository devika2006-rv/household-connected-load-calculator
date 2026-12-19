import { Check, Pencil, Plus, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import type {
  CustomDevice,
  CustomDeviceDraft,
  CustomDeviceErrors,
} from '../types/appliance';
import { formatWatts, validateCustomDeviceDraft } from '../utils/calculator';
import { QuantityStepper } from './QuantityStepper';

const EMPTY_DRAFT: CustomDeviceDraft = {
  name: '',
  wattage: '',
  quantity: '1',
};

interface CustomDeviceSectionProps {
  devices: readonly CustomDevice[];
  onAddDevice: (device: Omit<CustomDevice, 'id'>) => void;
  onUpdateDevice: (id: string, updates: Omit<CustomDevice, 'id'>) => void;
  onQuantityChange: (id: string, nextQuantity: number) => void;
  onRemoveDevice: (id: string) => void;
  draft: CustomDeviceDraft;
  onDraftChange: (nextDraft: CustomDeviceDraft) => void;
  uncommittedWarning: boolean;
}

export function CustomDeviceSection({
  devices,
  onAddDevice,
  onUpdateDevice,
  onQuantityChange,
  onRemoveDevice,
  draft,
  onDraftChange,
  uncommittedWarning,
}: CustomDeviceSectionProps) {
  const [formErrors, setFormErrors] = useState<CustomDeviceErrors>({});
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<CustomDeviceDraft>(EMPTY_DRAFT);
  const [editErrors, setEditErrors] = useState<CustomDeviceErrors>({});

  const handleFieldChange = (field: keyof CustomDeviceDraft, value: string) => {
    onDraftChange({ ...draft, [field]: value });
    if (formErrors[field]) {
      setFormErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleAddSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const { value, errors } = validateCustomDeviceDraft(draft, devices);
    if (!value) {
      setFormErrors(errors);
      return;
    }

    onAddDevice(value);
    onDraftChange(EMPTY_DRAFT);
    setFormErrors({});
  };

  const startEditing = (device: CustomDevice) => {
    setEditingId(device.id);
    setEditDraft({
      name: device.name,
      wattage: String(device.wattage),
      quantity: String(device.quantity),
    });
    setEditErrors({});
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditDraft(EMPTY_DRAFT);
    setEditErrors({});
  };

  const handleSaveEdit = (event: React.FormEvent<HTMLFormElement>, id: string) => {
    event.preventDefault();
    const { value, errors } = validateCustomDeviceDraft(editDraft, devices, id);
    if (!value) {
      setEditErrors(errors);
      return;
    }
    onUpdateDevice(id, value);
    cancelEditing();
  };

  return (
    <section aria-labelledby="custom-device-heading" className="mt-8">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2
          id="custom-device-heading"
          className="text-xs font-bold tracking-[0.12em] text-brand-800 uppercase"
        >
          Add Custom Device
        </h2>
        {devices.length > 0 && (
          <span className="text-xs font-medium text-slate-500 tabular-nums">
            {devices.length} {devices.length === 1 ? 'device' : 'devices'} added
          </span>
        )}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs sm:p-5">
        <p className="mb-4 text-xs leading-relaxed text-slate-500 sm:text-sm">
          Enter any appliance not listed above with its actual rated power in watts.
        </p>

        <form onSubmit={handleAddSubmit} noValidate className="space-y-4">
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-12">
            <div className="sm:col-span-5">
              <label
                htmlFor="custom-device-name"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Device Name
              </label>
              <input
                id="custom-device-name"
                type="text"
                placeholder="e.g., Computer"
                value={draft.name}
                onChange={(e) => handleFieldChange('name', e.target.value)}
                aria-invalid={Boolean(formErrors.name)}
                aria-describedby={formErrors.name ? 'custom-name-error' : undefined}
                className={`h-11 w-full rounded-xl border bg-slate-50/50 px-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:bg-white focus:outline-none focus:ring-2 ${
                  formErrors.name
                    ? 'border-red-400 focus:border-red-500 focus:ring-red-100'
                    : 'border-slate-200 focus:border-brand-600 focus:ring-brand-100'
                }`}
              />
              {formErrors.name && (
                <p id="custom-name-error" role="alert" className="mt-1 text-xs font-medium text-red-600">
                  {formErrors.name}
                </p>
              )}
            </div>

            <div className="sm:col-span-4">
              <label
                htmlFor="custom-device-power"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Device Power (Watts)
              </label>
              <div className="relative">
                <input
                  id="custom-device-power"
                  type="text"
                  inputMode="decimal"
                  placeholder="e.g., 200"
                  value={draft.wattage}
                  onChange={(e) => handleFieldChange('wattage', e.target.value)}
                  aria-invalid={Boolean(formErrors.wattage)}
                  aria-describedby={formErrors.wattage ? 'custom-power-error' : undefined}
                  className={`h-11 w-full rounded-xl border bg-slate-50/50 pl-3.5 pr-9 text-sm text-slate-900 tabular-nums placeholder:text-slate-400 transition-colors focus:bg-white focus:outline-none focus:ring-2 ${
                    formErrors.wattage
                      ? 'border-red-400 focus:border-red-500 focus:ring-red-100'
                      : 'border-slate-200 focus:border-brand-600 focus:ring-brand-100'
                  }`}
                />
                <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">
                  W
                </span>
              </div>
              {formErrors.wattage && (
                <p id="custom-power-error" role="alert" className="mt-1 text-xs font-medium text-red-600">
                  {formErrors.wattage}
                </p>
              )}
            </div>

            <div className="sm:col-span-3">
              <label
                htmlFor="custom-device-qty"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Quantity
              </label>
              <input
                id="custom-device-qty"
                type="text"
                inputMode="numeric"
                placeholder="e.g., 2"
                value={draft.quantity}
                onChange={(e) => handleFieldChange('quantity', e.target.value)}
                aria-invalid={Boolean(formErrors.quantity)}
                aria-describedby={formErrors.quantity ? 'custom-qty-error' : undefined}
                className={`h-11 w-full rounded-xl border bg-slate-50/50 px-3.5 text-sm text-slate-900 tabular-nums placeholder:text-slate-400 transition-colors focus:bg-white focus:outline-none focus:ring-2 ${
                  formErrors.quantity
                    ? 'border-red-400 focus:border-red-500 focus:ring-red-100'
                    : 'border-slate-200 focus:border-brand-600 focus:ring-brand-100'
                }`}
              />
              {formErrors.quantity && (
                <p id="custom-qty-error" role="alert" className="mt-1 text-xs font-medium text-red-600">
                  {formErrors.quantity}
                </p>
              )}
            </div>
          </div>

          <button
            type="submit"
            className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-brand-700 bg-brand-50 px-4 text-sm font-semibold text-brand-800 transition-colors hover:bg-brand-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 sm:w-auto"
          >
            <Plus className="h-4 w-4" strokeWidth={2.5} />
            Add Device
          </button>

          {uncommittedWarning && (
            <p
              role="status"
              className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800"
            >
              Uncommitted custom device inputs are not included in the calculation. Click
              &ldquo;Add Device&rdquo; with valid values first to include it.
            </p>
          )}
        </form>
      </div>

      {devices.length > 0 && (
        <div className="mt-3.5 space-y-3" aria-label="Added custom devices">
          {devices.map((device) => {
            const isEditing = editingId === device.id;
            const subtotal = device.quantity * device.wattage;

            if (isEditing) {
              return (
                <form
                  key={device.id}
                  onSubmit={(e) => handleSaveEdit(e, device.id)}
                  noValidate
                  className="rounded-2xl border border-brand-300 bg-brand-50/30 p-4 shadow-2xs"
                >
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                    <div className="sm:col-span-5">
                      <label
                        htmlFor={`edit-name-${device.id}`}
                        className="mb-1 block text-xs font-semibold text-slate-700"
                      >
                        Device Name
                      </label>
                      <input
                        id={`edit-name-${device.id}`}
                        type="text"
                        value={editDraft.name}
                        onChange={(e) => {
                          setEditDraft((prev) => ({ ...prev, name: e.target.value }));
                          setEditErrors((prev) => ({ ...prev, name: undefined }));
                        }}
                        className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-100"
                      />
                      {editErrors.name && (
                        <p role="alert" className="mt-1 text-xs font-medium text-red-600">
                          {editErrors.name}
                        </p>
                      )}
                    </div>

                    <div className="sm:col-span-4">
                      <label
                        htmlFor={`edit-power-${device.id}`}
                        className="mb-1 block text-xs font-semibold text-slate-700"
                      >
                        Power (W)
                      </label>
                      <input
                        id={`edit-power-${device.id}`}
                        type="text"
                        inputMode="decimal"
                        value={editDraft.wattage}
                        onChange={(e) => {
                          setEditDraft((prev) => ({ ...prev, wattage: e.target.value }));
                          setEditErrors((prev) => ({ ...prev, wattage: undefined }));
                        }}
                        className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 tabular-nums focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-100"
                      />
                      {editErrors.wattage && (
                        <p role="alert" className="mt-1 text-xs font-medium text-red-600">
                          {editErrors.wattage}
                        </p>
                      )}
                    </div>

                    <div className="sm:col-span-3">
                      <label
                        htmlFor={`edit-qty-${device.id}`}
                        className="mb-1 block text-xs font-semibold text-slate-700"
                      >
                        Quantity
                      </label>
                      <input
                        id={`edit-qty-${device.id}`}
                        type="text"
                        inputMode="numeric"
                        value={editDraft.quantity}
                        onChange={(e) => {
                          setEditDraft((prev) => ({ ...prev, quantity: e.target.value }));
                          setEditErrors((prev) => ({ ...prev, quantity: undefined }));
                        }}
                        className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 tabular-nums focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-100"
                      />
                      {editErrors.quantity && (
                        <p role="alert" className="mt-1 text-xs font-medium text-red-600">
                          {editErrors.quantity}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={cancelEditing}
                      className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                    >
                      <X className="h-3.5 w-3.5" />
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-brand-700 px-3 text-xs font-semibold text-white transition-colors hover:bg-brand-800"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Save Changes
                    </button>
                  </div>
                </form>
              );
            }

            return (
              <div
                key={device.id}
                className={`rounded-2xl border bg-white p-4 transition-colors ${
                  device.quantity > 0
                    ? 'border-brand-300 shadow-2xs ring-1 ring-brand-100'
                    : 'border-slate-200'
                }`}
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="truncate text-[15px] font-semibold text-slate-900">
                        {device.name}
                      </h3>
                      <span className="inline-flex items-center rounded-md bg-brand-50 px-2 py-0.5 text-xs font-semibold text-brand-700 ring-1 ring-brand-200 tabular-nums">
                        {formatWatts(device.wattage)} W
                      </span>
                    </div>
                    <p className="mt-1 text-xs font-medium text-slate-500 tabular-nums">
                      {device.quantity > 0
                        ? `${device.quantity} × ${formatWatts(device.wattage)} W = ${formatWatts(subtotal)} W`
                        : 'Excluded from total while quantity is 0'}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end">
                    <QuantityStepper
                      label={device.name}
                      value={device.quantity}
                      inputId={`custom-qty-card-${device.id}`}
                      onChange={(nextQty) => onQuantityChange(device.id, nextQty)}
                    />
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => startEditing(device)}
                        aria-label={`Edit ${device.name}`}
                        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700 focus-visible:outline-2 focus-visible:outline-brand-600"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveDevice(device.id)}
                        aria-label={`Remove ${device.name}`}
                        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600 focus-visible:outline-2 focus-visible:outline-red-500"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
