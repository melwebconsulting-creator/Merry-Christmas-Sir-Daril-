import { useState } from 'react';
import { X } from 'lucide-react';
import {
  LETTERS_SECTION_CONTENT,
  MAGICAL_LETTERS,
  SIGNATURE_TEXT,
  type MagicalLetter,
} from '../content/storyContent';
import { holidayAudio } from '../audio/holidayAudio';

interface ThreeLettersChapterProps {
  onAllRead?: () => void;
  onAdvance?: () => void;
}

export function ThreeLettersChapter({ onAllRead, onAdvance }: ThreeLettersChapterProps) {
  const [openLetter, setOpenLetter] = useState<MagicalLetter | null>(null);
  const [readIds, setReadIds] = useState<Record<string, boolean>>({});

  const handleOpen = (letter: MagicalLetter) => {
    setOpenLetter(letter);
    holidayAudio.playSparkleBurst();
    setReadIds((prev) => {
      const next = { ...prev, [letter.id]: true };
      if (Object.keys(next).length === MAGICAL_LETTERS.length && onAllRead) {
        onAllRead();
      }
      return next;
    });
  };

  const handleClose = () => {
    setOpenLetter(null);
  };

  return (
    <section
      aria-label="Chapter Three — The Three Magical Letters"
      onClick={() => {
        if (!openLetter && onAdvance) onAdvance();
      }}
      className="fixed inset-0 z-20 flex flex-col items-center justify-center px-4 sm:px-8 pt-16 pb-16 cursor-pointer"
    >
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 50%, rgba(3,7,20,0.86) 0%, rgba(3,7,20,0.62) 60%, rgba(3,7,20,0.32) 100%)',
        }}
      />

      <div className="relative z-10 w-full max-w-5xl pointer-events-auto">
        <div className="text-center mb-8 sm:mb-10">
          {LETTERS_SECTION_CONTENT.eyebrow && (
            <p className="font-body text-xs tracking-[0.22em] uppercase text-gold-200">
              {LETTERS_SECTION_CONTENT.eyebrow}
            </p>
          )}
          <h2
            className={`${LETTERS_SECTION_CONTENT.eyebrow ? 'mt-2' : ''} font-display text-3xl sm:text-5xl font-semibold text-ivory-50`}
            style={{
              textWrap: 'balance',
              textShadow: '0 4px 22px rgba(0,0,0,0.92), 0 1px 4px rgba(0,0,0,0.95)',
            }}
          >
            {LETTERS_SECTION_CONTENT.title}
          </h2>
          <p
            className="mt-2 font-body text-sm text-ivory-100/95"
            style={{ textShadow: '0 2px 12px rgba(0,0,0,0.95)' }}
          >
            {LETTERS_SECTION_CONTENT.prompt}
          </p>
        </div>

        {/* Three distinct tactile envelopes */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-7 max-h-[60dvh] overflow-y-auto md:overflow-visible px-1 pb-2 letter-scroll">
          {MAGICAL_LETTERS.map((letter, index) => {
            const isRead = !!readIds[letter.id];
            const isIvory = letter.theme === 'ivory';
            const isBurgundy = letter.theme === 'burgundy';

            return (
              <button
                key={letter.id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleOpen(letter);
                }}
                className={`group relative flex flex-col justify-between text-left rounded-md p-5 sm:p-6 min-h-[168px] sm:min-h-[246px] transition-all duration-300 hover:-translate-y-2 focus-visible:outline-gold-400 ${
                  isIvory
                    ? 'paper-ivory text-[#2b1f14] border border-gold-500/70'
                    : isBurgundy
                    ? 'paper-burgundy text-ivory-50 border border-gold-400/60'
                    : 'paper-midnight text-ivory-50 border border-gold-300/55'
                }`}
                style={{
                  boxShadow:
                    '0 18px 42px rgba(0,0,0,0.52), 0 0 0 1px rgba(224,187,110,0.16) inset',
                  animationDelay: `${index * 120}ms`,
                }}
              >
                {/* Theme-specific delicate visual craftsmanship */}
                {isIvory && (
                  <div
                    className="pointer-events-none absolute inset-2.5 rounded-sm border border-gold-500/45"
                    aria-hidden="true"
                  />
                )}

                {isBurgundy && (
                  <>
                    {/* Golden satin ribbon cross & knot */}
                    <div
                      className="pointer-events-none absolute inset-x-0 top-1/2 h-4 -translate-y-1/2 opacity-90"
                      style={{
                        background:
                          'linear-gradient(180deg, #f3dc9e 0%, #c89b4a 52%, #9d7530 100%)',
                      }}
                      aria-hidden="true"
                    />
                    <div
                      className="pointer-events-none absolute inset-y-0 left-1/2 w-4 -translate-x-1/2 opacity-85"
                      style={{
                        background:
                          'linear-gradient(90deg, #9d7530 0%, #f3dc9e 48%, #9d7530 100%)',
                      }}
                      aria-hidden="true"
                    />
                    <div
                      className="pointer-events-none absolute left-1/2 top-1/2 h-9 w-9 -translate-x-1/2 -translate-y-1/2 rounded-full border border-gold-200/80 shadow-md"
                      style={{
                        background: 'radial-gradient(circle at 35% 30%, #faebc2, #b88937)',
                      }}
                      aria-hidden="true"
                    />
                  </>
                )}

                {letter.theme === 'midnight' && (
                  <svg
                    className="pointer-events-none absolute inset-0 h-full w-full opacity-65"
                    viewBox="0 0 280 240"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M40 58 L95 42 L152 74 L212 46 L246 92"
                      stroke="#f2d99a"
                      strokeWidth="0.9"
                      strokeOpacity="0.55"
                    />
                    <path
                      d="M95 42 L116 118 L178 134 L212 46"
                      stroke="#f2d99a"
                      strokeWidth="0.7"
                      strokeOpacity="0.35"
                    />
                    {[
                      [40, 58],
                      [95, 42],
                      [152, 74],
                      [212, 46],
                      [246, 92],
                      [116, 118],
                      [178, 134],
                      [62, 188],
                      [222, 182],
                    ].map(([cx, cy], i) => (
                      <circle
                        key={i}
                        cx={cx}
                        cy={cy}
                        r={i % 2 === 0 ? 2.4 : 1.7}
                        fill="#faebc2"
                      />
                    ))}
                  </svg>
                )}

                {/* Card top header */}
                <div className="relative z-10 flex items-center justify-between gap-2">
                  <span
                    className={`font-body text-[11px] tracking-[0.2em] uppercase ${
                      isIvory ? 'text-burgundy-800/80' : 'text-gold-300'
                    }`}
                  >
                    {letter.label}
                  </span>
                  <span
                    className={`font-body text-[11px] italic ${
                      isIvory ? 'text-gold-600' : 'text-champagne/75'
                    }`}
                  >
                    {isRead ? LETTERS_SECTION_CONTENT.openedLabel : LETTERS_SECTION_CONTENT.sealedLabel}
                  </span>
                </div>

                {/* Center wax seal for ivory & midnight letters */}
                {!isBurgundy && (
                  <div className="relative z-10 my-auto flex justify-center py-4">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-full border transition-transform duration-300 group-hover:scale-110 ${
                        isIvory
                          ? 'border-gold-300/80 text-gold-200'
                          : 'border-gold-200/85 text-midnight-950'
                      }`}
                      style={{
                        background: isIvory
                          ? 'radial-gradient(circle at 35% 30%, #9b213b, #591121 75%, #3d0c16)'
                          : 'radial-gradient(circle at 35% 30%, #faebc2, #c89b4a 75%, #9d7530)',
                        boxShadow: '0 6px 18px rgba(0,0,0,0.35)',
                      }}
                    >
                      <span className="font-display text-lg font-semibold leading-none">
                        {letter.waxInitial}
                      </span>
                    </div>
                  </div>
                )}

                {isBurgundy && <div className="my-auto h-12" aria-hidden="true" />}

                {/* Card title bottom */}
                <div className="relative z-10 rounded-sm bg-black/0">
                  <h3
                    className={`font-display text-2xl font-semibold leading-tight ${
                      isIvory ? 'text-[#24170c]' : 'text-ivory-50'
                    }`}
                    style={
                      isIvory
                        ? undefined
                        : { textShadow: '0 2px 10px rgba(0,0,0,0.85)' }
                    }
                  >
                    {letter.title}
                  </h3>
                  <p
                    className={`mt-1 font-body text-xs ${
                      isIvory ? 'text-[#4e3820]' : 'text-gold-200'
                    }`}
                    style={
                      isIvory
                        ? undefined
                        : { textShadow: '0 1px 6px rgba(0,0,0,0.9)' }
                    }
                  >
                    {isRead ? LETTERS_SECTION_CONTENT.readAgainLabel : LETTERS_SECTION_CONTENT.unfoldLabel}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Unfolded Full Letter Modal */}
      {openLetter && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-black/68 p-4 sm:p-6 pointer-events-auto cursor-default"
          role="dialog"
          aria-modal="true"
          aria-labelledby="opened-letter-title"
          onClick={(e) => {
            e.stopPropagation();
            handleClose();
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`animate-fade-scale relative w-full max-w-xl max-h-[84vh] overflow-y-auto letter-scroll rounded-md p-7 sm:p-11 shadow-[0_28px_80px_rgba(0,0,0,0.75)] ${
              openLetter.theme === 'ivory'
                ? 'paper-ivory text-[#2a1d12] border border-gold-500/80'
                : openLetter.theme === 'burgundy'
                ? 'paper-burgundy text-ivory-50 border border-gold-300/75'
                : 'paper-midnight text-ivory-50 border border-gold-300/70'
            }`}
          >
            {/* Delicate inner hairline frame */}
            <div
              className={`pointer-events-none absolute inset-3 rounded-sm border ${
                openLetter.theme === 'ivory' ? 'border-gold-500/45' : 'border-gold-300/35'
              }`}
              aria-hidden="true"
            />

            {/* Midnight starlight SVG ornament */}
            {openLetter.theme === 'midnight' && (
              <svg
                className="pointer-events-none absolute top-4 right-14 h-24 w-36 opacity-50"
                viewBox="0 0 180 100"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M16 70 L58 40 L108 55 L154 22"
                  stroke="#f2d99a"
                  strokeWidth="1"
                  strokeOpacity="0.6"
                />
                {[
                  [16, 70],
                  [58, 40],
                  [108, 55],
                  [154, 22],
                ].map(([cx, cy], idx) => (
                  <circle key={idx} cx={cx} cy={cy} r="2.8" fill="#faebc2" />
                ))}
              </svg>
            )}

            <button
              type="button"
              onClick={handleClose}
              aria-label="Close letter"
              className={`relative z-20 float-right flex h-9 w-9 items-center justify-center rounded-full border transition-colors ${
                openLetter.theme === 'ivory'
                  ? 'border-gold-500/50 text-[#3d2914] hover:bg-gold-500/15'
                  : 'border-gold-300/45 text-ivory-100 hover:bg-white/10'
              }`}
            >
              <X className="h-4 w-4" />
            </button>

            <div className="relative z-10">
              <p
                className={`font-body text-xs tracking-[0.22em] uppercase ${
                  openLetter.theme === 'ivory' ? 'text-burgundy-800/80' : 'text-gold-300'
                }`}
              >
                {openLetter.label}
              </p>

              <h3
                id="opened-letter-title"
                className={`mt-2 font-display text-3xl sm:text-4xl font-semibold ${
                  openLetter.theme === 'ivory' ? 'text-[#2a1d12]' : 'text-ivory-50'
                }`}
              >
                {openLetter.title}
              </h3>

              <div className="gold-divider my-5 w-28" />

              <p
                className={`font-script text-3xl sm:text-4xl mb-4 ${
                  openLetter.theme === 'ivory' ? 'text-burgundy-800' : 'text-gold-200'
                }`}
              >
                {openLetter.salutation}
              </p>

              <div
                className={`space-y-4 font-body text-base sm:text-[17px] leading-[1.85] ${
                  openLetter.theme === 'ivory' ? 'text-[#3a2a1c]' : 'text-ivory-100/95'
                }`}
              >
                {openLetter.paragraphs.map((paragraph, pIdx) => (
                  <p key={pIdx}>{paragraph}</p>
                ))}
              </div>

              <div className="mt-8 flex items-end justify-between gap-4">
                <div>
                  <p
                    className={`font-display text-xl italic ${
                      openLetter.theme === 'ivory' ? 'text-[#4e3823]' : 'text-gold-200'
                    }`}
                  >
                    {openLetter.closing}
                  </p>
                  <p
                    className={`mt-1 font-script text-2xl ${
                      openLetter.theme === 'ivory' ? 'text-burgundy-800' : 'text-champagne'
                    }`}
                  >
                    {SIGNATURE_TEXT}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleClose}
                  className={`rounded-sm border px-5 py-2 font-body text-xs tracking-[0.14em] uppercase transition-colors whitespace-nowrap shrink-0 ${
                    openLetter.theme === 'ivory'
                      ? 'border-gold-600/60 text-[#3d2914] hover:bg-gold-500/15'
                      : 'border-gold-300/60 text-gold-200 hover:bg-gold-300/15'
                  }`}
                >
                  {LETTERS_SECTION_CONTENT.foldButtonLabel}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
