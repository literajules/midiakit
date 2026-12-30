"use client";

import { useEffect, useRef, type CSSProperties } from "react";

type Orb = {
  x: number;
  y: number;
  size: number;
  tone: "rose" | "wine" | "pearl";
};

const ORBS: Orb[] = [
  { x: .035, y: .57, size: 54, tone: "rose" },
  { x: .19, y: .85, size: 32, tone: "pearl" },
  { x: .36, y: .08, size: 39, tone: "wine" },
  { x: .53, y: .78, size: 68, tone: "rose" },
  { x: .72, y: .16, size: 27, tone: "pearl" },
  { x: .91, y: .65, size: 51, tone: "wine" },
  { x: .97, y: .13, size: 25, tone: "rose" },
];

type PhysicalOrb = {
  element: HTMLButtonElement;
  x: number;
  y: number;
  vx: number;
  vy: number;
  moved: boolean;
  dragPointer: number | null;
  lastClientX: number;
  lastClientY: number;
  lastTime: number;
};

const clamp = (n: number, min: number, max: number) => Math.min(Math.max(n, min), max);

/**
 * A tiny interactive layer, intentionally independent of the metric data.
 * The spheres bob subtly, can be dragged or flicked, and bounce inside this
 * section. All motion is transform-only; nothing in React rerenders per frame.
 */
