import { useEffect, useRef } from 'react';

/**
 * Interactive Hobby Physics Field (Opsi C) for Rickiest Toys & Hobby Shop.
 * Renders crisp, clearly visible hobby motifs (blind-box cubes, TCG card frames,
 * mecha reticles, armor hexagons, and board-game dice) over a cutting-mat grid.
 *
 * Interactive Behaviors:
 * - Cursor Magnetic Repulsion & Blueprint Connector Lines within 165px radius
 * - Click Ripple Wave expanding in Rickiest Crimson with outward velocity impulse
 * - Smooth damped spring return & automatic prefers-reduced-motion static fallback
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

    const pointer = {
      x: -9999,
      y: -9999,
      active: false,
      px: 0,
      py: 0,
      tx: 0,
      ty: 0,
    };

    const ripples = [];

    const handlePointerMove = (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
      pointer.tx = (e.clientX / Math.max(width, 1) - 0.5) * 18;
      pointer.ty = (e.clientY / Math.max(height, 1) - 0.5) * 14;
    };

    const handlePointerLeave = () => {
      pointer.active = false;
      pointer.tx = 0;
      pointer.ty = 0;
    };

    const handlePointerDown = (e) => {
      if (prefersReduced) return;
      ripples.push({
        x: e.clientX,
        y: e.clientY,
        radius: 6,
        alpha: 0.45,
      });
      if (ripples.length > 5) ripples.shift();

      // Impart outward velocity impulse to nearby motifs
      for (const item of items) {
        const dx = item.x - e.clientX;
        const dy = item.y - e.clientY;
        const dist = Math.hypot(dx, dy);
        if (dist > 1 && dist < 210) {
          const force = ((210 - dist) / 210) * 6.5;
          item.ox += (dx / dist) * force * 6;
          item.oy += (dy / dist) * force * 6;
          item.vrot += (item.vrot >= 0 ? 1 : -1) * 0.014;
        }
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerleave', handlePointerLeave);
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });

    const SHAPES = ['cube', 'card', 'die', 'crosshair', 'hex'];
    const count = width < 640 ? 18 : 28;

    const items = Array.from({ length: count }, (_, i) => {
      const isAccent = i % 3 === 0;
      return {
        x: ((i * 197.3) % 100) * 0.01 * width,
        y: ((i * 131.7) % 100) * 0.01 * height,
        ox: 0,
        oy: 0,
        scale: 1,
        size: 18 + (i % 5) * 5.2,
        vx: (i % 2 === 0 ? 1 : -1) * (0.14 + (i % 4) * 0.06),
        vy: -0.14 - (i % 3) * 0.065,
        rot: (i * 0.7) % (Math.PI * 2),
        vrot: (i % 2 === 0 ? 1 : -1) * (0.0022 + (i % 3) * 0.001),
        baseVrot: (i % 2 === 0 ? 1 : -1) * (0.0022 + (i % 3) * 0.001),
        depth: 0.4 + (i % 4) * 0.25,
        shape: SHAPES[i % SHAPES.length],
        isAccent,
      };
    });

    const drawShape = (item, drawX, drawY, proximity) => {
      ctx.save();
      ctx.translate(drawX, drawY);
      ctx.rotate(item.rot);
      ctx.scale(item.scale, item.scale);

      const useHighlight = item.isAccent || proximity > 0.12;
      const strokeAlpha = useHighlight
        ? Math.min(0.68, 0.34 + proximity * 0.34)
        : 0.25;
      const fillAlpha = useHighlight
        ? Math.min(0.7, 0.48 + proximity * 0.22)
        : 0.72;

      ctx.strokeStyle = useHighlight
        ? `rgba(220, 38, 38, ${strokeAlpha})`
        : `rgba(82, 82, 91, ${strokeAlpha})`;
      ctx.fillStyle = useHighlight
        ? `rgba(254, 226, 226, ${fillAlpha})`
        : `rgba(244, 244, 245, ${fillAlpha})`;
      ctx.lineWidth = 1.6;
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
        ctx.roundRect(-cw / 2, -ch / 2, cw, ch, 4);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.roundRect(-cw / 2 + 4, -ch / 2 + 4, cw - 8, ch * 0.5, 2);
        ctx.stroke();
      } else if (item.shape === 'die') {
        const d = s * 1.25;
        ctx.beginPath();
        ctx.roundRect(-d / 2, -d / 2, d, d, 5);
        ctx.fill();
        ctx.stroke();

        // Crisp board-game die pips
        const pipR = Math.max(1.8, s * 0.11);
        const off = d * 0.24;
        const pips = [
          [-off, -off],
          [off, -off],
          [0, 0],
          [-off, off],
          [off, off],
        ];
        ctx.fillStyle = useHighlight
          ? `rgba(220, 38, 38, ${Math.min(0.75, strokeAlpha + 0.15)})`
          : `rgba(82, 82, 91, ${Math.min(0.6, strokeAlpha + 0.15)})`;
        for (const [px, py] of pips) {
          ctx.beginPath();
          ctx.arc(px, py, pipR, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (item.shape === 'crosshair') {
        ctx.beginPath();
        ctx.arc(0, 0, s * 0.62, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-s * 0.96, 0);
        ctx.lineTo(-s * 0.34, 0);
        ctx.moveTo(s * 0.34, 0);
        ctx.lineTo(s * 0.96, 0);
        ctx.moveTo(0, -s * 0.96);
        ctx.lineTo(0, -s * 0.34);
        ctx.moveTo(0, s * 0.34);
        ctx.lineTo(0, s * 0.96);
        ctx.stroke();
      } else {
        ctx.beginPath();
        for (let k = 0; k < 6; k += 1) {
          const ang = (Math.PI / 3) * k;
          const vx = Math.cos(ang) * s * 0.84;
          const vy = Math.sin(ang) * s * 0.84;
          if (k === 0) ctx.moveTo(vx, vy);
          else ctx.lineTo(vx, vy);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      ctx.restore();
    };

    let rafId = 0;

    const renderFrame = () => {
      ctx.clearRect(0, 0, width, height);

      pointer.px += (pointer.tx - pointer.px) * 0.06;
      pointer.py += (pointer.ty - pointer.py) * 0.06;

      // Update & render click ripple waves
      for (let r = ripples.length - 1; r >= 0; r -= 1) {
        const rip = ripples[r];
        rip.radius += 5.2;
        rip.alpha *= 0.94;
        if (rip.alpha <= 0.02 || rip.radius > 190) {
          ripples.splice(r, 1);
          continue;
        }
        ctx.save();
        ctx.beginPath();
        ctx.arc(rip.x, rip.y, rip.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(220, 38, 38, ${rip.alpha})`;
        ctx.lineWidth = 1.6;
        ctx.setLineDash([6, 4]);
        ctx.stroke();
        ctx.restore();
      }

      const pad = 54;
      const influenceRadius = 165;

      for (const item of items) {
        let proximity = 0;

        if (!prefersReduced) {
          item.x += item.vx;
          item.y += item.vy;
          item.vrot += (item.baseVrot - item.vrot) * 0.04;
          item.rot += item.vrot;

          if (item.x < -pad) item.x = width + pad;
          if (item.x > width + pad) item.x = -pad;
          if (item.y < -pad) item.y = height + pad;
          if (item.y > height + pad) item.y = -pad;

          // Magnetic repulsion around pointer
          if (pointer.active) {
            const dx = item.x - pointer.x;
            const dy = item.y - pointer.y;
            const dist = Math.hypot(dx, dy);
            if (dist > 0.5 && dist < influenceRadius) {
              proximity = 1 - dist / influenceRadius;
              const push = proximity * 26;
              item.ox += ((dx / dist) * push - item.ox) * 0.14;
              item.oy += ((dy / dist) * push - item.oy) * 0.14;
            } else {
              item.ox *= 0.9;
              item.oy *= 0.9;
            }
          } else {
            item.ox *= 0.9;
            item.oy *= 0.9;
          }

          const targetScale = 1 + proximity * 0.14;
          item.scale += (targetScale - item.scale) * 0.16;
        }

        const drawX = item.x + item.ox + pointer.px * item.depth;
        const drawY = item.y + item.oy + pointer.py * item.depth;

        // Subtle CAD blueprint line connecting nearby shapes to cursor
        if (!prefersReduced && pointer.active && proximity > 0.08) {
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(drawX, drawY);
          ctx.lineTo(pointer.x, pointer.y);
          ctx.strokeStyle = `rgba(220, 38, 38, ${proximity * 0.2})`;
          ctx.lineWidth = 1;
          ctx.setLineDash([4, 4]);
          ctx.stroke();
          ctx.restore();
        }

        drawShape(item, drawX, drawY, proximity);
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
      window.removeEventListener('pointerleave', handlePointerLeave);
      window.removeEventListener('pointerdown', handlePointerDown);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div className="hobby-cutting-mat absolute inset-0" />
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
