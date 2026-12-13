'use client';

import { useEffect, useRef } from 'react';

// A custom pointer drawn on one canvas:
//  - a precise dot at the pointer,
//  - a ring that trails it and wraps itself around links and buttons under the pointer,
//  - a glowing ribbon left behind by fast movement,
//  - a burst of sparks on click.
// It only runs for a real mouse, and not when the visitor asked for reduced motion.

type Point = { x: number; y: number };
type Spark = Point & { vx: number; vy: number; life: number };
type Box = { x: number; y: number; w: number; h: number; r: number };

const TRAIL = 22;
const INTERACTIVE = 'a, button, [role="button"], summary, label, select, [data-cursor="target"]';
const TEXT_ENTRY = 'input, textarea, [contenteditable="true"], [contenteditable=""]';

export default function Cursor() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const fine = matchMedia('(hover: hover) and (pointer: fine)');
    const calm = matchMedia('(prefers-reduced-motion: reduce)');
    if (!fine.matches || calm.matches) return;
    const el = canvas.current;
    const ctx = el?.getContext('2d');
    if (!el || !ctx) return;

    const root = document.documentElement;
    let width = 0, height = 0, dpr = 1;
    const resize = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      width = innerWidth;
      height = innerHeight;
      el.width = width * dpr;
      el.height = height * dpr;
    };
    resize();

    const colors = { accent: '#59dfea', light: '#9deef4', lilac: '#c0adff', dark: true };
    const readColors = () => {
      const style = getComputedStyle(root);
      colors.accent = style.getPropertyValue('--accent').trim() || colors.accent;
      colors.light = style.getPropertyValue('--accent-light').trim() || colors.light;
      colors.lilac = style.getPropertyValue('--lilac').trim() || colors.lilac;
      colors.dark = root.classList.contains('dark');
    };
    readColors();
    const themeWatch = new MutationObserver(readColors);
    themeWatch.observe(root, { attributes: true, attributeFilter: ['class'] });

    const pointer: Point = { x: -100, y: -100 };
    const trail: Point[] = Array.from({ length: TRAIL }, () => ({ ...pointer }));
    const ring: Box = { x: -100, y: -100, w: 34, h: 34, r: 17 };
    const sparks: Spark[] = [];
    let target: Element | null = null;
    let visible = 0;          // fades the whole cursor in and out
    let shown = false;
    let pressed = 0;          // 0..1, eases the ring shut while the button is down
    let down = false;
    let pulse = 0;            // expanding ring after a click
    let pulseAt: Point = { x: 0, y: 0 };
    let frame = 0;

    const ease = (from: number, to: number, k: number) => from + (to - from) * k;

    const roundRect = (b: Box) => {
      const r = Math.min(b.r, b.w / 2, b.h / 2);
      ctx.beginPath();
      ctx.roundRect(b.x - b.w / 2, b.y - b.h / 2, b.w, b.h, r);
    };

    const draw = () => {
      // Ring: follow the pointer, or frame the element under it.
      let goal: Box = { x: pointer.x, y: pointer.y, w: 34, h: 34, r: 17 };
      if (target && target.isConnected) {
        const rect = target.getBoundingClientRect();
        if (rect.width < 420 && rect.height < 160) {
          const pad = 6;
          const radius = parseFloat(getComputedStyle(target).borderRadius) || 6;
          // Pull the frame a little toward the pointer, so it feels magnetic rather than stuck.
          const cx = rect.left + rect.width / 2, cy = rect.top + rect.height / 2;
          goal = {
            x: cx + (pointer.x - cx) * 0.12,
            y: cy + (pointer.y - cy) * 0.12,
            w: rect.width + pad * 2,
            h: rect.height + pad * 2,
            r: Math.min(radius + pad, 999),
          };
        }
      }
      const shrink = 1 - pressed * 0.18;
      ring.x = ease(ring.x, goal.x, 0.22);
      ring.y = ease(ring.y, goal.y, 0.22);
      ring.w = ease(ring.w, goal.w * shrink, 0.2);
      ring.h = ease(ring.h, goal.h * shrink, 0.2);
      ring.r = ease(ring.r, goal.r, 0.2);
      pressed = ease(pressed, down ? 1 : 0, 0.25);
      visible = ease(visible, shown ? 1 : 0, 0.12);

      // Ribbon: each point chases the one before it.
      trail[0].x = pointer.x;
      trail[0].y = pointer.y;
      for (let i = 1; i < TRAIL; i++) {
        trail[i].x = ease(trail[i].x, trail[i - 1].x, 0.42);
        trail[i].y = ease(trail[i].y, trail[i - 1].y, 0.42);
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.globalAlpha = visible;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Ribbon in two passes: a wide soft haze and a thin bright filament.
      const glow = colors.dark ? 'lighter' : 'source-over';
      ctx.globalCompositeOperation = glow;
      const head = trail[0], tail = trail[TRAIL - 1];
      const gradient = ctx.createLinearGradient(head.x, head.y, tail.x, tail.y);
      gradient.addColorStop(0, colors.light);
      gradient.addColorStop(0.55, colors.accent);
      gradient.addColorStop(1, colors.lilac);
      for (const [scale, alpha] of [[9, colors.dark ? 0.08 : 0.07], [2.4, colors.dark ? 0.75 : 0.6]] as const) {
        ctx.strokeStyle = gradient;
        for (let i = 1; i < TRAIL; i++) {
          const t = 1 - i / TRAIL;
          const a = trail[i - 1], b = trail[i];
          if (Math.abs(a.x - b.x) + Math.abs(a.y - b.y) < 0.2) continue;
          ctx.globalAlpha = visible * alpha * t;
          ctx.lineWidth = scale * (0.35 + t);
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }

      // Sparks.
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx; s.y += s.vy;
        s.vx *= 0.9; s.vy *= 0.9;
        s.life -= 0.035;
        if (s.life <= 0) { sparks.splice(i, 1); continue; }
        ctx.globalAlpha = visible * s.life;
        ctx.strokeStyle = i % 3 === 0 ? colors.lilac : colors.light;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x - s.vx * 2.2, s.y - s.vy * 2.2);
        ctx.stroke();
      }

      // Click pulse.
      if (pulse > 0) {
        pulse -= 0.04;
        const radius = 18 + (1 - pulse) * 36;
        ctx.globalAlpha = visible * pulse * 0.8;
        ctx.strokeStyle = colors.accent;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(pulseAt.x, pulseAt.y, radius, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Ring.
      ctx.globalCompositeOperation = 'source-over';
      const framing = target !== null;
      roundRect(ring);
      ctx.globalAlpha = visible * (framing ? 0.12 : 0.05);
      ctx.fillStyle = colors.accent;
      ctx.fill();
      ctx.globalAlpha = visible * (framing ? 0.95 : 0.7);
      ctx.strokeStyle = colors.accent;
      ctx.lineWidth = framing ? 1.5 : 1.2;
      ctx.stroke();

      // Corner ticks on the frame, a nod to the drafting-plate illustrations.
      if (framing) {
        const l = ring.x - ring.w / 2 - 4, r = ring.x + ring.w / 2 + 4;
        const t = ring.y - ring.h / 2 - 4, b = ring.y + ring.h / 2 + 4;
        const k = 6;
        ctx.globalAlpha = visible * 0.9;
        ctx.strokeStyle = colors.light;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(l, t + k); ctx.lineTo(l, t); ctx.lineTo(l + k, t);
        ctx.moveTo(r - k, t); ctx.lineTo(r, t); ctx.lineTo(r, t + k);
        ctx.moveTo(r, b - k); ctx.lineTo(r, b); ctx.lineTo(r - k, b);
        ctx.moveTo(l + k, b); ctx.lineTo(l, b); ctx.lineTo(l, b - k);
        ctx.stroke();
      }

      // Dot, exactly at the pointer.
      ctx.globalAlpha = visible;
      ctx.fillStyle = colors.dark ? colors.light : colors.accent;
      ctx.beginPath();
      ctx.arc(pointer.x, pointer.y, framing ? 2.5 : 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      const moving = Math.abs(trail[TRAIL - 1].x - pointer.x) + Math.abs(trail[TRAIL - 1].y - pointer.y)
        + Math.abs(ring.x - goal.x) + Math.abs(ring.w - goal.w * shrink) > 0.4;
      const fading = Math.abs(visible - (shown ? 1 : 0)) > 0.01;
      frame = moving || fading || sparks.length || pulse > 0 || Math.abs(pressed - (down ? 1 : 0)) > 0.01
        ? requestAnimationFrame(draw) : 0;
    };
    const wake = () => { if (!frame) frame = requestAnimationFrame(draw); };

    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      if (!shown) {
        shown = true;
        root.dataset.cursor = 'custom';
        for (const p of trail) { p.x = pointer.x; p.y = pointer.y; }
        ring.x = pointer.x; ring.y = pointer.y;
      }
      const hit = event.target instanceof Element ? event.target : null;
      const entry = hit?.closest(TEXT_ENTRY);
      root.dataset.cursor = entry ? 'native' : 'custom';
      target = entry ? null : hit?.closest(INTERACTIVE) ?? null;
      wake();
    };
    const press = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      down = true;
      pulse = 1;
      pulseAt = { ...pointer };
      for (let i = 0; i < 12; i++) {
        const angle = (i / 12) * Math.PI * 2 + Math.random() * 0.4;
        const speed = 3 + Math.random() * 3.5;
        sparks.push({ x: pointer.x, y: pointer.y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 1 });
      }
      wake();
    };
    const release = () => { down = false; wake(); };
    const hide = () => { shown = false; delete root.dataset.cursor; wake(); };
    const leave = (event: MouseEvent) => { if (!event.relatedTarget) hide(); };
    const scroll = () => { if (target) wake(); };

    addEventListener('pointermove', move, { passive: true });
    addEventListener('pointerdown', press, { passive: true });
    addEventListener('pointerup', release, { passive: true });
    addEventListener('resize', resize);
    addEventListener('scroll', scroll, { passive: true });
    addEventListener('blur', hide);
    document.addEventListener('mouseout', leave);
    return () => {
      cancelAnimationFrame(frame);
      themeWatch.disconnect();
      removeEventListener('pointermove', move);
      removeEventListener('pointerdown', press);
      removeEventListener('pointerup', release);
      removeEventListener('resize', resize);
      removeEventListener('scroll', scroll);
      removeEventListener('blur', hide);
      document.removeEventListener('mouseout', leave);
      delete root.dataset.cursor;
    };
  }, []);

  return <canvas ref={canvas} aria-hidden="true" className="cursor-canvas" />;
}
