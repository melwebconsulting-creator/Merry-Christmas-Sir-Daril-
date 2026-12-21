/**
 * Typed bridge that reads all editable text directly from /public/content.js
 * (loaded via <script src="./content.js"></script> in index.html as window.STORY_CONTENT).
 *
 * To customize ANY text on this website, edit /public/content.js (or content.js
 * in the built dist/ folder before uploading to GitHub Pages).
 */

export type ChapterId =
  | 'opening'
  | 'post-office'
  | 'letters'
  | 'wishing-tree'
  | 'snow-globe'
  | 'midnight-clock'
  | 'fireworks'
  | 'final-letter';

export interface ChapterMeta {
  id: ChapterId;
  shortLabel: string;
  chapterTitle: string;
}

export interface MagicalLetter {
  id: 'appreciation' | 'christmas-wish' | 'new-year' | string;
  label: string;
  title: string;
  theme: 'ivory' | 'burgundy' | 'midnight';
  salutation: string;
  paragraphs: string[];
  closing: string;
  waxInitial: string;
}

export interface TreeWish {
  id: string;
  label: string;
  colorName: string;
  hex: string;
  wish: string;
}

interface RawStoryContent {
  siteTitle: string;
  siteDescription: string;
  teacherName: string;
  signature: string;
  footerCredit?: string;
  loadingMessage: string;
  musicButtonPlayLabel: string;
  musicTitle: string;
  chaptersMenuTitle: string;
  defaultCloseLabel: string;
  music: {
    primaryTrack: string;
    fallbackTrack: string;
  };
  sceneProps: {
    postOfficeSign: string;
    snowGlobePlaque: string;
  };
  chapters: ChapterMeta[];
  tapHints: {
    postOfficeBeforeOpen: string;
    postOfficeAfterOpen: string;
    letters: string;
    wishingTree: string;
    snowGlobeBeforeShake: string;
    snowGlobeAfterShake: string;
    midnightBeforeStrike: string;
    midnightAfterStrike: string;
    fireworks: string;
  };
  opening: {
    envelopeCardLabel: string;
    smallText: string;
    heading: string;
    supportingText: string;
    recipient: string;
    buttonLabel: string;
    openingStateLabel: string;
  };
  postOffice: {
    eyebrow: string;
    title: string;
    prompt: string;
    buttonLabel: string;
    reopenButtonLabel: string;
    messageTitle: string;
    salutation: string;
    paragraphs: string[];
  };
  lettersSection: {
    eyebrow: string;
    title: string;
    prompt: string;
    openedLabel: string;
    sealedLabel: string;
    readAgainLabel: string;
    unfoldLabel: string;
    foldButtonLabel: string;
  };
  letters: MagicalLetter[];
  wishingTree: {
    eyebrow: string;
    title: string;
    prompt: string;
    wishButtonPrefix: string;
    keepWishButton: string;
    wishes: TreeWish[];
  };
  snowGlobe: {
    eyebrow: string;
    title: string;
    prompt: string;
    quote: string;
    buttonLabel: string;
    shakeAgainLabel: string;
  };
  midnightClock: {
    eyebrow: string;
    title: string;
    beforeMidnight: string;
    midnightReveal: string;
    midnightSub: string;
    strikeButton: string;
    continueButton: string;
  };
  fireworks: {
    eyebrow: string;
    heading: string;
    message: string;
    continueButton: string;
  };
  finalLetter: {
    heading: string;
    salutation: string;
    paragraphs: string[];
    closing: string;
    signature: string;
    replayLabel: string;
  };
}

declare global {
  interface Window {
    STORY_CONTENT?: Partial<RawStoryContent>;
  }
}

const raw: Partial<RawStoryContent> =
  typeof window !== 'undefined' && window.STORY_CONTENT ? window.STORY_CONTENT : {};

export const RECIPIENT_NAME = raw.teacherName || 'Teacher';
export const SIGNATURE_TEXT = raw.signature || 'Your Student ♡';
export const FOOTER_CREDIT = raw.footerCredit || 'Made by Emelyn Yase';
export const SITE_TITLE = raw.siteTitle || 'The Christmas Starlight Express';
export const SITE_DESCRIPTION = raw.siteDescription || '';

