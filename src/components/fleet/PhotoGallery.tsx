"use client";

import { useRef, useState } from "react";
import { GALLERY_COUNT } from "@/components/fleet/data";

const PER_PAGE = 12;

/** Gallery of /images/fleet/gallery/1..GALLERY_COUNT.jpg with page numbers. */
export function PhotoGallery({ perPage = PER_PAGE }: { perPage?: number }) {
  const [page, setPage] = useState(1);
  const top = useRef<HTMLDivElement>(null);
  const pages = Math.ceil(GALLERY_COUNT / perPage);
  const start = (page - 1) * perPage;
  const ids = Array.from({ length: Math.min(perPage, GALLERY_COUNT - start) }, (_, i) => start + i + 1);

  const go = (p: number) => {
    setPage(Math.min(pages, Math.max(1, p)));
    top.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div ref={top} style={{ scrollMarginTop: 110 }}>
      <div className="fgal">
        {ids.map((n) => (
          <a key={n} href={`/images/fleet/gallery/${n}.jpg`} target="_blank" rel="noopener">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/images/fleet/gallery/${n}.jpg`} alt={`Shital Tours fleet photo ${n}`} loading="lazy" />
          </a>
        ))}
      </div>
      {pages > 1 && (
        <nav className="gpager" aria-label="Gallery pages">
          <button onClick={() => go(page - 1)} disabled={page === 1}>&larr; Prev</button>
          {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
            <button key={p} className={p === page ? "on" : ""} onClick={() => go(p)} aria-current={p === page ? "page" : undefined}>
              {p}
            </button>
          ))}
          <button onClick={() => go(page + 1)} disabled={page === pages}>Next &rarr;</button>
        </nav>
      )}
    </div>
  );
}
