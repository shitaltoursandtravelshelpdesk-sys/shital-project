import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { FleetGallery } from "@/components/fleet/FleetGallery";

export const metadata: Metadata = pageMeta({
  title: "Our Fleet — Shital Tours & Travels",
  description: "See our cars, tempo travellers and buses, inside and out.",
  path: "/fleet",
});

export default function FleetPage() {
  return (
    <>
      <section className="tours-hero th-full br-hero">
        <div className="wrap tours-hero-in">
          <div>
            <div className="eyebrow">Our Fleet</div>
            <h1>Cars, MPVs &amp; Coaches</h1>
            <p>From Maybach and Vellfire to tempo travellers and 50-seat coaches, every vehicle comes with a professional driver.</p>
            <div className="th-chips">
              <span>Luxury Cars</span><span>MPVs &amp; SUVs</span><span>Buses &amp; Coaches</span>
            </div>
            <div className="btns"><a className="btn" href="/book">Book a Vehicle &rarr;</a></div>
          </div>
          <div className="tours-hero-ph fl-hero-ph" style={{ backgroundImage: "url(/images/fleet-hero-team.jpg)" }} />
        </div>
      </section>

      <section className="sec soft">
        <div className="wrap center">
          <div className="eyebrow">Our Fleet</div>
          <h2 className="sec-title">See our vehicles, inside and out</h2>
          <p style={{color: "var(--muted)", maxWidth: "600px", margin: "0 auto"}}>Tap a photo to view it larger. Use the arrows to see all photos.</p>
          <FleetGallery />
        </div>
      </section>

    </>
  );
}
