import { useState } from 'react';
import { OPENING_CONTENT } from '../content/storyContent';
import { holidayAudio } from '../audio/holidayAudio';

interface OpeningChapterProps {
  onOpenDelivery: () => void;
}

export function OpeningChapter({ onOpenDelivery }: OpeningChapterProps) {
  const [unfolding, setUnfolding] = useState(false);

  const handleOpen = () => {
    if (unfolding) return;
    // Start Star Ng Pasko synchronously on the user tap so phones allow playback immediately
    holidayAudio.startMusic();
    setUnfolding(true);
    window.setTimeout(() => {
      onOpenDelivery();
    }, 950);
  };

  return (
    <section
      aria-label="Opening Chapter — A Letter from the Stars"
      className="fixed inset-0 z-20 flex flex-col items-center justify-center px-6 py-16 text-center pointer-events-none"
    >
      {/* Measured midnight scrim behind central text so starlight sky stays vivid while copy stays razor-sharp */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 50%, rgba(3,7,20,0.88) 0%, rgba(3,7,20,0.68) 44%, rgba(3,7,20,0.22) 78%, transparent 100%)',
        }}
      />

      <div className="relative z-10 flex flex-col items-center max-w-2xl pointer-events-auto">
        {/* Animated floating golden envelope */}
        <div
          className={`perspective-1200 mb-7 ${unfolding ? '' : 'animate-float'}`}
        >
          <button
            type="button"
            onClick={handleOpen}
            aria-label="Open your special golden envelope delivery"
            className="group relative block w-[210px] h-[132px] sm:w-[244px] sm:h-[152px] rounded-md transition-transform duration-500 hover:scale-105 focus-visible:outline-gold-400"
            style={{
              boxShadow: unfolding
                ? '0 0 80px rgba(242, 217, 154, 0.72), 0 24px 60px rgba(0, 0, 0, 0.65)'
                : '0 0 42px rgba(224, 187, 110, 0.34), 0 22px 48px rgba(0, 0, 0, 0.58)',
            }}
          >
            {/* Radiant golden light bursting out when unfolding */}
            <div
              className={`absolute inset-x-4 -top-6 bottom-6 rounded-full transition-all duration-700 ${
                unfolding ? 'opacity-100 scale-150 -translate-y-8' : 'opacity-0 scale-75'
              }`}
              style={{
                background:
                  'radial-gradient(circle, rgba(255,244,204,0.95) 0%, rgba(224,187,110,0.45) 45%, transparent 72%)',
              }}
            />

            {/* Envelope back */}
            <div
              className="absolute inset-0 rounded-md border border-gold-300/75"
              style={{
                background:
                  'linear-gradient(155deg, #f3dc9e 0%, #c89b4a 48%, #9d7530 100%)',
              }}
            />

            {/* Rising inner ivory card */}
            <div
              className={`absolute left-3 right-3 top-2 bottom-2 rounded-sm paper-ivory border border-gold-500/40 flex flex-col items-center justify-center transition-transform duration-700 ${
                unfolding ? '-translate-y-14 scale-105' : 'translate-y-0'
              }`}
            >
              <span className="font-script text-xl sm:text-2xl text-burgundy-800">
                {OPENING_CONTENT.envelopeCardLabel}
              </span>
              <div className="mt-1 h-px w-12 bg-gold-500/60" />
            </div>

            {/* Bottom diagonal fold */}
            <svg
              viewBox="0 0 240 150"
              className="absolute inset-0 h-full w-full rounded-md overflow-hidden"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <polygon points="0,150 120,68 240,150" fill="#b88937" opacity="0.96" />
              <polygon points="0,0 120,82 0,150" fill="#cfa250" opacity="0.92" />
              <polygon points="240,0 120,82 240,150" fill="#c1913e" opacity="0.92" />
              <line x1="0" y1="150" x2="120" y2="68" stroke="#f7e4b2" strokeWidth="1" opacity="0.55" />
              <line x1="240" y1="150" x2="120" y2="68" stroke="#f7e4b2" strokeWidth="1" opacity="0.55" />
            </svg>

            {/* Articulated top flap */}
            <div
              className="absolute left-0 right-0 top-0 h-[62%] origin-top transition-transform duration-700 ease-out"
              style={{
                transform: unfolding ? 'rotateX(175deg)' : 'rotateX(0deg)',
                zIndex: unfolding ? 1 : 5,
              }}
            >
              <svg
                viewBox="0 0 240 94"
                className="h-full w-full"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="goldFlap" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f5dfa6" />
                    <stop offset="100%" stopColor="#c3923e" />
                  </linearGradient>
                </defs>
                <polygon
                  points="0,0 240,0 120,92"
                  fill="url(#goldFlap)"
                  stroke="#faebc2"
                  strokeWidth="1.2"
                />
              </svg>
            </div>

            {/* Deep burgundy wax seal with 8-point star */}
            <div
              className={`absolute left-1/2 top-[54%] z-10 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-gold-300/80 transition-all duration-500 ${
                unfolding ? 'scale-125 opacity-0' : 'scale-100 opacity-100 group-hover:scale-110'
              }`}
              style={{
                background: 'radial-gradient(circle at 35% 30%, #9b213b 0%, #591121 75%, #3d0c16 100%)',
                boxShadow: '0 4px 12px rgba(0,0,0,0.45)',
              }}
            >
              <svg className="h-5 w-5 text-gold-200" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 1L14.5 9.5L23 12L14.5 14.5L12 23L9.5 14.5L1 12L9.5 9.5L12 1Z" />
              </svg>
            </div>
          </button>
        </div>

        <p className="font-body text-xs sm:text-sm italic tracking-wide text-champagne/90 mb-3">
          {OPENING_CONTENT.smallText}
        </p>

        <h1
          className="font-display text-4xl sm:text-5xl md:text-6xl font-semibold leading-[1.08] tracking-tight text-ivory-50"
          style={{ textWrap: 'balance', textShadow: '0 6px 28px rgba(0,0,0,0.65)' }}
        >
          {OPENING_CONTENT.heading}
        </h1>

        <p className="mt-4 max-w-lg font-body text-sm sm:text-base leading-relaxed text-ivory-200/90">
          {OPENING_CONTENT.supportingText}
        </p>

        <div className="gold-divider my-5 w-44" />

        <p className="font-display text-lg sm:text-xl italic tracking-wide text-gold-300">
          {OPENING_CONTENT.recipient}
        </p>

        <button
          type="button"
          onClick={handleOpen}
          disabled={unfolding}
          className="btn-gold-shimmer mt-7 inline-flex items-center justify-center rounded-sm border border-gold-200/80 px-8 py-3.5 font-body text-xs sm:text-sm font-medium tracking-[0.14em] uppercase text-[#1c1205] shadow-[0_10px_32px_rgba(200,155,74,0.35)] transition-transform duration-200 hover:scale-[1.025] active:scale-[0.98] whitespace-nowrap shrink-0"
          style={{
            background: 'linear-gradient(135deg, #f5dfa2 0%, #d4a64c 52%, #e8c776 100%)',
          }}
        >
          {unfolding ? OPENING_CONTENT.openingStateLabel : OPENING_CONTENT.buttonLabel}
        </button>
      </div>
    </section>
  );
}