function formatTeacher(text: string | undefined, fallback = ''): string {
  return (text ?? fallback).replace(/\{TEACHER\}/g, RECIPIENT_NAME);
}

export const UI_CONTENT = {
  loadingMessage: raw.loadingMessage || 'Preparing a special delivery...',
  musicButtonPlayLabel: raw.musicButtonPlayLabel || 'Play Music',
  musicTitle: raw.musicTitle || 'Background Music',
  chaptersMenuTitle: raw.chaptersMenuTitle || 'Pages',
  defaultCloseLabel: raw.defaultCloseLabel || 'Close Message',
};

export const MUSIC_CONFIG = {
  primaryTrack: raw.music?.primaryTrack || './assets/audio/star-ng-pasko.mp3',
  fallbackTrack: raw.music?.fallbackTrack || './assets/audio/star-ng-pasko.m4a',
  videoFallbackTrack: './assets/aistudio/melsic8_-_7680522081469009159_359d358f.mp4',
};

export const SCENE_PROPS_CONTENT = {
  postOfficeSign: raw.sceneProps?.postOfficeSign || 'STARLIGHT POST',
  snowGlobePlaque: raw.sceneProps?.snowGlobePlaque || 'Christmas · 2027',
};

export const STORY_CHAPTERS: ChapterMeta[] = raw.chapters ?? [
  { id: 'opening', shortLabel: 'Opening', chapterTitle: 'A Letter from the Stars' },
  { id: 'post-office', shortLabel: 'Post Office', chapterTitle: 'The Christmas Post Office' },
  { id: 'letters', shortLabel: 'Letters', chapterTitle: 'The Three Magical Letters' },
  { id: 'wishing-tree', shortLabel: 'Wishing Tree', chapterTitle: 'The Wishing Tree' },
  { id: 'snow-globe', shortLabel: 'Snow Globe', chapterTitle: 'The Christmas Magic Moment' },
  { id: 'midnight-clock', shortLabel: 'Midnight', chapterTitle: 'The Transition to 2027' },
  { id: 'fireworks', shortLabel: 'Fireworks', chapterTitle: 'The Fireworks Finale' },
  { id: 'final-letter', shortLabel: 'Final Note', chapterTitle: 'The Final Letter' },
];

export const TAP_HINTS = {
  postOfficeBeforeOpen:
    raw.tapHints?.postOfficeBeforeOpen || 'Tap the mailbox · or tap sky to continue',
  postOfficeAfterOpen: raw.tapHints?.postOfficeAfterOpen || 'Tap anywhere to continue',
  letters: raw.tapHints?.letters || 'Open each letter · Tap outside to continue',
  wishingTree: raw.tapHints?.wishingTree || 'Tap an ornament · or tap sky to continue',
  snowGlobeBeforeShake:
    raw.tapHints?.snowGlobeBeforeShake || 'Tap the globe to shake · Tap sky to continue',
  snowGlobeAfterShake:
    raw.tapHints?.snowGlobeAfterShake || 'Tap globe to shake again · Tap sky to continue',
  midnightBeforeStrike: raw.tapHints?.midnightBeforeStrike || 'Tap anywhere to strike midnight',
  midnightAfterStrike:
    raw.tapHints?.midnightAfterStrike || 'Tap anywhere for the fireworks finale',
  fireworks: raw.tapHints?.fireworks || 'Tap sky for golden fireworks',
};

export const OPENING_CONTENT = {
  envelopeCardLabel: raw.opening?.envelopeCardLabel || 'For You',
  smallText: formatTeacher(raw.opening?.smallText),
  heading: formatTeacher(raw.opening?.heading),
  supportingText: formatTeacher(raw.opening?.supportingText),
  recipient: formatTeacher(raw.opening?.recipient),
  buttonLabel: raw.opening?.buttonLabel || 'Open Your Special Delivery',
  openingStateLabel: raw.opening?.openingStateLabel || 'Unsealing Your Story...',
};

