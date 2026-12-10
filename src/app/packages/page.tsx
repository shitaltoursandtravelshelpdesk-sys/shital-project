import type { CSSProperties } from "react";
import { IndiaMap, DESTINATIONS } from "@/components/IndiaMap";
import type { Metadata } from "next";
import Link from "next/link";
import { PlaneIcon, PinIcon, RoadIcon, UsersIcon, CarIcon, HotelIcon, CalendarIcon, PhoneIcon, ChatIcon, MailIcon } from "@/components/icons";
import { BizItem, BizText } from "@/components/ui/BizLink";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Packages & Hotel Travel — Shital Tours & Travels",
  description: "Airport pickup & drop, local city travel, outstation trips and bus & group transport for hotel guests, families and groups.",
  path: "/packages",
});

export default function PackagesPage() {
  return (
    <>
      <section className="phero pk-hero" style={{"--img": "url(/images/packages-travel.png)"} as CSSProperties}>
        <div className="bg" />
        <div className="wrap">
          <h1>Packages &amp;<br />Hotel Travel</h1>
          <p>Comfortable Travel Solutions For Hotel Guests, Families, Business Travellers And Groups. We Provide Well-Maintained Vehicles With Professional Drivers For Airport Transfers, Local Sightseeing, Outstation Trips And Group Transport. Easy Booking Process And Reliable Service, Every Time.</p>
        </div>
      </section>

      <section className="sec white">
        <div className="wrap">
          <div className="center">
            <div className="eyebrow">Our Packages &amp; Services</div>
            <h2 className="sec-title sans">Travel Made Simple</h2>
            <div className="underline"></div>
            <p style={{color: "var(--muted)", maxWidth: "560px", margin: "14px auto 0", fontSize: "14px"}}>Choose From A Range Of Travel Options To Suit Your Need. Send Your Details And Our Team Will Arrange A Suitable Vehicle And Driver.</p>
          </div>

          <div className="pkg-grid">
          <div className="pkg" id="airport">
            <div className="ph" style={{backgroundImage: "url(/images/airport.png),linear-gradient(135deg,#9fb2c4,#52687e)"}}></div>
            <div>
              <div className="head"><div className="ic"><PlaneIcon /></div><div><h3>Airport Pickup &amp; Drop</h3><div className="sub">Hassle-Free Transfers To And From The Airport</div></div></div>
              <ul><li>Share Your Flight Details (Airline, Flight Number, Arrival/Departure Time).</li><li>Driver Will Be At The Arrivals As Per The Flight Schedule.</li><li>Assistance With Luggage And Comfortable Transfer To Hotel, Home Or Any Location In The City.</li></ul>
              <Link className="btn" href="/book?service=airport">Request This Trip &rarr;</Link>
            </div>
          </div>

          <div className="pkg" id="local">
            <div className="ph" style={{backgroundImage: "url(/images/city-heritage.png),linear-gradient(135deg,#e2b07a,#a8673a)"}}></div>
            <div>
              <div className="head"><div className="ic"><PinIcon /></div><div><h3>Local City Travel</h3><div className="sub">Day Travel For Sightseeing, Meetings Or Personal Work</div></div></div>
              <ul><li>Travel Within The City For Sightseeing, Business Meetings, Shopping And Personal Work.</li><li>Flexible Itinerary As Per Your Plan.</li><li>Comfortable Vehicles With Experienced Drivers For The Full Day.</li></ul>
              <Link className="btn" href="/book?service=local">Request This Trip &rarr;</Link>
            </div>
          </div>

          <div className="pkg" id="outstation">
            <div className="ph" style={{backgroundImage: "url(/images/outstation.png),linear-gradient(180deg,#bcd3e6,#c9a77a 60%,#7a6a4a)"}}></div>
            <div>
              <div className="head"><div className="ic"><RoadIcon /></div><div><h3>Outstation Travel</h3><div className="sub">Comfortable Road Trips To Nearby And Long Distance Destinations</div></div></div>
              <ul><li>Plan A Road Trip To A Nearby City Or Any Outstation Destination.</li><li>Suitable For Family Trips, Leisure Travel Or Business Visits.</li><li>Well-Maintained Vehicles For A Safe And Comfortable Journey.</li></ul>
              <Link className="btn" href="/book?service=outstation">Request This Trip &rarr;</Link>
            </div>
          </div>

          <div className="pkg" id="bus">
            <div className="ph" style={{backgroundImage: "url(/images/bus.png),linear-gradient(180deg,#cfe2f0,#9fbfa0 60%,#55784a)"}}></div>
            <div>
              <div className="head"><div className="ic"><UsersIcon /></div><div><h3>Bus &amp; Group Transport</h3><div className="sub">Convenient Transport For Events, Weddings, Corporate And Tours</div></div></div>
              <ul><li>Suitable For Weddings, Corporate Events, School And College Tours, Family Outings And Large Groups.</li><li>Options For Small And Large Groups With Professional Drivers.</li><li>Plan Your Group&apos;s Outstation Travel As Per Your Event Needs.</li></ul>
              <Link className="btn" href="/book?service=bus">Request This Trip &rarr;</Link>
            </div>
          </div>
          </div>
        </div>
      </section>

      <section className="sec trav">
        <div className="wrap trav-in">
          <div className="trav-map"><IndiaMap /><small className="trav-credit">Map: @svg-maps/india (CC BY 4.0)</small></div>
          <div>
            <div className="eyebrow">Where We Have Travelled</div>
            <h2 className="sec-title sans" style={{ textAlign: "left" }}>From Ahmedabad To Across India</h2>
            <p className="trav-lead">Our Drivers Have Taken Families, Hotel Guests And Groups To {DESTINATIONS.length - 1}+ Destinations Across India. Tell Us Where You Want To Go Next.</p>
            <ul className="trav-list">
              {DESTINATIONS.map(([name, state], i) => (
                <li key={name} className={i === 0 ? "home" : undefined}>
                  <PinIcon bare size={14} /> <b>{name}</b> <span>{i === 0 ? "Our Base" : state}</span>
                </li>
              ))}
            </ul>
            <Link className="btn" href="/book?service=outstation">Plan Your Trip &rarr;</Link>
          </div>
        </div>
      </section>

      <section className="sec soft">
        <div className="wrap split">
          <div>
            <div className="eyebrow">For Hotel Guests</div>
            <h2 style={{fontFamily: "var(--sans)", fontWeight: "800", color: "var(--navy-d)"}}>Trusted Travel Partner For<br />Hotel Guests</h2>
            <p style={{marginBottom: "12px"}}>We Work With Leading Hotels In Ahmedabad Such As Hyatt Regency Ahmedabad And The Leela To Provide Reliable Transportation For Their Guests.</p>
            <p>Hotel Staff Can Submit A Guest&apos;s Travel Request With The Trip Details. Our Operations Team Will Confirm The Suitable Vehicle And Driver And Coordinate The Pickup As Per The Guest&apos;s Schedule.</p>
            <Link className="btn mt" style={{marginTop: "18px"}} href="/book?for=hotel">Submit A Guest Request &rarr;</Link>
          </div>
          <div className="img-card ph" style={{aspectRatio: "1467/1072", minHeight: "0", backgroundSize: "cover", backgroundPosition: "center", backgroundImage: "url(/images/corporate-pickup.jpg)"}}></div>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <div className="center"><div className="eyebrow">Common Questions</div><h2 className="sec-title sans">FAQs</h2><div className="underline"></div></div>
          <div className="faq3">
            <div><div className="ic"><CarIcon /></div><h4>Can I Request A Specific Vehicle?</h4><p>Yes, You Can Request A Specific Vehicle. It Will Be Arranged Subject To Availability.</p></div>
            <div><div className="ic"><HotelIcon /></div><h4>Can A Hotel Arrange A Trip For A Guest?</h4><p>Yes, Hotel Staff Can Submit A Guest Travel Request With The Trip Details.</p></div>
            <div><div className="ic"><CalendarIcon /></div><h4>When Is The Booking Confirmed?</h4><p>The Booking Is Confirmed After Our Operations Team Confirms The Vehicle And Driver.</p></div>
          </div>
        </div>
      </section>

      <section className="sec soft" style={{padding: "40px 0"}}>
        <div className="wrap">
          <div className="center"><div className="eyebrow">Get In Touch</div><h2 className="sec-title sans">Contact Us</h2><div className="underline"></div></div>
          <div className="crow ct-cards" style={{maxWidth: "1000px", margin: "24px auto 0"}}>
            <BizItem type="phone"><div className="ic"><PhoneIcon /></div><div><b>Phone</b><BizText type="phone" /></div></BizItem>
            <BizItem type="whatsapp"><div className="ic"><ChatIcon /></div><div><b>WhatsApp</b><BizText type="whatsapp" /></div></BizItem>
            <BizItem type="email"><div className="ic"><MailIcon /></div><div><b>Email</b><BizText type="email" /></div></BizItem>
            <BizItem type="office"><div className="ic"><PinIcon /></div><div><b>Office</b><BizText type="office" /></div></BizItem>
          </div>
        </div>
      </section>
    </>
  );
}
