import { X } from 'lucide-react';
import { UI_CONTENT } from '../content/storyContent';

interface StorybookModalProps {
  open: boolean;
  eyebrow: string;
  title: string;
  salutation?: string;
  paragraphs: string[];
  accentHex?: string;
  closeLabel?: string;
  onClose: () => void;
}

export function StorybookModal({
  open,
  eyebrow,
  title,
  salutation,
  paragraphs,
  accentHex,
  closeLabel = UI_CONTENT.defaultCloseLabel,
  onClose,
}: StorybookModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/62 p-4 sm:p-6 pointer-events-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="storybook-modal-title"
      onClick={(e) => {
        e.stopPropagation();
        onClose();
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-fade-scale relative w-full max-w-lg max-h-[82dvh] overflow-y-auto letter-scroll paper-ivory rounded-md border border-gold-500/80 p-7 sm:p-10 text-[#2a1d12] shadow-[0_28px_72px_rgba(0,0,0,0.7)]"
      >
        <div
          className="pointer-events-none absolute inset-3 rounded-sm border border-gold-500/40"
          aria-hidden="true"
        />

        <button
          type="button"
          onClick={onClose}
          aria-label={closeLabel}
          className="relative z-20 float-right flex h-9 w-9 items-center justify-center rounded-full border border-gold-500/50 text-[#3d2914] transition-colors hover:bg-gold-500/15"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="relative z-10">
          {(eyebrow || accentHex) && (
            <div className="flex items-center gap-2.5">
              {accentHex && (
                <span
                  className="inline-block h-3 w-3 rounded-full border border-gold-600/50"
                  style={{ backgroundColor: accentHex }}
                  aria-hidden="true"
                />
              )}
              {eyebrow && (
                <p className="font-body text-xs tracking-[0.2em] uppercase text-burgundy-800/80">
                  {eyebrow}
                </p>
              )}
            </div>
          )}

          <h3
            id="storybook-modal-title"
            className={`${eyebrow || accentHex ? 'mt-2' : 'mt-0'} font-display text-3xl sm:text-4xl font-semibold text-[#2a1d12]`}
          >
            {title}
          </h3>

          <div className="gold-divider my-4 w-24" />

          {salutation && (
            <p className="font-script text-3xl text-burgundy-800 mb-3">{salutation}</p>
          )}

          <div className="space-y-3.5 font-body text-base sm:text-[17px] leading-[1.82] text-[#3a2a1c]">
            {paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>

          <div className="mt-7 flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-sm border border-gold-600/60 px-5 py-2 font-body text-xs tracking-[0.14em] uppercase text-[#3d2914] transition-colors hover:bg-gold-500/15 whitespace-nowrap shrink-0"
            >
              {closeLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