export default function FloatingStatOrbs() {
  const area = useRef<HTMLDivElement>(null);
  const nodes = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const root = area.current;
    if (!root) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let height = 0;
    let frame = 0;
    let previous = 0;

    const balls: PhysicalOrb[] = ORBS.flatMap((_, index) => {
      const element = nodes.current[index];
      return element ? [{
        element, x: 0, y: 0, vx: 0, vy: 0, moved: false,
        dragPointer: null, lastClientX: 0, lastClientY: 0, lastTime: 0,
      }] : [];
    });

    const limits = (b: PhysicalOrb) => ({
      x: Math.max(0, width - b.element.offsetWidth),
      y: Math.max(0, height - b.element.offsetHeight),
    });

    const render = (b: PhysicalOrb) => {
      b.element.style.transform = "translate3d(" + b.x.toFixed(2) + "px, " + b.y.toFixed(2) + "px, 0)";
    };

    const measure = () => {
      width = root.clientWidth;
      height = root.clientHeight;
      balls.forEach((b, index) => {
        const max = limits(b);
        if (!b.moved) {
          b.x = Math.round(max.x * ORBS[index].x);
          b.y = Math.round(max.y * ORBS[index].y);
        } else {
          b.x = clamp(b.x, 0, max.x);
          b.y = clamp(b.y, 0, max.y);
        }
        render(b);
      });
    };

    const animate = (now: number) => {
      frame = 0;
      if (prefersReducedMotion.matches) return;
      const seconds = Math.min(Math.max((now - (previous || now)) / 1000, .001), .035);
      previous = now;
      let needsMore = false;

      balls.forEach((b) => {
        if (b.dragPointer !== null) return;
        if (Math.abs(b.vx) < 7 && Math.abs(b.vy) < 7) {
          b.vx = 0;
          b.vy = 0;
          return;
        }
        const limit = limits(b);
        b.x += b.vx * seconds;
        b.y += b.vy * seconds;
        const bounce = .64;
        if (b.x < 0) { b.x = 0; b.vx = Math.abs(b.vx) * bounce; }
        if (b.x > limit.x) { b.x = limit.x; b.vx = -Math.abs(b.vx) * bounce; }
        if (b.y < 0) { b.y = 0; b.vy = Math.abs(b.vy) * bounce; }
        if (b.y > limit.y) { b.y = limit.y; b.vy = -Math.abs(b.vy) * bounce; }
        const friction = Math.pow(.976, seconds * 60);
        b.vx *= friction;
        b.vy *= friction;
        render(b);
        needsMore = true;
      });

      if (needsMore) frame = window.requestAnimationFrame(animate);
    };

    const startMotion = () => {
      if (prefersReducedMotion.matches) return;
      if (!frame) {
        previous = 0;
        frame = window.requestAnimationFrame(animate);
      }
    };

    const teardown: Array<() => void> = [];

    balls.forEach((b, index) => {
      const el = b.element;

      const down = (event: PointerEvent) => {
        if (event.button !== 0 && event.pointerType === "mouse") return;
        if (b.dragPointer !== null) return;
        b.dragPointer = event.pointerId;
        b.vx = 0; b.vy = 0;
        b.lastClientX = event.clientX;
        b.lastClientY = event.clientY;
        b.lastTime = event.timeStamp;
        b.moved = true;
        el.classList.add("is-dragging");
        el.setPointerCapture(event.pointerId);
        event.preventDefault();
      };

      const move = (event: PointerEvent) => {
        if (event.pointerId !== b.dragPointer) return;
        const dx = event.clientX - b.lastClientX;
        const dy = event.clientY - b.lastClientY;
        const dt = Math.max(8, event.timeStamp - b.lastTime);
        const limit = limits(b);
        b.x = clamp(b.x + dx, 0, limit.x);
        b.y = clamp(b.y + dy, 0, limit.y);
        b.vx = .4 * b.vx + .6 * clamp(dx / dt * 1000, -1600, 1600);
        b.vy = .4 * b.vy + .6 * clamp(dy / dt * 1000, -1600, 1600);
        b.lastClientX = event.clientX;
        b.lastClientY = event.clientY;
        b.lastTime = event.timeStamp;
        render(b);
      };

      const up = (event: PointerEvent) => {
        if (event.pointerId !== b.dragPointer) return;
        b.dragPointer = null;
        el.classList.remove("is-dragging");
        if (el.hasPointerCapture(event.pointerId)) el.releasePointerCapture(event.pointerId);
        if (prefersReducedMotion.matches) { b.vx = 0; b.vy = 0; }
        else startMotion();
      };

      const keydown = (event: KeyboardEvent) => {
        const steps: Record<string, [number, number]> = {
          ArrowUp: [0, -22],
          ArrowDown: [0, 22],
          ArrowLeft: [-22, 0],
          ArrowRight: [22, 0],
        };
        const delta = steps[event.key];
        if (delta) {
          event.preventDefault();
          const max = limits(b);
          b.x = clamp(b.x + delta[0], 0, max.x);
          b.y = clamp(b.y + delta[1], 0, max.y);
          b.moved = true;
          b.vx = 0; b.vy = 0;
          render(b);
        } else if (event.key === " " || event.key === "Enter") {
          event.preventDefault();
          b.vx = index % 2 ? -370 : 370;
          b.vy = -220;
          b.moved = true;
          startMotion();
        }
      };

      el.addEventListener("pointerdown", down);
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerup", up);
      el.addEventListener("pointercancel", up);
      el.addEventListener("keydown", keydown);
      teardown.push(() => {
        el.removeEventListener("pointerdown", down);
        el.removeEventListener("pointermove", move);
        el.removeEventListener("pointerup", up);
        el.removeEventListener("pointercancel", up);
        el.removeEventListener("keydown", keydown);
      });
    });

    const observer = new ResizeObserver(measure);
    observer.observe(root);
    measure();
    return () => {
      observer.disconnect();
      teardown.forEach((cleanup) => cleanup());
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={area} className="editorial-kit__orb-field" aria-label="Bolhas interativas" >
      {ORBS.map((orb, index) => (
        <button
          key={index}
          ref={(element) => { nodes.current[index] = element; }}
          type="button"
          className={"editorial-kit__orb editorial-kit__orb--" + orb.tone}
          style={{ "--orb-diameter": orb.size + "px", "--orb-index": index } as CSSProperties}
          aria-label={"Bolha " + (index + 1) + ": arraste, use as setas ou pressione Enter para lançar"}
        >
          <span aria-hidden="true" className="editorial-kit__orb-interior" />
        </button>
      ))}
    </div>
  );
}
