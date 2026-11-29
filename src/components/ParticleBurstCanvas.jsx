import { useEffect, useRef } from 'react';

const STANDARD_PALETTE = ['#DC2626', '#09090B', '#B85028', '#71717A'];
const SECRET_PALETTE = ['#DC2626', '#CE9543', '#F59E0B', '#4F9DB1', '#09090B'];

/**
 * Event-triggered Canvas 2D geometric confetti & spark burst (design-dna visual_effects).
 * Zero idle CPU usage; automatically cleans up requestAnimationFrame after burst completes.
 */
export function ParticleBurstCanvas({ burstKey, variant = 'standard', count = 38 }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!burstKey) return undefined;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return undefined;
    }

    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const palette = variant === 'secret' ? SECRET_PALETTE : STANDARD_PALETTE;
    const originX = rect.width / 2;
    const originY = rect.height * 0.44;

    const particles = Array.from({ length: count }, (_, idx) => {
      const angle = (Math.PI * 2 * idx) / count + (Math.random() - 0.5) * 0.45;
      const speed = 3.2 + Math.random() * (variant === 'secret' ? 6.5 : 4.8);
      return {
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2.4,
        size: 4 + Math.random() * 5,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.24,
        color: palette[idx % palette.length],
        shape: idx % 3 === 0 ? 'diamond' : 'rect',
        alpha: 1,
        decay: 0.016 + Math.random() * 0.012,
      };
    });

    let rafId = null;

    const render = () => {
      ctx.clearRect(0, 0, rect.width, rect.height);
      let alive = 0;

      for (const p of particles) {
        if (p.alpha <= 0) continue;
        alive += 1;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.16; // gravity
        p.vx *= 0.985; // air drag
        p.rotation += p.vRot;
        p.alpha = Math.max(0, p.alpha - p.decay);

        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;

        if (p.shape === 'diamond') {
          ctx.beginPath();
          ctx.moveTo(0, -p.size);
          ctx.lineTo(p.size * 0.7, 0);
          ctx.lineTo(0, p.size);
          ctx.lineTo(-p.size * 0.7, 0);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.fillRect(-p.size / 2, -p.size * 0.35, p.size, p.size * 0.7);
        }
        ctx.restore();
      }

      if (alive > 0) {
        rafId = window.requestAnimationFrame(render);
      } else {
        ctx.clearRect(0, 0, rect.width, rect.height);
      }
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [burstKey, variant, count]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20 h-full w-full"
    />
  );
}
