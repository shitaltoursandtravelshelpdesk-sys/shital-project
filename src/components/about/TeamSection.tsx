/* About page team: photo on one side, details on the other (sides alternate).
   Placeholder names and text: replace them with the real details. Photos: public/images/team/1..6.jpg */
const TEAM = [
  { img: "/images/team/1.jpg", name: "Owner Name", role: "Owner & Founder · Shital Tours & Travels · 20+ Years Of Experience",
    bio: "Started Shital Tours & Travels in 2004 and has built it into one of Ahmedabad's trusted transport companies, winning 12 National Tourism Awards along the way.",
    more: "Placeholder text: replace with real details. Known for a hands-on approach, clear communication and a focus on safe, comfortable and on-time travel for every customer." },
  { img: "/images/team/2.jpg", name: "Team Member", role: "Director · Corporate & Hotel Partnerships",
    bio: "Looks after company planning, corporate clients and hotel partnerships, making sure every client gets the right vehicle on time.",
    more: "Placeholder text: replace with real details. Known for a hands-on approach, clear communication and a focus on safe, comfortable and on-time travel for every customer." },
  { img: "/images/team/3.jpg", name: "Team Member", role: "Operations Head · Fleet & Trip Planning",
    bio: "Plans daily trips, assigns vehicles and drivers, and keeps every booking running smoothly from pickup to drop.",
    more: "Placeholder text: replace with real details. Known for a hands-on approach, clear communication and a focus on safe, comfortable and on-time travel for every customer." },
  { img: "/images/team/4.jpg", name: "Team Member", role: "Accounts Manager · Billing & Payments",
    bio: "Handles billing, monthly invoices for companies and payments, keeping everything clear and on time.",
    more: "Placeholder text: replace with real details. Known for a hands-on approach, clear communication and a focus on safe, comfortable and on-time travel for every customer." },
  { img: "/images/team/5.jpg", name: "Team Member", role: "Customer Support · Bookings & Enquiries",
    bio: "First point of contact for customers on phone and WhatsApp, answering questions and confirming bookings.",
    more: "Placeholder text: replace with real details. Known for a hands-on approach, clear communication and a focus on safe, comfortable and on-time travel for every customer." },
  { img: "/images/team/6.jpg", name: "Team Member", role: "Business Development · New Partnerships",
    bio: "Builds relationships with hotels, corporates and travel partners to bring new business to the company.",
    more: "Placeholder text: replace with real details. Known for a hands-on approach, clear communication and a focus on safe, comfortable and on-time travel for every customer." },
];

export function TeamSection() {
  return (
    <section className="sec ab-sec ab-team">
      <div className="wrap">
        <div className="center">
          <div className="eyebrow">Our Team</div>
          <h2 className="sec-title">The People Behind Shital</h2>
        </div>
        <div className="team-list">
          {TEAM.map((m, i) => (
            <div key={m.img} className={`team-row${i % 2 ? " flip" : ""}${i === 0 ? " owner" : ""}`}>
              <div className="team-txt">
                <span className="team-role">{m.role}</span>
                <h3>{m.name}</h3>
                <p>{m.bio}</p>
                <p>{m.more}</p>
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={m.img} alt={m.name} loading="lazy" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
