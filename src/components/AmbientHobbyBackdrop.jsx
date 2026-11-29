import { useEffect, useRef } from 'react';

/**
 * Full-Screen Warm Toy-Shop Backdrop (Opsi 3 Extended).
 * Uses a stratified grid distribution across 100% of the viewport (left, center, right, top, bottom)
 * with 5 clean solid-matte hobby motifs matching Rickiest Toys' categories:
 * - Gacha capsules, Blind boxes, Collectible TCG cards, Board-game dice, and Mecha crests.
 * Zero grid lines, zero blueprint connectors, zero heavy wireframes.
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

    const MOTIFS = ['capsule', 'blindbox', 'tcgcard', 'die', 'mecha'];

    const createItems = (w, h) => {
      const isMobile = w < 640;
      const cols = isMobile ? 4 : 6;
      const rows = isMobile ? 4 : 5;
      const total = cols * rows; // 30 desktop, 16 mobile

      return Array.from({ length: total }, (_, i) => {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const hashA = Math.abs(Math.sin((i + 1) * 12.9898) * 43758.5453) % 1;
        const hashB = Math.abs(Math.sin((i + 1) * 78.233) * 19341.123) % 1;

        const x = ((col + 0.18 + hashA * 0.64) / cols) * w;
        const y = ((row + 0.18 + hashB * 0.64) / rows) * h;

        const isCrimson = i % 2 === 0;
        const size = 15 + (i % 4) * 3.5;

        return {
          x,
          y,
          ox: 0,
          oy: 0,
          size,
          vy: -(0.1 + (i % 5) * 0.025),
          swayAmp: 0.11 + (i % 3) * 0.04,
          swayFreq: 0.008 + (i % 4) * 0.002,
          phase: i * 1.07,
          rot: ((i * 0.37) % 0.6) - 0.3,
          vrot: (i % 2 === 0 ? 1 : -1) * 0.0011,
          depth: 0.4 + (i % 4) * 0.18,
          kind: MOTIFS[i % MOTIFS.length],
          isCrimson,
        };
      });
    };

    const syncCanvasSize = () => {
      const prevW = width || 1;
      const prevH = height || 1;
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (items) {
        const sx = width / prevW;
        const sy = height / prevH;
        for (const item of items) {
          item.x *= sx;
          item.y *= sy;
        }
      }
    };

    let items = null;
    syncCanvasSize();
    items = createItems(width, height);
    window.addEventListener('resize', syncCanvasSize);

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

    const drawMotif = (item, drawX, drawY) => {
      const s = item.size;
      const crimsonTint = 'rgba(220, 38, 38, 0.18)';
      const stoneTint = 'rgba(120, 113, 108, 0.14)';
      const crimsonStroke = 'rgba(220, 38, 38, 0.25)';
      const neutralStroke = 'rgba(113, 113, 122, 0.21)';
      const matteWhite = 'rgba(255, 255, 255, 0.85)';

      ctx.save();
      ctx.translate(drawX, drawY);
      ctx.rotate(item.rot);

      if (item.kind === 'capsule') {
        const r = s * 0.92;
        ctx.beginPath();
        ctx.arc(0, 0, r, Math.PI, 0, false);
        ctx.closePath();
        ctx.fillStyle = item.isCrimson ? crimsonTint : stoneTint;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI, false);
        ctx.closePath();
        ctx.fillStyle = matteWhite;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.strokeStyle = item.isCrimson ? crimsonStroke : neutralStroke;
        ctx.lineWidth = 1.2;
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(-r + 1, 0);
        ctx.lineTo(r - 1, 0);
        ctx.strokeStyle = 'rgba(24, 24, 27, 0.08)';
        ctx.lineWidth = 1.1;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(0, 0, Math.max(2.2, r * 0.14), 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(24, 24, 27, 0.12)';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(0, 0, r * 0.66, Math.PI * 1.14, Math.PI * 1.42, false);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.68)';
        ctx.lineWidth = 1.8;
        ctx.lineCap = 'round';
        ctx.stroke();
      } else if (item.kind === 'blindbox') {
        const boxW = s * 1.55;
        const half = boxW / 2;

        ctx.beginPath();
        ctx.roundRect(-half, -half, boxW, boxW, 6);
        ctx.fillStyle = matteWhite;
        ctx.fill();
        ctx.strokeStyle = item.isCrimson ? crimsonStroke : neutralStroke;
        ctx.lineWidth = 1.1;
        ctx.stroke();

        const bandH = Math.max(5, boxW * 0.22);
        ctx.beginPath();
        ctx.roundRect(-half + 2, -half + 2, boxW - 4, bandH, [4, 4, 1, 1]);
        ctx.fillStyle = item.isCrimson ? crimsonTint : stoneTint;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(0, half * 0.22, Math.max(2.4, boxW * 0.1), 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(220, 38, 38, 0.2)';
        ctx.fill();
      } else if (item.kind === 'tcgcard') {
        const cw = s * 1.1;
        const ch = s * 1.55;

        ctx.beginPath();
        ctx.roundRect(-cw / 2, -ch / 2, cw, ch, 4);
        ctx.fillStyle = matteWhite;
        ctx.fill();
        ctx.strokeStyle = item.isCrimson ? crimsonStroke : neutralStroke;
        ctx.lineWidth = 1.1;
        ctx.stroke();

        ctx.beginPath();
        ctx.roundRect(-cw / 2 + 3.5, -ch / 2 + 4, cw - 7, ch * 0.52, 2.5);
        ctx.fillStyle = item.isCrimson ? crimsonTint : stoneTint;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(cw / 2 - 5.5, -ch / 2 + 6, 1.8, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(220, 38, 38, 0.26)';
        ctx.fill();
      } else if (item.kind === 'die') {
        const d = s * 1.35;
        const off = d * 0.25;
        const pipR = Math.max(1.5, d * 0.08);

        ctx.beginPath();
        ctx.roundRect(-d / 2, -d / 2, d, d, 5);
        ctx.fillStyle = matteWhite;
        ctx.fill();
        ctx.strokeStyle = item.isCrimson ? crimsonStroke : neutralStroke;
        ctx.lineWidth = 1.1;
        ctx.stroke();

        const pips = [
          [-off, -off],
          [off, -off],
          [0, 0],
          [-off, off],
          [off, off],
        ];
        ctx.fillStyle = item.isCrimson ? 'rgba(220, 38, 38, 0.28)' : 'rgba(82, 82, 91, 0.26)';
        for (const [px, py] of pips) {
          ctx.beginPath();
          ctx.arc(px, py, pipR, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        // Solid-matte Mecha / Model Kit Shield Crest
        const r = s * 0.92;
        ctx.beginPath();
        ctx.moveTo(0, -r);
        ctx.lineTo(r * 0.78, -r * 0.2);
        ctx.lineTo(r * 0.55, r * 0.78);
        ctx.lineTo(0, r * 1.02);
        ctx.lineTo(-r * 0.55, r * 0.78);
        ctx.lineTo(-r * 0.78, -r * 0.2);
        ctx.closePath();
        ctx.fillStyle = matteWhite;
        ctx.fill();
        ctx.strokeStyle = item.isCrimson ? crimsonStroke : neutralStroke;
        ctx.lineWidth = 1.1;
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(0, -r * 0.52);
        ctx.lineTo(r * 0.36, 0);
        ctx.lineTo(0, r * 0.52);
        ctx.lineTo(-r * 0.36, 0);
        ctx.closePath();
        ctx.fillStyle = crimsonTint;
        ctx.fill();
      }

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

      const pad = 44;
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
        drawMotif(item, drawX, drawY);
      }

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', syncCanvasSize);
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
