import { useEffect, useRef } from 'react';
import { holidayAudio } from '../audio/holidayAudio';

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
  secondary: string;
  style: 'willow' | 'chrysanthemum' | 'ring' | 'distant';
  trail: Array<{ x: number; y: number }>;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  gravity: number;
  drag: number;
  size: number;
  color: string;
  twinkle: boolean;
  trail: Array<{ x: number; y: number }>;
}

interface SkyFlash {
  x: number;
  y: number;
  color: string;
  radius: number;
  alpha: number;
}

const PALETTES: Array<{ main: string; sub: string; style: Rocket['style'] }> = [
  { main: '#f5d47a', sub: '#fff3cc', style: 'willow' },
  { main: '#f2e4c9', sub: '#d9a74a', style: 'chrysanthemum' },
  { main: '#ffd985', sub: '#f7c59f', style: 'willow' },
  { main: '#d46a7e', sub: '#f7e1a8', style: 'distant' },
  { main: '#82a9f0', sub: '#f2e6c9', style: 'distant' },
  { main: '#e8c474', sub: '#ffffff', style: 'ring' },
  { main: '#9ad1b8', sub: '#f5e2a4', style: 'distant' },
];

export function FireworksCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const rockets: Rocket[] = [];
    const sparks: Spark[] = [];
    const flashes: SkyFlash[] = [];

    const spawnBurst = (
      x: number,
      y: number,
      color: string,
      secondary: string,
      style: Rocket['style']
    ) => {
      const count = style === 'distant' ? 46 : style === 'willow' ? 88 : 74;
      flashes.push({
        x,
        y,
        color,
        radius: style === 'distant' ? 110 : 190,
        alpha: style === 'distant' ? 0.14 : 0.24,
      });

      for (let i = 0; i < count; i++) {
        let angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.08;
        let speed = 1.4 + Math.random() * 4.4;
        if (style === 'ring') {
          angle = (i / count) * Math.PI * 2;
          speed = 3.2 + (Math.random() - 0.5) * 0.3;
        } else if (style === 'distant') {
          speed = 0.8 + Math.random() * 2.2;
        } else if (style === 'willow') {
          speed = 1.2 + Math.random() * 3.8;
        }

        const isSecondary = i % 4 === 0;
        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: style === 'willow' ? 0.0075 + Math.random() * 0.005 : 0.011 + Math.random() * 0.009,
          gravity: style === 'willow' ? 0.068 : style === 'distant' ? 0.035 : 0.048,
          drag: style === 'willow' ? 0.968 : 0.962,
          size: style === 'distant' ? 1.5 + Math.random() * 1.1 : 1.9 + Math.random() * 1.8,
          color: isSecondary ? secondary : color,
          twinkle: Math.random() < 0.55,
          trail: [],
        });
      }

      if (style !== 'distant') {
        holidayAudio.playChime(76 + Math.floor(Math.random() * 12));
      }
    };

    const launchRocket = (targetX?: number, targetY?: number, forceGold = false) => {
      const palette = forceGold
        ? PALETTES[Math.random() < 0.5 ? 0 : 1]
        : PALETTES[Math.floor(Math.random() * PALETTES.length)];
      const x = targetX ?? width * (0.14 + Math.random() * 0.72);
      const goalY = targetY ?? height * (0.12 + Math.random() * 0.32);
      const startY = height * 0.92;
      const dist = startY - goalY;
      const vy = -Math.sqrt(dist * 0.175) - Math.random() * 0.9;
      rockets.push({
        x,
        y: startY,
        vx: (targetX ? 0 : (Math.random() - 0.5) * 1.4),
        vy,
        targetY: goalY,
        color: palette.main,
        secondary: palette.sub,
        style: palette.style,
        trail: [],
      });
    };

    const onCanvasClick = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      spawnBurst(x, y, '#f5d47a', '#fff5d6', 'willow');
    };
    canvas.addEventListener('click', onCanvasClick);

    // Kick off immediate grand golden volley
    launchRocket(width * 0.32, height * 0.24, true);
    window.setTimeout(() => launchRocket(width * 0.68, height * 0.22, true), 380);
    window.setTimeout(() => spawnBurst(width * 0.5, height * 0.2, '#f7e4b2', '#d4a64c', 'chrysanthemum'), 700);

    let lastLaunch = performance.now();
    let lastTime = performance.now();

    const frame = (now: number) => {
      const dt = Math.min(2.0, (now - lastTime) / 16.666);
      lastTime = now;

      // Soft translucent fade creates gorgeous lingering trails
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
      ctx.fillRect(0, 0, width, height);

      ctx.globalCompositeOperation = 'lighter';

      // Auto launch cadence
      if (now - lastLaunch > 1050 + Math.random() * 900) {
        lastLaunch = now;
        launchRocket();
        if (Math.random() < 0.38) {
          window.setTimeout(() => launchRocket(), 280);
        }
      }

      // Soft sky illumination flashes & faint reflective horizon glow
      for (let i = flashes.length - 1; i >= 0; i--) {
        const f = flashes[i];
        const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.radius);
        grad.addColorStop(0, f.color);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.save();
        ctx.globalAlpha = f.alpha;
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
        ctx.fill();

        // Subtle reflection on distant winter horizon
        const refGrad = ctx.createRadialGradient(f.x, height * 0.96, 0, f.x, height * 0.96, f.radius * 0.9);
        refGrad.addColorStop(0, f.color);
        refGrad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = f.alpha * 0.35;
        ctx.fillStyle = refGrad;
        ctx.fillRect(f.x - f.radius, height * 0.85, f.radius * 2, height * 0.16);
        ctx.restore();

        f.alpha -= 0.012 * dt;
        if (f.alpha <= 0) flashes.splice(i, 1);
      }

      // Rising rockets
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 8) r.trail.shift();
        r.x += r.vx * dt;
        r.y += r.vy * dt;
        r.vy += 0.08 * dt;

        ctx.strokeStyle = '#ffebad';
        ctx.lineWidth = 2;
        ctx.beginPath();
        r.trail.forEach((pt, idx) => {
          if (idx === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        });
        ctx.lineTo(r.x, r.y);
        ctx.stroke();

        ctx.fillStyle = '#fff5d4';
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.5, 0, Math.PI * 2);
        ctx.fill();

        if (r.y <= r.targetY || r.vy >= -0.3) {
          spawnBurst(r.x, r.y, r.color, r.secondary, r.style);
          rockets.splice(i, 1);
        }
      }

      // Burst sparks with cascading trails
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.trail.push({ x: s.x, y: s.y });
        if (s.trail.length > 5) s.trail.shift();

        s.vx *= Math.pow(s.drag, dt);
        s.vy *= Math.pow(s.drag, dt);
        s.vy += s.gravity * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.alpha -= s.decay * dt;

        if (s.alpha <= 0.02) {
          sparks.splice(i, 1);
          continue;
        }

        const flicker = s.twinkle ? (0.65 + Math.random() * 0.45) : 1;
        ctx.save();
        ctx.globalAlpha = Math.max(0, s.alpha * flicker);
        if (s.trail.length > 1) {
          ctx.strokeStyle = s.color;
          ctx.lineWidth = s.size * 0.65;
          ctx.beginPath();
          s.trail.forEach((pt, idx) => {
            if (idx === 0) ctx.moveTo(pt.x, pt.y);
            else ctx.lineTo(pt.x, pt.y);
          });
          ctx.lineTo(s.x, s.y);
          ctx.stroke();
        }
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * 0.9, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      animId = requestAnimationFrame(frame);
    };

    animId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('click', onCanvasClick);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-label="Interactive New Year 2027 fireworks sky — click anywhere to launch a firework"
      className="fixed inset-0 z-10 cursor-crosshair"
    />
  );
}
