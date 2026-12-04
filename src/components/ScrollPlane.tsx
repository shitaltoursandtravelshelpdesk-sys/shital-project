"use client";

import { useEffect, useRef } from "react";

/** Plane that flies down over the map as the page scrolls. */
export function ScrollPlane({ className = "ev-plane" }: { className?: string }) {
  const ref = useRef<HTMLImageElement>(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = Math.min(window.scrollY, 600);
      const turn = Math.min(y / 200, 1) * 90; // nose turns from up-right to down-right
      if (!ref.current) return;
      ref.current.style.transform = `translate(${y * 0.7}px, ${y * 0.9}px) rotate(${turn}deg)`;
      ref.current.style.opacity = String(Math.min(y / 100, 1) * 0.7); // hidden at top, shows on scroll
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  // eslint-disable-next-line @next/next/no-img-element
  return <img ref={ref} src="/images/plane-white.png" alt="" aria-hidden="true" className={className} />;
}
