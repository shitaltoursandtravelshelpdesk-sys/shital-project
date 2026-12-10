"use client";

import { useEffect, useRef } from "react";

/** On scroll, the plane flies from the lower left, over the Ahmedabad pin, to the top-right corner. */
export function ScrollPlane({ className = "ev-plane" }: { className?: string }) {
  const ref = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const DURATION = 5000; // ms for one flight across the section
    let raf = 0;
    let start = 0;
    let done = false;

    // put the plane at progress t (0 = bottom-left, 0.5 = over Ahmedabad, 1 = top-right corner)
    const place = (t: number) => {
      const el = ref.current;
      if (!el) return;
      const parent = el.offsetParent as HTMLElement | null;
      const home = parent?.querySelector(".guj-map .pin.home .dot");
      const map = parent?.querySelector(".guj-map");
      if (!parent || !home || !map) return;
      const pr = parent.getBoundingClientRect();
      const hr = home.getBoundingClientRect();
      const mr = map.getBoundingClientRect();
      const ax = hr.left - pr.left + hr.width / 2, ay = hr.top - pr.top + hr.height / 2; // Ahmedabad
      const x0 = mr.left - pr.left + 30, y0 = ay + (mr.bottom - hr.top) * 0.45; // lower-left of the map
      const x2 = pr.width - 60, y2 = 30; // top-right corner
      // control point so the curve passes through Ahmedabad at t = 0.5
      const cx = 2 * ax - (x0 + x2) / 2, cy = 2 * ay - (y0 + y2) / 2;
      const x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x2;
      const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cy + t * t * y2;
      const vx = 2 * (1 - t) * (cx - x0) + 2 * t * (x2 - cx);
      const vy = 2 * (1 - t) * (cy - y0) + 2 * t * (y2 - cy);
      const rot = Math.atan2(vy, vx) * 180 / Math.PI + 12; // image nose already points ~12deg up
      const scale = 1 - 0.45 * t; // smaller as it flies away
      el.style.transform = `translate(${x - el.offsetWidth / 2}px, ${y - el.offsetHeight / 2}px) rotate(${rot}deg) scale(${scale})`;
      el.style.opacity = String(t < 0.08 ? t / 0.08 : t > 0.9 ? Math.max((1 - t) / 0.1, 0) : 1);
    };

    const tick = (now: number) => {
      if (!start) start = now;
      const u = Math.min((now - start) / DURATION, 1);
      place(u);
      if (u < 1) raf = requestAnimationFrame(tick);
      else { raf = 0; done = true; }
    };
    const fly = () => {
      if (raf || done) return;
      start = 0;
      raf = requestAnimationFrame(tick);
    };
    // fly once when the user scrolls; back at the top it can fly again
    const onScroll = () => {
      if (window.scrollY > 10) fly();
      else if (done) { done = false; place(0); }
    };

    place(0);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  // eslint-disable-next-line @next/next/no-img-element
  return <img ref={ref} src="/images/plane-shital.png" alt="" aria-hidden="true" className={className} />;
}
