import React, { useState } from 'react';
import { Check, Copy, RotateCcw, X } from 'lucide-react';
import {
  buildShareableCountdownUrl,
  getDefaultLaunchConfig,
  LaunchConfig,
  toLocalDateTimeInputValue,
} from '../utils/countdown';

interface CustomizeModalProps {
  isOpen: boolean;
  config: LaunchConfig;
  onClose: () => void;
  onSave: (nextConfig: LaunchConfig) => void;
}

export function CustomizeModal({ isOpen, config, onClose, onSave }: CustomizeModalProps) {
  const [dateInput, setDateInput] = useState(() => toLocalDateTimeInputValue(config.targetIso));
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const applyPresetDays = (days: number) => {
    const target = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
    target.setMinutes(0, 0, 0);
    setDateInput(toLocalDateTimeInputValue(target.toISOString()));
    setError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = new Date(dateInput);
    if (Number.isNaN(parsed.getTime())) {
      setError('Please select a valid release date and time.');
      return;
    }

    const updated: LaunchConfig = {
      targetIso: parsed.toISOString(),
      testingWindowDays: config.testingWindowDays,
      releaseNote: config.releaseNote,
    };
    onSave(updated);
    window.history.replaceState({}, '', buildShareableCountdownUrl(updated));
    onClose();
  };

  const handleCopyShareLink = async () => {
    const parsed = new Date(dateInput);
    if (Number.isNaN(parsed.getTime())) {
      setError('Set a valid date first.');
      return;
    }
    const previewConfig: LaunchConfig = {
      targetIso: parsed.toISOString(),
      testingWindowDays: config.testingWindowDays,
      releaseNote: config.releaseNote,
    };
    try {
      await navigator.clipboard.writeText(buildShareableCountdownUrl(previewConfig));
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 2500);
    } catch {
      setError('Save and copy the URL from the browser address bar.');
    }
  };

  const handleReset = () => {
    const def = getDefaultLaunchConfig();
    setDateInput(toLocalDateTimeInputValue(def.targetIso));
    onSave(def);
    window.history.replaceState({}, '', window.location.pathname);
    setError('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#020705]/85 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="customize-modal-title"
    >
      <div className="w-full max-w-md bg-[#0A1612] border border-[#1E382D] rounded-xl p-6 text-[#F4EFE6]">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#162B22]">
          <div>
            <h2 id="customize-modal-title" className="font-display text-2xl font-semibold text-[#F4EFE6]">
              Set Release Time
            </h2>
            <p className="mt-1 text-xs text-[#9CB0A7]">
              Adjust the Google Play release countdown and copy a shareable link.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="p-2 rounded-lg text-[#9CB0A7] hover:text-[#F4EFE6] hover:bg-[#12261E] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <span className="block text-xs font-medium text-[#B8C7C0] mb-2">
              Quick Presets
            </span>
            <div className="flex flex-wrap gap-2">
              {[7, 14, 21].map((days) => (
                <button
                  key={days}
                  type="button"
                  onClick={() => applyPresetDays(days)}
                  className="px-3.5 py-2 rounded-lg border border-[#1E382D] bg-[#050C0A] hover:border-[#E2B94B] text-xs font-medium text-[#F4EFE6] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {days} Days
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="launch-datetime" className="block text-xs font-medium text-[#B8C7C0] mb-1.5">
              Target Release Date &amp; Time
            </label>
            <input
              id="launch-datetime"
              type="datetime-local"
              value={dateInput}
              onChange={(e) => {
                setDateInput(e.target.value);
                setError('');
              }}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#050C0A] border border-[#1E382D] text-sm text-[#F4EFE6] focus:outline-none focus:border-[#E2B94B]"
              required
            />
          </div>

          {error && (
            <p className="text-xs font-medium text-[#F87171]" role="alert">
              {error}
            </p>
          )}

          <div className="pt-4 border-t border-[#162B22] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyShareLink}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#1E382D] text-xs font-medium text-[#B8C7C0] hover:text-[#F4EFE6] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copiedUrl ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#10B981]" aria-hidden="true" />
                    <span className="text-[#10B981]">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-[#E2B94B]" aria-hidden="true" />
                    <span>Copy Link</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-medium text-[#8FA39A] hover:text-[#F4EFE6] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reset</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 rounded-lg text-xs font-medium text-[#B8C7C0] hover:text-[#F4EFE6] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#E2B94B] text-[#050C0A] text-xs font-semibold hover:bg-[#ECC864] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Save
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
