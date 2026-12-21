import { SITE_TITLE, UI_CONTENT } from '../content/storyContent';

interface LoadingScreenProps {
  visible: boolean;
}

export function LoadingScreen({ visible }: LoadingScreenProps) {
  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#050a18] transition-opacity duration-1000 ${
        visible ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}
      aria-hidden={!visible}
    >
      <div className="relative flex items-center justify-center mb-8">
        <div
          className="absolute h-28 w-28 rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(224,187,110,0.28) 0%, transparent 70%)',
          }}
        />
        <svg
          className="h-16 w-16 animate-star-spin text-gold-300"
          viewBox="0 0 64 64"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M32 2L37.5 24.5L62 32L37.5 39.5L32 62L26.5 39.5L2 32L26.5 24.5L32 2Z" />
          <path
            d="M32 14L35 27L48 32L35 37L32 50L29 37L16 32L29 27L32 14Z"
            fill="#fbf8f1"
            opacity="0.7"
          />
        </svg>
      </div>
      <p className="font-display text-2xl tracking-wide text-ivory-100">
        {SITE_TITLE}
      </p>
      <p className="mt-2 font-body text-sm italic text-gold-300/80">
        {UI_CONTENT.loadingMessage}
      </p>
    </div>
  );
}