export const POST_OFFICE_CONTENT = {
  eyebrow: raw.postOffice?.eyebrow ?? '',
  title: formatTeacher(raw.postOffice?.title),
  prompt: formatTeacher(raw.postOffice?.prompt),
  buttonLabel: raw.postOffice?.buttonLabel || 'Open the Mailbox',
  reopenButtonLabel: raw.postOffice?.reopenButtonLabel || 'Reopen Mailbox Message',
  messageTitle: formatTeacher(raw.postOffice?.messageTitle),
  messageSalutation: formatTeacher(raw.postOffice?.salutation),
  paragraphs: (raw.postOffice?.paragraphs ?? []).map((p) => formatTeacher(p)),
};

export const LETTERS_SECTION_CONTENT = {
  eyebrow: raw.lettersSection?.eyebrow ?? '',
  title: formatTeacher(raw.lettersSection?.title),
  prompt: formatTeacher(raw.lettersSection?.prompt),
  openedLabel: raw.lettersSection?.openedLabel || 'Opened',
  sealedLabel: raw.lettersSection?.sealedLabel || 'Sealed',
  readAgainLabel: raw.lettersSection?.readAgainLabel || 'Read again',
  unfoldLabel: raw.lettersSection?.unfoldLabel || 'Unfold letter',
  foldButtonLabel: raw.lettersSection?.foldButtonLabel || 'Fold Letter',
};

export const MAGICAL_LETTERS: MagicalLetter[] = (raw.letters ?? []).map((letter) => ({
  ...letter,
  title: formatTeacher(letter.title),
  salutation: formatTeacher(letter.salutation),
  paragraphs: (letter.paragraphs ?? []).map((p) => formatTeacher(p)),
  closing: formatTeacher(letter.closing),
}));

export const WISHING_TREE_CONTENT = {
  eyebrow: raw.wishingTree?.eyebrow ?? '',
  title: formatTeacher(raw.wishingTree?.title),
  prompt: formatTeacher(raw.wishingTree?.prompt),
  wishButtonPrefix: raw.wishingTree?.wishButtonPrefix || 'Wish',
  keepWishButton: raw.wishingTree?.keepWishButton || 'Keep This Wish',
  wishes: (raw.wishingTree?.wishes ?? []).map((w) => ({
    ...w,
    wish: formatTeacher(w.wish),
  })),
};

export const SNOW_GLOBE_CONTENT = {
  eyebrow: raw.snowGlobe?.eyebrow ?? '',
  title: formatTeacher(raw.snowGlobe?.title),
  prompt: formatTeacher(raw.snowGlobe?.prompt),
  quote: formatTeacher(raw.snowGlobe?.quote),
  buttonLabel: raw.snowGlobe?.buttonLabel || 'Shake the Snow Globe',
  shakeAgainLabel: raw.snowGlobe?.shakeAgainLabel || 'Shake Again',
};

export const MIDNIGHT_CLOCK_CONTENT = {
  eyebrow: raw.midnightClock?.eyebrow ?? '',
  title: formatTeacher(raw.midnightClock?.title),
  beforeMidnight: formatTeacher(raw.midnightClock?.beforeMidnight),
  midnightReveal: formatTeacher(raw.midnightClock?.midnightReveal),
  midnightSub: formatTeacher(raw.midnightClock?.midnightSub),
  strikeButton: raw.midnightClock?.strikeButton || 'Strike Midnight',
  continueButton: raw.midnightClock?.continueButton || 'Watch the Fireworks Finale',
};

export const FIREWORKS_CONTENT = {
  eyebrow: raw.fireworks?.eyebrow ?? '',
  heading: formatTeacher(raw.fireworks?.heading),
  message: formatTeacher(raw.fireworks?.message),
  continueButton: raw.fireworks?.continueButton || 'Read the Final Letter',
};

export const FINAL_LETTER_CONTENT = {
  heading: formatTeacher(raw.finalLetter?.heading),
  salutation: formatTeacher(raw.finalLetter?.salutation),
  paragraphs: (raw.finalLetter?.paragraphs ?? []).map((p) => formatTeacher(p)),
  closing: formatTeacher(raw.finalLetter?.closing),
  signature: formatTeacher(raw.finalLetter?.signature || SIGNATURE_TEXT),
  replayLabel: raw.finalLetter?.replayLabel || 'Replay the Journey',
};
