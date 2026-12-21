import { useCallback, useEffect, useRef, useState } from 'react';
import {
  List,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  FINAL_LETTER_CONTENT,
  FIREWORKS_CONTENT,
  FOOTER_CREDIT,
  MIDNIGHT_CLOCK_CONTENT,
  POST_OFFICE_CONTENT,
  RECIPIENT_NAME,
  SITE_DESCRIPTION,
  SITE_TITLE,
  SNOW_GLOBE_CONTENT,
  STORY_CHAPTERS,
  TAP_HINTS,
  UI_CONTENT,
  WISHING_TREE_CONTENT,
  type ChapterId,
  type TreeWish,
} from './content/storyContent';
import { holidayAudio } from './audio/holidayAudio';
import { StarlightSceneManager } from './three/StarlightSceneManager';
import { LoadingScreen } from './components/LoadingScreen';
import { FallbackBackdrop } from './components/FallbackBackdrop';
import { OpeningChapter } from './components/OpeningChapter';
import { ThreeLettersChapter } from './components/ThreeLettersChapter';
import { StorybookModal } from './components/StorybookModal';
import { FireworksCanvas } from './components/FireworksCanvas';

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const managerRef = useRef<StarlightSceneManager | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const [chapter, setChapter] = useState<ChapterId>('opening');
  const [sceneReady, setSceneReady] = useState(false);
  const [webglFallback, setWebglFallback] = useState(false);
  const [musicOn, setMusicOn] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [transitionPulse, setTransitionPulse] = useState(false);

  // Chapter-specific interactive state
  const [mailboxModalOpen, setMailboxModalOpen] = useState(false);
  const [mailboxOpened, setMailboxOpened] = useState(false);
  const [activeWish, setActiveWish] = useState<TreeWish | null>(null);
  const [discoveredWishes, setDiscoveredWishes] = useState<Record<string, boolean>>({});
  const [snowGlobeShaken, setSnowGlobeShaken] = useState(false);

  // Chapter 6 Midnight Clock animation state
  const [clockProgress, setClockProgress] = useState(0);
  const [struckMidnight, setStruckMidnight] = useState(false);

  const chapterIndex = STORY_CHAPTERS.findIndex((c) => c.id === chapter);

  // Keep refs of live values for Three.js pointer callbacks without re-mounting WebGL
  const stateRef = useRef({
    chapter,
    chapterIndex,
    menuOpen,
    mailboxModalOpen,
    hasActiveWish: !!activeWish,
    struckMidnight,
  });
  stateRef.current = {
    chapter,
    chapterIndex,
    menuOpen,
    mailboxModalOpen,
    hasActiveWish: !!activeWish,
    struckMidnight,
  };

  const goToChapter = useCallback((target: ChapterId) => {
    setTransitionPulse(true);
    window.setTimeout(() => setTransitionPulse(false), 380);
    setChapter(target);
    setMenuOpen(false);
    setMailboxModalOpen(false);
    setActiveWish(null);
    if (target === 'midnight-clock') {
      setClockProgress(0);
      setStruckMidnight(false);
    }
  }, []);

  const advanceChapter = useCallback(() => {
    const {
      chapter: cur,
      chapterIndex: idx,
      menuOpen: isMenu,
      mailboxModalOpen: isMailOpen,
      hasActiveWish,
      struckMidnight: isMidnight,
    } = stateRef.current;

    if (isMenu || isMailOpen || hasActiveWish) return;
    if (cur === 'opening' || cur === 'fireworks' || cur === 'final-letter') return;

    // On midnight clock, first tap strikes midnight; next tap advances to fireworks
    if (cur === 'midnight-clock' && !isMidnight) {
      setClockProgress(1);
      setStruckMidnight(true);
      holidayAudio.playClockStrike();
      return;
    }

    if (idx < STORY_CHAPTERS.length - 1) {
      goToChapter(STORY_CHAPTERS[idx + 1].id);
    }
  }, [goToChapter]);

  const retreatChapter = useCallback(() => {
    const { chapterIndex: idx, menuOpen: isMenu, mailboxModalOpen: isMailOpen, hasActiveWish } =
      stateRef.current;
    if (isMenu || isMailOpen || hasActiveWish) return;
    if (idx > 0) {
      goToChapter(STORY_CHAPTERS[idx - 1].id);
    }
  }, [goToChapter]);

  const handleOpenDelivery = useCallback(() => {
    holidayAudio.playSparkleBurst();
    goToChapter('post-office');
  }, [goToChapter]);

  const handleMailboxTrigger = useCallback(() => {
    managerRef.current?.triggerMailbox();
    setMailboxOpened(true);
    setMailboxModalOpen(true);
    holidayAudio.playSparkleBurst();
  }, []);

  const handleOrnamentSelect = useCallback((wishId: string) => {
    const found = WISHING_TREE_CONTENT.wishes.find((w) => w.id === wishId);
    if (!found) return;
    managerRef.current?.triggerOrnament(wishId);
    setActiveWish(found);
    setDiscoveredWishes((prev) => ({ ...prev, [wishId]: true }));
    holidayAudio.playChime(80 + WISHING_TREE_CONTENT.wishes.indexOf(found) * 2);
  }, []);

  const handleShakeGlobe = useCallback(() => {
    managerRef.current?.triggerSnowGlobeShake();
    setSnowGlobeShaken(true);
    holidayAudio.playSparkleBurst();
  }, []);

  const handleStrikeMidnight = useCallback(() => {
    setClockProgress(1);
    setStruckMidnight(true);
    holidayAudio.playClockStrike();
  }, []);

  const handleToggleMusic = useCallback(() => {
    holidayAudio.toggleMusic();
  }, []);

  // Keep browser tab title & description synced with content.js
  useEffect(() => {
    document.title = `${SITE_TITLE} — For ${RECIPIENT_NAME}`;
    const desc = document.querySelector('meta[name="description"]');
    if (desc && SITE_DESCRIPTION) desc.setAttribute('content', SITE_DESCRIPTION);
  }, []);

  // Subscribe to actual HTML5 audio playing state so the UI stays synced
  useEffect(() => {
    return holidayAudio.subscribe((playing) => {
      setMusicOn(playing);
    });
  }, []);

  // Initialize persistent Three.js engine once
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const fallbackTimer = window.setTimeout(() => {
      setSceneReady(true);
    }, 1800);

    const manager = new StarlightSceneManager(container, {
      onMailboxClick: () => {
        setMailboxOpened(true);
        setMailboxModalOpen(true);
        holidayAudio.playSparkleBurst();
      },
      onOrnamentClick: (id) => {
        const found = WISHING_TREE_CONTENT.wishes.find((w) => w.id === id);
        if (!found) return;
        setActiveWish(found);
        setDiscoveredWishes((prev) => ({ ...prev, [id]: true }));
        holidayAudio.playChime(82);
      },
      onSnowGlobeClick: () => {
        setSnowGlobeShaken(true);
        holidayAudio.playSparkleBurst();
      },
      onBackgroundTap: () => {
        advanceChapter();
      },
      onReady: () => {
        window.clearTimeout(fallbackTimer);
        window.setTimeout(() => setSceneReady(true), 420);
      },
      onWebGLUnavailable: () => {
        setWebglFallback(true);
        setSceneReady(true);
      },
    });
    managerRef.current = manager;

    return () => {
      window.clearTimeout(fallbackTimer);
      manager.dispose();
      managerRef.current = null;
      holidayAudio.stopMusic();
    };
  }, [advanceChapter]);

  // Sync React story state into Three.js manager without re-mounting WebGL
  useEffect(() => {
    managerRef.current?.updateState({
      chapter,
      activeWishId: activeWish?.id ?? null,
      clockProgress,
      struckMidnight,
      mailboxOpened,
    });
  }, [chapter, activeWish, clockProgress, struckMidnight, mailboxOpened]);

  // Smooth midnight clock progression when entering Chapter 6
  useEffect(() => {
    if (chapter !== 'midnight-clock' || struckMidnight) return;
    let cancelled = false;
    const start = performance.now();
    const duration = 6800;

    const step = (now: number) => {
      if (cancelled) return;
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 2.2);
      setClockProgress(eased);
      if (t >= 1) {
        setStruckMidnight(true);
        holidayAudio.playClockStrike();
      } else {
        requestAnimationFrame(step);
      }
    };
    const raf = requestAnimationFrame(step);
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
    };
  }, [chapter, struckMidnight]);

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMailboxModalOpen(false);
        setActiveWish(null);
        setMenuOpen(false);
      } else if (e.key === 'ArrowRight' || e.key === ' ') {
        if (chapter !== 'opening' && chapter !== 'final-letter') {
          e.preventDefault();
          advanceChapter();
        }
      } else if (e.key === 'ArrowLeft') {
        retreatChapter();
      } else if (e.key === 'm' || e.key === 'M') {
        handleToggleMusic();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [chapter, advanceChapter, retreatChapter, handleToggleMusic]);

  // Gentle swipe left/right support for mobile reading
  const onTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      touchStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }
  };

  const onTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current || e.changedTouches.length !== 1) return;
    const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
    const dy = e.changedTouches[0].clientY - touchStartRef.current.y;
    touchStartRef.current = null;
    if (Math.abs(dx) > 58 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) advanceChapter();
      else retreatChapter();
    }
  };

  // Subtle whisper prompt per chapter (sourced from content.js)
  const tapHint = (() => {
    switch (chapter) {
      case 'post-office':
        return mailboxOpened ? TAP_HINTS.postOfficeAfterOpen : TAP_HINTS.postOfficeBeforeOpen;
      case 'letters':
        return TAP_HINTS.letters;
      case 'wishing-tree':
        return TAP_HINTS.wishingTree;
      case 'snow-globe':
        return snowGlobeShaken
          ? TAP_HINTS.snowGlobeAfterShake
          : TAP_HINTS.snowGlobeBeforeShake;
      case 'midnight-clock':
        return struckMidnight
          ? TAP_HINTS.midnightAfterStrike
          : TAP_HINTS.midnightBeforeStrike;
      case 'fireworks':
        return TAP_HINTS.fireworks;
      default:
        return '';
    }
  })();

  const progressPercent = ((chapterIndex + 1) / STORY_CHAPTERS.length) * 100;

  return (
    <div
      className="relative h-[100dvh] w-full overflow-hidden bg-[#050a18] text-ivory-100 select-none"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      {/* Graceful fallback if WebGL is unavailable (tap anywhere on sky to advance) */}
      {webglFallback && (
        <div
          className="fixed inset-0 z-0"
          onClick={() => advanceChapter()}
        >
          <FallbackBackdrop />
        </div>
      )}

      {/* Dedicated isolated Three.js WebGL mount container */}
      <div
        ref={mountRef}
        className={`fixed inset-0 z-0 ${webglFallback ? 'hidden' : 'block'}`}
      />

      {/* Soft starlight flash pulse when gliding to the next chapter */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-15 transition-opacity duration-500 ${
          transitionPulse ? 'opacity-20' : 'opacity-0'
        }`}
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(247,224,158,0.65) 0%, transparent 72%)',
        }}
      />

      {/* Chapter 7 Fireworks Canvas layered cleanly above the 3D starfield */}
      {chapter === 'fireworks' && <FireworksCanvas />}

      {/* Loading screen with animated golden star */}
      <LoadingScreen visible={!sceneReady} />

      {/* Minimal Top Bar — clean mobile-first header with Star Ng Pasko toggle + Chapter Index */}
      <header
        className="fixed top-0 left-0 right-0 z-30 flex items-center justify-between gap-3 px-4 sm:px-8 pt-[max(1rem,env(safe-area-inset-top))] pb-4 pointer-events-none"
        style={{
          background:
            'linear-gradient(180deg, rgba(5,10,24,0.8) 0%, rgba(5,10,24,0.28) 70%, transparent 100%)',
        }}
      >
        <button
          type="button"
          onClick={() => goToChapter('opening')}
          className="pointer-events-auto font-display text-base sm:text-xl font-semibold tracking-wide text-ivory-50 hover:text-gold-200 transition-colors truncate max-w-[58vw]"
        >
          {SITE_TITLE}
        </button>

        <div className="flex items-center gap-2 pointer-events-auto shrink-0">
          <button
            type="button"
            onClick={handleToggleMusic}
            title={UI_CONTENT.musicTitle}
            aria-label={
              musicOn
                ? `Pause ${UI_CONTENT.musicTitle}`
                : `Play ${UI_CONTENT.musicTitle}`
            }
            className="inline-flex items-center gap-2 rounded-sm border border-gold-300/45 bg-[#09132b]/88 px-3 py-2 font-body text-xs text-ivory-100 transition-colors hover:border-gold-300 hover:text-gold-200 whitespace-nowrap shrink-0"
          >
            {musicOn ? (
              <Volume2 className="h-3.5 w-3.5 text-gold-300" />
            ) : (
              <VolumeX className="h-3.5 w-3.5 text-ivory-200/75" />
            )}
            <span className="hidden sm:inline">
              {musicOn ? UI_CONTENT.musicTitle : UI_CONTENT.musicButtonPlayLabel}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Open chapter index"
            className="inline-flex items-center justify-center rounded-sm border border-gold-300/40 bg-[#09132b]/88 p-2 text-ivory-100 transition-colors hover:border-gold-300 hover:text-gold-200"
          >
            {menuOpen ? <X className="h-4 w-4" /> : <List className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* Slide-over Chapter Index Drawer (discreet way to jump anywhere) */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-40 flex justify-end bg-black/55"
          onClick={() => setMenuOpen(false)}
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="w-72 max-w-[85vw] h-full bg-[#071026] border-l border-gold-400/25 p-6 pt-[max(1.5rem,env(safe-area-inset-top))] flex flex-col"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-display text-2xl font-semibold text-gold-200">
                {UI_CONTENT.chaptersMenuTitle}
              </h2>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close chapters menu"
                className="p-1.5 text-ivory-200 hover:text-gold-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex flex-col divide-y divide-gold-300/12 overflow-y-auto">
              {STORY_CHAPTERS.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => goToChapter(item.id)}
                  className={`py-3.5 text-left transition-colors ${
                    chapter === item.id ? 'text-gold-300' : 'text-ivory-200/80 hover:text-ivory-50'
                  }`}
                >
                  <span className="block font-body text-[11px] tracking-[0.18em] uppercase opacity-70 tabular-nums">
                    0{idx + 1}. {item.shortLabel}
                  </span>
                  <span className="mt-0.5 block font-display text-lg leading-snug">
                    {item.chapterTitle}
                  </span>
                </button>
              ))}
            </div>
          </aside>
        </div>
      )}

      {/* ==================== CHAPTER 1: OPENING ==================== */}
      {chapter === 'opening' && <OpeningChapter onOpenDelivery={handleOpenDelivery} />}

      {/* ==================== POST OFFICE ==================== */}
      {chapter === 'post-office' && (
        <section
          aria-label="The Christmas Post Office"
          className="fixed inset-x-0 top-0 z-20 flex flex-col items-center px-5 pt-16 sm:pt-20 pb-10 text-center pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(3,7,20,0.88) 0%, rgba(3,7,20,0.6) 62%, transparent 100%)',
          }}
        >
          {POST_OFFICE_CONTENT.eyebrow && (
            <p className="font-body text-[11px] sm:text-xs tracking-[0.22em] uppercase text-gold-200">
              {POST_OFFICE_CONTENT.eyebrow}
            </p>
          )}
          <h2
            className="mt-1 font-display text-3xl sm:text-5xl font-semibold text-ivory-50"
            style={{
              textWrap: 'balance',
              textShadow: '0 4px 22px rgba(0,0,0,0.95), 0 1px 4px rgba(0,0,0,0.95)',
            }}
          >
            {POST_OFFICE_CONTENT.title}
          </h2>
          <p
            className="mt-2 max-w-md font-body text-xs sm:text-sm text-ivory-50/95"
            style={{ textShadow: '0 2px 14px rgba(0,0,0,0.98)' }}
          >
            {POST_OFFICE_CONTENT.prompt}
          </p>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleMailboxTrigger();
            }}
            className="pointer-events-auto mt-4 inline-flex items-center justify-center rounded-sm border border-gold-300/75 bg-[#591121]/92 px-6 py-2.5 font-body text-xs tracking-[0.14em] uppercase text-gold-200 shadow-lg transition-transform hover:scale-[1.03] active:scale-[0.98] whitespace-nowrap shrink-0"
          >
            {mailboxOpened ? POST_OFFICE_CONTENT.reopenButtonLabel : POST_OFFICE_CONTENT.buttonLabel}
          </button>
        </section>
      )}

      {/* ==================== CHAPTER 3: THREE MAGICAL LETTERS ==================== */}
      {chapter === 'letters' && (
        <ThreeLettersChapter onAdvance={() => advanceChapter()} />
      )}

      {/* ==================== WISHING TREE ==================== */}
      {chapter === 'wishing-tree' && (
        <section
          aria-label="The Wishing Tree"
          className="fixed inset-x-0 top-0 z-20 flex flex-col items-center px-4 pt-16 sm:pt-20 pb-10 text-center pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(3,7,20,0.88) 0%, rgba(3,7,20,0.58) 64%, transparent 100%)',
          }}
        >
          {WISHING_TREE_CONTENT.eyebrow && (
            <p className="font-body text-[11px] sm:text-xs tracking-[0.22em] uppercase text-gold-200">
              {WISHING_TREE_CONTENT.eyebrow}
            </p>
          )}
          <h2
            className="mt-1 font-display text-3xl sm:text-5xl font-semibold text-ivory-50"
            style={{
              textWrap: 'balance',
              textShadow: '0 4px 22px rgba(0,0,0,0.95), 0 1px 4px rgba(0,0,0,0.95)',
            }}
          >
            {WISHING_TREE_CONTENT.title}
          </h2>
          <p
            className="mt-2 max-w-md font-body text-xs sm:text-sm text-ivory-50/95"
            style={{ textShadow: '0 2px 14px rgba(0,0,0,0.98)' }}
          >
            {WISHING_TREE_CONTENT.prompt}
          </p>

          {/* Direct ornament buttons for effortless mobile tapping */}
          <div className="pointer-events-auto mt-3.5 flex flex-wrap items-center justify-center gap-2 max-w-md sm:max-w-lg">
            {WISHING_TREE_CONTENT.wishes.map((w, i) => {
              const found = !!discoveredWishes[w.id];
              return (
                <button
                  key={w.id}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleOrnamentSelect(w.id);
                  }}
                  title={w.label}
                  className={`inline-flex items-center gap-1.5 rounded-sm border px-3 py-1.5 font-body text-xs transition-all whitespace-nowrap shrink-0 ${
                    activeWish?.id === w.id
                      ? 'border-gold-200 bg-[#0d1d3e]/95 text-gold-200 scale-105'
                      : found
                      ? 'border-gold-400/50 bg-[#09142c]/85 text-ivory-100 hover:border-gold-300'
                      : 'border-white/20 bg-[#09142c]/82 text-ivory-200/85 hover:border-gold-300/70'
                  }`}
                >
                  <span
                    className="inline-block h-2.5 w-2.5 rounded-full border border-white/40"
                    style={{ backgroundColor: w.hex }}
                    aria-hidden="true"
                  />
                  <span>
                    {WISHING_TREE_CONTENT.wishButtonPrefix} {i + 1}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* ==================== SNOW GLOBE ==================== */}
      {chapter === 'snow-globe' && (
        <section
          aria-label="The Christmas Magic Moment"
          className="fixed inset-0 z-20 flex flex-col items-center justify-between text-center pointer-events-none"
        >
          <div
            className="w-full px-5 pt-16 sm:pt-20 pb-8"
            style={{
              background:
                'linear-gradient(180deg, rgba(3,7,20,0.88) 0%, rgba(3,7,20,0.58) 65%, transparent 100%)',
            }}
          >
            {SNOW_GLOBE_CONTENT.eyebrow && (
              <p className="font-body text-[11px] sm:text-xs tracking-[0.22em] uppercase text-gold-200">
                {SNOW_GLOBE_CONTENT.eyebrow}
              </p>
            )}
            <h2
              className="mt-1 font-display text-3xl sm:text-5xl font-semibold text-ivory-50"
              style={{
                textWrap: 'balance',
                textShadow: '0 4px 22px rgba(0,0,0,0.95), 0 1px 4px rgba(0,0,0,0.95)',
              }}
            >
              {SNOW_GLOBE_CONTENT.title}
            </h2>
            <p
              className="mt-2 max-w-md mx-auto font-body text-xs sm:text-sm text-ivory-50/95"
              style={{ textShadow: '0 2px 14px rgba(0,0,0,0.98)' }}
            >
              {SNOW_GLOBE_CONTENT.prompt}
            </p>
          </div>

          <div
            className="w-full flex flex-col items-center px-5 pt-12 pb-12 sm:pb-14"
            style={{
              background:
                'linear-gradient(0deg, rgba(3,7,20,0.92) 0%, rgba(3,7,20,0.68) 62%, transparent 100%)',
            }}
          >
            <blockquote
              className="max-w-xl font-display text-lg sm:text-2xl italic leading-relaxed text-ivory-50"
              style={{ textShadow: '0 2px 16px rgba(0,0,0,0.98)' }}
            >
              &ldquo;{SNOW_GLOBE_CONTENT.quote}&rdquo;
            </blockquote>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleShakeGlobe();
              }}
              className="pointer-events-auto mt-3.5 inline-flex items-center justify-center rounded-sm border border-gold-300/75 bg-[#0c1a38]/92 px-6 py-2.5 font-body text-xs tracking-[0.14em] uppercase text-gold-200 shadow-lg transition-transform hover:scale-[1.03] active:scale-[0.98] whitespace-nowrap shrink-0"
            >
              {snowGlobeShaken ? SNOW_GLOBE_CONTENT.shakeAgainLabel : SNOW_GLOBE_CONTENT.buttonLabel}
            </button>
          </div>
        </section>
      )}

      {/* ==================== MIDNIGHT CLOCK ==================== */}
      {chapter === 'midnight-clock' && (
        <section
          aria-label="The Transition to 2027"
          className="fixed inset-0 z-20 flex flex-col items-center justify-between text-center pointer-events-none"
        >
          <div
            className="w-full px-5 pt-16 sm:pt-20 pb-8"
            style={{
              background:
                'linear-gradient(180deg, rgba(3,7,20,0.88) 0%, rgba(3,7,20,0.55) 65%, transparent 100%)',
            }}
          >
            {MIDNIGHT_CLOCK_CONTENT.eyebrow && (
              <p className="font-body text-[11px] sm:text-xs tracking-[0.22em] uppercase text-gold-200">
                {MIDNIGHT_CLOCK_CONTENT.eyebrow}
              </p>
            )}
            <h2
              className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-ivory-50"
              style={{
                textWrap: 'balance',
                textShadow: '0 4px 22px rgba(0,0,0,0.95), 0 1px 4px rgba(0,0,0,0.95)',
              }}
            >
              {MIDNIGHT_CLOCK_CONTENT.title}
            </h2>
          </div>

          <div
            className="w-full flex flex-col items-center px-5 pt-12 pb-12 sm:pb-14"
            style={{
              background:
                'linear-gradient(0deg, rgba(3,7,20,0.92) 0%, rgba(3,7,20,0.68) 65%, transparent 100%)',
            }}
          >
            {!struckMidnight ? (
              <>
                <p
                  className="max-w-2xl font-display text-2xl sm:text-3xl italic text-ivory-50"
                  style={{ textShadow: '0 3px 18px rgba(0,0,0,0.98)' }}
                >
                  {MIDNIGHT_CLOCK_CONTENT.beforeMidnight}
                </p>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleStrikeMidnight();
                  }}
                  className="pointer-events-auto mt-4 rounded-sm border border-gold-300/75 bg-[#0c1a38]/92 px-6 py-2.5 font-body text-xs tracking-[0.14em] uppercase text-gold-200 transition-transform hover:scale-[1.03] active:scale-[0.98] whitespace-nowrap shrink-0"
                >
                  {MIDNIGHT_CLOCK_CONTENT.strikeButton}
                </button>
              </>
            ) : (
              <div className="animate-fade-up flex flex-col items-center">
                <p
                  className="gold-text font-display text-4xl sm:text-6xl font-bold tracking-tight"
                  style={{ textShadow: '0 6px 32px rgba(224,187,110,0.35)' }}
                >
                  {MIDNIGHT_CLOCK_CONTENT.midnightReveal}
                </p>
                <p
                  className="mt-2 font-body text-sm sm:text-base text-ivory-100/90"
                  style={{ textShadow: '0 2px 12px rgba(0,0,0,0.85)' }}
                >
                  {MIDNIGHT_CLOCK_CONTENT.midnightSub}
                </p>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    goToChapter('fireworks');
                  }}
                  className="btn-gold-shimmer pointer-events-auto mt-5 rounded-sm border border-gold-200/80 px-7 py-3 font-body text-xs tracking-[0.14em] uppercase text-[#1c1205] shadow-[0_10px_28px_rgba(200,155,74,0.35)] whitespace-nowrap shrink-0"
                  style={{
                    background: 'linear-gradient(135deg, #f5dfa2 0%, #d4a64c 52%, #e8c776 100%)',
                  }}
                >
                  {MIDNIGHT_CLOCK_CONTENT.continueButton}
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ==================== FIREWORKS FINALE ==================== */}
      {chapter === 'fireworks' && (
        <section
          aria-label="The Fireworks Finale"
          className="fixed inset-0 z-20 flex flex-col items-center justify-center px-6 text-center pointer-events-none"
        >
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse at 50% 50%, rgba(3,7,20,0.78) 0%, rgba(3,7,20,0.44) 40%, transparent 72%)',
            }}
          />
          <div className="relative z-10 max-w-2xl flex flex-col items-center">
            {FIREWORKS_CONTENT.eyebrow && (
              <p className="font-body text-[11px] sm:text-xs tracking-[0.26em] uppercase text-gold-200">
                {FIREWORKS_CONTENT.eyebrow}
              </p>
            )}
            <h2 className="mt-2 gold-text font-display text-5xl sm:text-7xl font-bold tracking-tight">
              {FIREWORKS_CONTENT.heading}
            </h2>
            <p
              className="mt-4 max-w-lg font-body text-base sm:text-lg leading-relaxed text-ivory-50"
              style={{ textShadow: '0 2px 16px rgba(0,0,0,0.98), 0 1px 3px rgba(0,0,0,0.95)' }}
            >
              {FIREWORKS_CONTENT.message}
            </p>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goToChapter('final-letter');
              }}
              className="pointer-events-auto mt-7 rounded-sm border border-gold-300/80 bg-[#081229]/88 px-7 py-3 font-body text-xs tracking-[0.14em] uppercase text-gold-200 transition-transform hover:scale-[1.03] active:scale-[0.98] whitespace-nowrap shrink-0"
            >
              {FIREWORKS_CONTENT.continueButton}
            </button>
          </div>
        </section>
      )}

      {/* ==================== FINAL LETTER ==================== */}
      {chapter === 'final-letter' && (
        <section
          aria-label="The Final Letter"
          className="fixed inset-0 z-20 flex flex-col items-center justify-center px-4 sm:px-6 pt-16 pb-10 pointer-events-none"
        >
          <div
            className="pointer-events-none fixed left-1/2 top-1/2 z-10"
            style={{ animation: 'risingStar 12s cubic-bezier(0.22, 1, 0.36, 1) forwards' }}
            aria-hidden="true"
          >
            <svg
              className="h-10 w-10 text-gold-200"
              viewBox="0 0 64 64"
              fill="currentColor"
              style={{ filter: 'drop-shadow(0 0 18px rgba(247,218,142,0.95))' }}
            >
              <path d="M32 2L37.5 24.5L62 32L37.5 39.5L32 62L26.5 39.5L2 32L26.5 24.5L32 2Z" />
            </svg>
          </div>

          <article className="animate-fade-up pointer-events-auto relative z-20 w-full max-w-xl max-h-[76dvh] overflow-y-auto letter-scroll paper-ivory rounded-md border border-gold-500/80 p-6 sm:p-11 text-[#2a1d12] shadow-[0_28px_80px_rgba(0,0,0,0.72)]">
            <div
              className="pointer-events-none absolute inset-3 rounded-sm border border-gold-500/40"
              aria-hidden="true"
            />
            <div className="relative z-10">
              <div className="flex justify-center mb-3.5">
                <svg className="h-7 w-7 text-gold-600" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 1L14.5 9.5L23 12L14.5 14.5L12 23L9.5 14.5L1 12L9.5 9.5L12 1Z" />
                </svg>
              </div>

              <h2 className="text-center font-display text-3xl sm:text-5xl font-semibold text-[#2a1d12]">
                {FINAL_LETTER_CONTENT.heading}
              </h2>

              <div className="gold-divider my-4 sm:my-5 mx-auto w-32" />

              <p className="font-script text-3xl sm:text-4xl text-burgundy-800 mb-3.5">
                {FINAL_LETTER_CONTENT.salutation}
              </p>

              <div className="space-y-4 font-body text-[15px] sm:text-[17px] leading-[1.82] text-[#3a2a1c]">
                {FINAL_LETTER_CONTENT.paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>

              <div className="mt-7 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <p className="font-display text-xl italic text-[#4e3823]">
                    {FINAL_LETTER_CONTENT.closing}
                  </p>
                  <p className="mt-1 font-script text-3xl sm:text-4xl text-burgundy-800">
                    {FINAL_LETTER_CONTENT.signature}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => goToChapter('opening')}
                  className="inline-flex items-center justify-center gap-2 rounded-sm border border-gold-600/60 px-5 py-2.5 font-body text-xs tracking-[0.14em] uppercase text-[#3d2914] transition-colors hover:bg-gold-500/15 whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>{FINAL_LETTER_CONTENT.replayLabel}</span>
                </button>
              </div>
            </div>
          </article>

          <footer
            className="fixed bottom-[max(0.9rem,env(safe-area-inset-bottom))] left-1/2 z-20 -translate-x-1/2 font-body text-xs tracking-wide text-ivory-50 whitespace-nowrap"
            style={{ textShadow: '0 2px 12px rgba(0,0,0,0.98), 0 1px 3px rgba(0,0,0,0.98)' }}
          >
            {FOOTER_CREDIT}
          </footer>
        </section>
      )}

      {/* Interactive Modals */}
      <StorybookModal
        open={mailboxModalOpen}
        eyebrow={POST_OFFICE_CONTENT.eyebrow}
        title={POST_OFFICE_CONTENT.messageTitle}
        salutation={POST_OFFICE_CONTENT.messageSalutation}
        paragraphs={POST_OFFICE_CONTENT.paragraphs}
        onClose={() => setMailboxModalOpen(false)}
      />

      <StorybookModal
        open={!!activeWish}
        eyebrow={activeWish?.colorName ?? WISHING_TREE_CONTENT.eyebrow}
        title={activeWish?.label ?? WISHING_TREE_CONTENT.title}
        paragraphs={activeWish ? [activeWish.wish] : []}
        accentHex={activeWish?.hex}
        closeLabel={WISHING_TREE_CONTENT.keepWishButton}
        onClose={() => setActiveWish(null)}
      />

      {/* Quiet poetic tap-to-continue whisper prompt (crisp over midnight gradient) */}
      {tapHint && (
        <button
          type="button"
          onClick={() => {
            if (chapter !== 'fireworks') advanceChapter();
          }}
          className={`fixed bottom-[max(0.85rem,env(safe-area-inset-bottom))] left-1/2 z-20 -translate-x-1/2 font-body text-[11px] sm:text-xs italic tracking-wide text-ivory-50/95 transition-opacity hover:text-gold-200 whitespace-nowrap ${
            chapter === 'fireworks' ? 'pointer-events-none' : 'pointer-events-auto'
          }`}
          style={{ textShadow: '0 2px 12px rgba(0,0,0,0.98), 0 1px 3px rgba(0,0,0,0.98)' }}
        >
          {tapHint}
        </button>
      )}

      {/* Ultra-slim 2px antique-gold storybook progress hairline along bottom edge */}
      <div
        className="pointer-events-none fixed bottom-0 left-0 right-0 z-30 h-[2px] bg-white/10"
        aria-hidden="true"
      >
        <div
          className="h-full transition-all duration-700 ease-out"
          style={{
            width: `${progressPercent}%`,
            background: 'linear-gradient(90deg, #c89b4a 0%, #f5dfa2 100%)',
          }}
        />
      </div>
    </div>
  );
}
