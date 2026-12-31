"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { useLanguage } from "@/components/Language";

type Metric = { value: string; label: string };

type Sphere = {
  element: HTMLButtonElement;
  radius: number;
  homeX: number;
  homeY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  pointer: { id: number; x: number; y: number; time: number } | null;
};

const accents = [
  { size: "42px", x: 0.015, y: 0.67, tone: "rose" },
  { size: "28px", x: 0.31, y: 0.15, tone: "pearl" },
  { size: "48px", x: 0.67, y: 0.82, tone: "rose" },
  { size: "24px", x: 0.98, y: 0.12, tone: "pearl" },
];

const nudges: Record<string, [number, number]> = {
  ArrowUp: [0, -18], ArrowDown: [0, 18], ArrowLeft: [-18, 0], ArrowRight: [18, 0],
};

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

export default function FloatingStatOrbs({ metrics }: { metrics: [Metric, Metric, Metric] }) {
  const { t } = useLanguage();
  const field = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = field.current;
    if (!root) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const spheres: Sphere[] = Array.from(root.querySelectorAll("button"), (element) => ({
      element, radius: 0, homeX: 0, homeY: 0, x: 0, y: 0, vx: 0, vy: 0, pointer: null,
    }));
    let width = 0;
    let height = 0;
    let frame = 0;
    let lastFrame = 0;
    let visible = false;

    const keepInside = (sphere: Sphere) => {
      const { radius } = sphere;
      const x = clamp(sphere.x, radius, width - radius);
      const y = clamp(sphere.y, radius, height - radius);
      if (sphere.x !== x) sphere.vx *= -0.44;
      if (sphere.y !== y) sphere.vy *= -0.44;
      sphere.x = x;
      sphere.y = y;
    };

    const draw = () => {
      for (const sphere of spheres) {
        const x = sphere.x - sphere.homeX;
        const y = sphere.y - sphere.homeY;
        sphere.element.style.translate = `${x.toFixed(2)}px ${y.toFixed(2)}px`;
      }
    };

    const measure = () => {
      width = root.clientWidth;
      height = root.clientHeight;
      for (const sphere of spheres) {
        const radius = sphere.element.offsetWidth / 2;
        const homeX = sphere.element.offsetLeft + radius;
        const homeY = sphere.element.offsetTop + radius;
        sphere.x += homeX - sphere.homeX;
        sphere.y += homeY - sphere.homeY;
        sphere.radius = radius;
        sphere.homeX = homeX;
        sphere.homeY = homeY;
        keepInside(sphere);
      }
      draw();
    };

    const collide = () => {
      // Two passes soften pileups along the walls, especially on narrow screens.
      for (let pass = 0; pass < 2; pass++) {
        for (const [index, a] of spheres.entries()) {
          for (let next = index + 1; next < spheres.length; next++) {
            const b = spheres[next];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const distance = Math.hypot(dx, dy);
            const overlap = a.radius + b.radius + 3 - distance;
            if (overlap <= 0) continue;

            const nx = distance ? dx / distance : 1;
            const ny = distance ? dy / distance : 0;
            const wa = a.pointer ? 0 : 1 / a.radius;
            const wb = b.pointer ? 0 : 1 / b.radius;
            const total = wa + wb;
            if (!total) continue;

            const closingSpeed = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
            const impulse = Math.max(0, closingSpeed) * 1.32 / total;
            a.x -= nx * overlap * wa / total;
            a.y -= ny * overlap * wa / total;
            b.x += nx * overlap * wb / total;
            b.y += ny * overlap * wb / total;
            a.vx -= nx * impulse * wa;
            a.vy -= ny * impulse * wa;
            b.vx += nx * impulse * wb;
            b.vy += ny * impulse * wb;
          }
        }
        spheres.forEach(keepInside);
      }
    };

    const tick = (now: number) => {
      const dt = Math.min((now - (lastFrame || now)) / 1000, 0.032);
      lastFrame = now;
      const damp = Math.exp(-2.1 * dt);

      spheres.forEach((sphere, index) => {
        if (sphere.pointer) return;
        const phase = now / 1250 + index * 1.9;
        const driftX = Math.cos(phase * 0.78) * 12;
        const driftY = Math.sin(phase) * 13;
        sphere.vx = (sphere.vx + (sphere.homeX + driftX - sphere.x) * 2.35 * dt) * damp;
        sphere.vy = (sphere.vy + (sphere.homeY + driftY - sphere.y) * 2.35 * dt) * damp;
        sphere.x += sphere.vx * dt;
        sphere.y += sphere.vy * dt;
      });

      collide();
      draw();
      frame = window.requestAnimationFrame(tick);
    };

    const syncAnimation = () => {
      const animate = visible && !document.hidden && !motion.matches;
      if (animate && !frame) {
        lastFrame = 0;
        frame = window.requestAnimationFrame(tick);
      } else if (!animate && frame) {
        window.cancelAnimationFrame(frame);
        frame = 0;
      }
    };

    const listeners = new AbortController();
    const options = { signal: listeners.signal };
    spheres.forEach((sphere, index) => {
      const { element } = sphere;

      element.addEventListener("pointerdown", (event) => {
        if (!event.isPrimary || event.button !== 0) return;
        sphere.pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, time: event.timeStamp };
        sphere.vx = 0;
        sphere.vy = 0;
        element.setPointerCapture(event.pointerId);
        element.classList.add("is-dragging");
      }, options);

      element.addEventListener("pointermove", (event) => {
        const pointer = sphere.pointer;
        if (pointer?.id !== event.pointerId) return;
        const dx = event.clientX - pointer.x;
        const dy = event.clientY - pointer.y;
        const dt = Math.max(8, event.timeStamp - pointer.time) / 1000;
        sphere.x += dx;
        sphere.y += dy;
        sphere.vx = motion.matches ? 0 : 0.25 * sphere.vx + 0.75 * clamp(dx / dt, -780, 780);
        sphere.vy = motion.matches ? 0 : 0.25 * sphere.vy + 0.75 * clamp(dy / dt, -780, 780);
        keepInside(sphere);
        sphere.pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, time: event.timeStamp };
        collide();
        draw();
      }, options);

      const release = (event: PointerEvent) => {
        const pointer = sphere.pointer;
        if (pointer?.id !== event.pointerId) return;
        sphere.pointer = null;
        element.classList.remove("is-dragging");
        if (event.type !== "pointerup" || event.timeStamp - pointer.time > 95 || motion.matches) {
          sphere.vx = 0;
          sphere.vy = 0;
        }
      };
      element.addEventListener("pointerup", release, options);
      element.addEventListener("pointercancel", release, options);
      element.addEventListener("lostpointercapture", release, options);

      element.addEventListener("keydown", (event) => {
        if (sphere.pointer) return;
        const nudge = nudges[event.key];
        if (nudge) {
          event.preventDefault();
          sphere.x += nudge[0];
          sphere.y += nudge[1];
          sphere.vx = 0;
          sphere.vy = 0;
          collide();
          draw();
        }
      }, options);

      element.addEventListener("click", (event) => {
        if (event.detail !== 0 || motion.matches) return;
        sphere.vx = index % 2 ? -270 : 270;
        sphere.vy = -270;
      }, options);
    });

    const resize = new ResizeObserver(measure);
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncAnimation();
    });
    resize.observe(root);
    intersection.observe(root);
    motion.addEventListener("change", syncAnimation, options);
    document.addEventListener("visibilitychange", syncAnimation, options);
    measure();

    return () => {
      listeners.abort();
      resize.disconnect();
      intersection.disconnect();
      window.cancelAnimationFrame(frame);
    };
  }, []);

  const instructions = t("Arraste ou mova com as setas", "Drag or move with the arrow keys");

  return (
    <div ref={field} className="editorial-kit__orb-field">
      {metrics.map(({ value, label }, index) => (
        <button
          key={index}
          type="button"
          className="editorial-kit__orb editorial-kit__orb--metric"
          aria-label={`${value} ${label}. ${instructions}`}
        >
          <span className="editorial-kit__orb-interior">
            <strong>{value}</strong>
            <span>{label}</span>
          </span>
        </button>
      ))}
      {accents.map(({ size, x, y, tone }, index) => (
        <button
          key={index}
          type="button"
          className={`editorial-kit__orb editorial-kit__orb--accent editorial-kit__orb--${tone}`}
          style={{ "--orb-size": size, "--orb-x": x, "--orb-y": y } as CSSProperties}
          aria-label={`${t("Bolha decorativa", "Decorative bubble")} ${index + 1}. ${instructions}`}
        >
          <span aria-hidden="true" className="editorial-kit__orb-interior" />
        </button>
      ))}
    </div>
  );
}
