import { useEffect, useRef } from 'react';

/**
 * Clean Warm Surface + Soft Floating Gacha Capsules & Blind-Box Silhouettes (Opsi 3).
 * Eliminates all grid lines, blueprint connectors, and wireframes in favor of a warm
 * retail off-white canvas with gentle matte capsules and blind-box silhouettes.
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
      pointer.tx = (e.clientX / Math.max(width, 1) - 0.5) * 14;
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
        radius: 10,
        alpha: 0.12,
      });
      if (ripples.length > 4) ripples.shift();
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerleave', handlePointerLeave);
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });

    const count = width < 640 ? 10 : 16;

    const items = Array.from({ length: count }, (_, i) => {
      const isCapsule = i % 3 !== 0; // ~65% capsule, ~35% blindbox
      const isCrimson = i % 2 === 0;
      const radius = 16 + (i % 4) * 4; // 16..28px for capsules
      const boxSize = 18 + (i % 3) * 4; // 18..26px for blind boxes

      return {
        x: ((i * 197.3 + 47) % 100) * 0.01 * width,
        y: ((i * 131.7 + 29) % 100) * 0.01 * height,
        ox: 0,
        oy: 0,
        size: isCapsule ? radius : boxSize,
        vy: -(0.1 + (i % 5) * 0.025), // calm upward drift -0.10 to -0.20
        swayAmp: 0.12 + (i % 3) * 0.04,
        swayFreq: 0.008 + (i % 4) * 0.002,
        phase: i * 1.15,
        rot: ((i * 0.45) % 0.7) - 0.35,
        vrot: (i % 2 === 0 ? 1 : -1) * 0.0012,
        depth: 0.45 + (i % 4) * 0.18,
        kind: isCapsule ? 'capsule' : 'blindbox',
        isCrimson,
      };
    });

    const drawCapsule = (item, drawX, drawY) => {
      const r = item.size;
      ctx.save();
      ctx.translate(drawX, drawY);
      ctx.rotate(item.rot);

      // Top hemisphere dome
      ctx.beginPath();
      ctx.arc(0, 0, r, Math.PI, 0, false);
      ctx.closePath();
      ctx.fillStyle = item.isCrimson ? 'rgba(220, 38, 38, 0.16)' : 'rgba(120, 113, 108, 0.14)';
      ctx.fill();

      // Bottom hemisphere matte white
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI, false);
      ctx.closePath();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.fill();

      // Outer capsule border
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.strokeStyle = item.isCrimson ? 'rgba(220, 38, 38, 0.22)' : 'rgba(113, 113, 122, 0.18)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Subtle equator seam
      ctx.beginPath();
      ctx.moveTo(-r + 1, 0);
      ctx.lineTo(r - 1, 0);
      ctx.strokeStyle = 'rgba(24, 24, 27, 0.08)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Small center clasp dot
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(2.4, r * 0.14), 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(24, 24, 27, 0.12)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Tiny soft white specular arc on upper-left dome
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.68, Math.PI * 1.15, Math.PI * 1.42, false);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.stroke();

      ctx.restore();
    };

    const drawBlindBox = (item, drawX, drawY) => {
      const s = item.size * 1.7; // full square side ~30-44px for clean silhouette
      const half = s / 2;
      const radius = 6;

      ctx.save();
      ctx.translate(drawX, drawY);
      ctx.rotate(item.rot);

      // Soft warm matte body
      ctx.beginPath();
      ctx.roundRect(-half, -half, s, s, radius);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.fill();
      ctx.strokeStyle = item.isCrimson ? 'rgba(220, 38, 38, 0.18)' : 'rgba(113, 113, 122, 0.15)';
      ctx.lineWidth = 1.1;
      ctx.stroke();

      // Thin ribbon stripe along top
      const bandH = Math.max(5, s * 0.2);
      ctx.beginPath();
      ctx.roundRect(-half + 2, -half + 2, s - 4, bandH, [4, 4, 1, 1]);
      ctx.fillStyle = item.isCrimson ? 'rgba(220, 38, 38, 0.16)' : 'rgba(120, 113, 108, 0.12)';
      ctx.fill();

      // Center mystery dot / badge accent
      ctx.beginPath();
      ctx.arc(0, half * 0.22, Math.max(2.6, s * 0.11), 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(220, 38, 38, 0.18)';
      ctx.fill();

      ctx.restore();
    };

    let rafId = 0;
    let tick = 0;

    const renderFrame = () => {
      ctx.clearRect(0, 0, width, height);
      tick += 1;

      pointer.px += (pointer.tx - pointer.px) * 0.06;
      pointer.py += (pointer.ty - pointer.py) * 0.06;

      // Gentle non-dashed translucent fill-fade click ripples
      for (let r = ripples.length - 1; r >= 0; r -= 1) {
        const rip = ripples[r];
        rip.radius += 3.8;
        rip.alpha *= 0.94;
        if (rip.alpha <= 0.005 || rip.radius > 160) {
          ripples.splice(r, 1);
          continue;
        }
        ctx.save();
        ctx.beginPath();
        ctx.arc(rip.x, rip.y, rip.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(220, 38, 38, ${rip.alpha})`;
        ctx.fill();
        ctx.restore();
      }

      const pad = 48;
      const influenceRadius = 130;

      for (const item of items) {
        if (!prefersReduced) {
          item.y += item.vy;
          item.x += Math.sin(tick * item.swayFreq + item.phase) * item.swayAmp;
          item.rot += item.vrot;

          if (item.x < -pad) item.x = width + pad;
          if (item.x > width + pad) item.x = -pad;
          if (item.y < -pad) item.y = height + pad;
          if (item.y > height + pad) item.y = -pad;

          // Soft repulsion nudge within 130px (no connecting lines)
          if (pointer.active) {
            const dx = item.x - pointer.x;
            const dy = item.y - pointer.y;
            const dist = Math.hypot(dx, dy);
            if (dist > 0.5 && dist < influenceRadius) {
              const proximity = 1 - dist / influenceRadius;
              const push = proximity * 16;
              item.ox += ((dx / dist) * push - item.ox) * 0.12;
              item.oy += ((dy / dist) * push - item.oy) * 0.12;
            } else {
              item.ox *= 0.92;
              item.oy *= 0.92;
            }
          } else {
            item.ox *= 0.92;
            item.oy *= 0.92;
          }
        }

        const drawX = item.x + item.ox + pointer.px * item.depth;
        const drawY = item.y + item.oy + pointer.py * item.depth;

        if (item.kind === 'capsule') {
          drawCapsule(item, drawX, drawY);
        } else {
          drawBlindBox(item, drawX, drawY);
        }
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
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
