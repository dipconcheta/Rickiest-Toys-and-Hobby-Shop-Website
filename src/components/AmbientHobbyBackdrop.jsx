import { useEffect, useRef } from 'react';

/**
 * Restrained, theme-aligned animated background for Rickiest Toys & Hobby Shop.
 * Combines a subtle hobby cutting-mat blueprint grid with slow-drifting hairline
 * silhouettes (blind-box cubes, TCG card frames, mecha crosshairs, hex plates, sparkles).
 * Zero decorative neon gradients; preserves crisp WCAG AA/AAA text contrast.
 */
export function AmbientHobbyBackdrop() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const handlePointerMove = (e) => {
      pointer.tx = (e.clientX / Math.max(width, 1) - 0.5) * 18;
      pointer.ty = (e.clientY / Math.max(height, 1) - 0.5) * 14;
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    const SHAPES = ['cube', 'card', 'crosshair', 'hex', 'spark'];
    const count = width < 640 ? 16 : 26;

    const items = Array.from({ length: count }, (_, i) => {
      const isAccent = i % 3 === 0;
      return {
        x: ((i * 197.3) % 100) * 0.01 * width,
        y: ((i * 131.7) % 100) * 0.01 * height,
        size: 11 + (i % 5) * 4.5,
        vx: (i % 2 === 0 ? 1 : -1) * (0.08 + (i % 4) * 0.045),
        vy: -0.1 - (i % 3) * 0.055,
        rot: (i * 0.7) % (Math.PI * 2),
        vrot: (i % 2 === 0 ? 1 : -1) * (0.0018 + (i % 3) * 0.0008),
        depth: 0.4 + (i % 4) * 0.25,
        shape: SHAPES[i % SHAPES.length],
        color: isAccent ? 'rgba(220, 38, 38, 0.17)' : 'rgba(113, 113, 122, 0.16)',
        fill: isAccent ? 'rgba(220, 38, 38, 0.035)' : 'rgba(161, 161, 170, 0.04)',
      };
    });

    const drawShape = (item, px, py) => {
      ctx.save();
      ctx.translate(item.x + px * item.depth, item.y + py * item.depth);
      ctx.rotate(item.rot);
      ctx.strokeStyle = item.color;
      ctx.fillStyle = item.fill;
      ctx.lineWidth = 1.25;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';

      const s = item.size;

      if (item.shape === 'cube') {
        const h = s * 0.56;
        ctx.beginPath();
        ctx.moveTo(0, -s);
        ctx.lineTo(s * 0.86, -h * 0.5);
        ctx.lineTo(s * 0.86, h * 0.85);
        ctx.lineTo(0, s * 0.9);
        ctx.lineTo(-s * 0.86, h * 0.85);
        ctx.lineTo(-s * 0.86, -h * 0.5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, s * 0.9);
        ctx.moveTo(0, 0);
        ctx.lineTo(s * 0.86, -h * 0.5);
        ctx.moveTo(0, 0);
        ctx.lineTo(-s * 0.86, -h * 0.5);
        ctx.stroke();
      } else if (item.shape === 'card') {
        const cw = s * 1.15;
        const ch = s * 1.6;
        ctx.beginPath();
        ctx.roundRect(-cw / 2, -ch / 2, cw, ch, 3);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.roundRect(-cw / 2 + 3, -ch / 2 + 3, cw - 6, ch * 0.52, 1.5);
        ctx.stroke();
      } else if (item.shape === 'crosshair') {
        ctx.beginPath();
        ctx.arc(0, 0, s * 0.58, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-s * 0.95, 0);
        ctx.lineTo(-s * 0.32, 0);
        ctx.moveTo(s * 0.32, 0);
        ctx.lineTo(s * 0.95, 0);
        ctx.moveTo(0, -s * 0.95);
        ctx.lineTo(0, -s * 0.32);
        ctx.moveTo(0, s * 0.32);
        ctx.lineTo(0, s * 0.95);
        ctx.stroke();
      } else if (item.shape === 'hex') {
        ctx.beginPath();
        for (let k = 0; k < 6; k += 1) {
          const ang = (Math.PI / 3) * k;
          const vx = Math.cos(ang) * s * 0.82;
          const vy = Math.sin(ang) * s * 0.82;
          if (k === 0) ctx.moveTo(vx, vy);
          else ctx.lineTo(vx, vy);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.moveTo(0, -s * 0.85);
        ctx.quadraticCurveTo(0, 0, s * 0.85, 0);
        ctx.quadraticCurveTo(0, 0, 0, s * 0.85);
        ctx.quadraticCurveTo(0, 0, -s * 0.85, 0);
        ctx.quadraticCurveTo(0, 0, 0, -s * 0.85);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      ctx.restore();
    };

    let rafId = 0;

    const renderFrame = () => {
      ctx.clearRect(0, 0, width, height);

      pointer.x += (pointer.tx - pointer.x) * 0.05;
      pointer.y += (pointer.ty - pointer.y) * 0.05;

      const pad = 42;
      for (const item of items) {
        if (!prefersReduced) {
          item.x += item.vx;
          item.y += item.vy;
          item.rot += item.vrot;

          if (item.x < -pad) item.x = width + pad;
          if (item.x > width + pad) item.x = -pad;
          if (item.y < -pad) item.y = height + pad;
          if (item.y > height + pad) item.y = -pad;
        }
        drawShape(item, pointer.x, pointer.y);
      }

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div className="hobby-cutting-mat absolute inset-0 opacity-80" />
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
