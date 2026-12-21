import { useMemo } from 'react';

export function FallbackBackdrop() {
  const stars = useMemo(() => {
    return Array.from({ length: 110 }).map((_, idx) => ({
      id: idx,
      left: `${(idx * 37) % 100}%`,
      top: `${(idx * 53) % 100}%`,
      size: idx % 5 === 0 ? 3 : idx % 3 === 0 ? 2 : 1.5,
      delay: `${(idx * 0.27) % 4}s`,
      duration: `${2.5 + (idx % 4)}s`,
    }));
  }, []);

  return (
    <div
      className="fixed inset-0 z-0 overflow-hidden"
      style={{
        background:
          'radial-gradient(ellipse at 50% 25%, #162952 0%, #09142c 52%, #050a18 100%)',
      }}
      aria-hidden="true"
    >
      {stars.map((s) => (
        <span
          key={s.id}
          className="absolute rounded-full bg-gold-200"
          style={{
            left: s.left,
            top: s.top,
            width: s.size,
            height: s.size,
            animation: `fallbackTwinkle ${s.duration} ease-in-out ${s.delay} infinite`,
            boxShadow: s.size >= 3 ? '0 0 8px rgba(242,217,154,0.85)' : 'none',
          }}
        />
      ))}
    </div>
  );
}
