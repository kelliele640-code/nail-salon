import Link from "next/link";
import { HomeShades } from "@/components/HomeShades";
import { MenuPreview } from "@/components/MenuPreview";
import { HoursTable, OpenStatus } from "@/components/OpenStatus";
import { Ph } from "@/components/Placeholder";
import { SalonMap } from "@/components/SalonMap";
import { photo, video } from "@/lib/media";
import { SALON, tel } from "@/lib/salon";

const onDarkLine = { color: "var(--on-dark)", borderColor: "rgba(251,246,239,.7)" };
// Homepage hero: photo H1 and/or silent video H2 from lib/media.ts.
const heroPhoto = photo("H1");
const heroVideo = video("H2");
const hasHeroMedia = Boolean(heroPhoto || heroVideo);

const SHOTS = [
  { big: true, b1: "#EADBD0", b2: "#A88B7A", hand: { x: "24%", w: "52%", r: "-12deg", y: "-14%", polish: "#F1D9D3", nail: "40%" }, photo: "G01" as const, cap: "Long almond nails in milky pink with hand-painted white florals and tiny gold beads." },
  { b1: "#D8D4D2", b2: "#5E5654", hand: { x: "26%", w: "56%", r: "-18deg", polish: "#C9C9CF", nail: "42%" }, photo: "G02" as const, cap: "Silver chrome stilettos with a smoky black fade." },
  { b1: "#F0DCCB", b2: "#C27E62", hand: { x: "22%", w: "58%", r: "-8deg", polish: "#D2563F" }, photo: "G03" as const, cap: "Short square gel in a warm persimmon red." },
  { b1: "#E3E6DA", b2: "#8E9C83", hand: { x: "24%", w: "56%", r: "-16deg", polish: "#9AAA8C" }, photo: "G04" as const, cap: "Soft sage cat-eye on oval nails." },
  { b1: "#EFE3D8", b2: "#B49580", hand: { x: "24%", w: "56%", r: "-12deg", polish: "#F3EAE2", nail: "38%" }, photo: "G05" as const, cap: "Micro French tips on a sheer nude base." },
];

const POSTS = [
  { href: "/article-gel-vs-polish", photo: "J1" as const, b1: "#F1E1DA", b2: "#C49A8A", hand: { x: "34%", w: "34%", r: "-10deg", y: "-30%", polish: "#D98A9A" }, cat: "Booking guide", title: "Gel or regular polish? How to choose in two minutes", text: "How long each lasts, how removal works, and which one suits your week.", time: "3 min read" },
  { href: "/article-acrylic-gelx-dip", photo: "J2" as const, b1: "#ECE2D8", b2: "#9E8574", hand: { x: "34%", w: "34%", r: "-14deg", y: "-30%", polish: "#E9CDBE", nail: "44%" }, cat: "Enhancements", title: "Acrylic, Gel-X or dip: which one is right for you?", text: "Strength, feel, upkeep and price, compared side by side.", time: "4 min read" },
  { href: "/article-nail-shapes", photo: "J3" as const, b1: "#E2DCE3", b2: "#7E6C82", hand: { x: "34%", w: "34%", r: "-18deg", y: "-30%", polish: "#4B2B4F", nail: "40%" }, cat: "Nail care", title: "Almond, square, coffin: finding your nail shape", text: "What each shape says, and which ones hold up best for everyday life.", time: "4 min read" },
];

export default function Home() {
  return (
    <>
      {/* HERO */}
      <section className="hero" aria-label="Welcome">
        {hasHeroMedia ? (
          <div className="ph has-media" aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {heroPhoto && <img src={heroPhoto.src} srcSet={heroPhoto.srcSet} sizes="100vw" width={heroPhoto.width} height={heroPhoto.height} alt="" fetchPriority="high" />}
            {heroVideo && <video src={heroVideo.src} poster={heroPhoto?.src ?? heroVideo.poster} muted loop autoPlay playsInline preload="metadata" />}
          </div>
        ) : (
          <>
            <div className="ph" aria-hidden="true"><div className="hand"><i /><i /><i /><i /></div></div>
            <span className="tag" style={{ position: "absolute", bottom: 14 }}>Hero photo · replace with yours</span>
          </>
        )}
        <div className="wrap">
          <p className="label">Pedi N Nails · Toronto</p>
          <h1>Nails done with care.</h1>
          <p className="lede">Manicures, pedicures, Gel-X, acrylics and nail art in Toronto. Book online in about a minute.</p>
          <div className="ctas">
            <Link className="btn btn-light" href="/book">Book your appointment</Link>
            <Link className="btn btn-line" style={onDarkLine} href="/services">See services &amp; prices</Link>
          </div>
        </div>
      </section>

      {/* CATEGORY STRIP */}
      <nav className="cats" aria-label="Service categories">
        <div className="wrap">
          <Link href="/services#manicures"><svg viewBox="0 0 20 20"><rect x="6" y="2.5" width="8" height="15" rx="4" /><path d="M7.5 7h5" /></svg>Manicure</Link>
          <Link href="/services#pedicures"><svg viewBox="0 0 20 20"><path d="M10 2.5c3 4 5 6.6 5 9.2a5 5 0 0 1-10 0c0-2.6 2-5.2 5-9.2z" /></svg>Pedicure</Link>
          <Link href="/services#enhancements"><svg viewBox="0 0 20 20"><path d="M10 2.5l5 7.5-5 7.5-5-7.5z" /></svg>Enhancements</Link>
          <Link href="/services#nail-art"><svg viewBox="0 0 20 20"><path d="M4 16l8-8M11 5l4 4M13 3l4 4-2 2-4-4z" /></svg>Nail art</Link>
          <Link href="/services#add-ons"><svg viewBox="0 0 20 20"><path d="M10 4v12M4 10h12" /></svg>Add-ons</Link>
          <Link href="/services#waxing"><svg viewBox="0 0 20 20"><path d="M4 16c0-7 5-12 12-12 0 7-5 12-12 12zM4 16l7-7" /></svg>Waxing</Link>
        </div>
      </nav>

      {/* MENU */}
      <section className="band" id="menu">
        <div className="wrap">
          <div className="sec-head">
            <p className="label">The menu</p>
            <h2>Transparency prices, before you sit down.</h2>
            <p className="lede">Every service and price is listed here, so you know exactly what you are booking. Tap a category to see the full list.</p>
          </div>
          <MenuPreview />
          <div className="menu-foot">
            <p>Prices marked “from” depend on length and design. Your technician will confirm before starting.</p>
            <div className="ctas" style={{ display: "flex", flexWrap: "wrap", gap: 12 }}><Link className="btn btn-line" href="/services">Full menu</Link><Link className="btn btn-solid" href="/book">Book a service</Link></div>
          </div>
        </div>
      </section>

      {/* NAIL WORK */}
      <section className="band paper" id="work">
        <div className="wrap">
          <div className="sec-head split">
            <div>
              <p className="label">Recent sets</p>
              <h2>Small details, done properly.</h2>
              <p className="lede">French, chrome, cat-eye, ombré and hand-painted art. Designs start at $5 and are priced by detail.</p>
            </div>
            <a className="link-arrow insta" href={SALON.instagram} target="_blank" rel="noopener"><svg viewBox="0 0 20 20"><rect x="3" y="3" width="14" height="14" rx="4" /><circle cx="10" cy="10" r="3.2" /></svg>{SALON.instagramHandle}</a>
          </div>
          <div className="gallery">
            {SHOTS.map((s) => (
              <figure key={s.cap} className={"shot" + (s.big ? " big" : "")}>
                <Ph photo={s.photo} sizes={s.big ? "(max-width: 760px) 100vw, 50vw" : "(max-width: 760px) 50vw, 25vw"} b1={s.b1} b2={s.b2} hand={s.hand} tag="Your photo" />
                <figcaption>{s.cap}</figcaption>
              </figure>
            ))}
          </div>
          <p style={{ marginTop: 32 }}><Link className="link-arrow" href="/gallery">See the full gallery →</Link></p>
        </div>
      </section>

      {/* THE SALON */}
      <section className="band" id="salon">
        <div className="wrap">
          <div className="sec-head">
            <p className="label">The salon</p>
            <h2>A quiet room in Toronto.</h2>
            <p className="lede">Soft light, unhurried appointments and tools sterilized after every client. Come in, sit down, and take the hour.</p>
          </div>
          <div className="room">
            <figure><Ph photo="H3" sizes="(max-width: 760px) 100vw, 33vw" b1="#EDE3D6" b2="#A99480" tag="Photo of manicure stations" /><h3>Manicure stations</h3><p>Six stations facing the polish wall, so you can choose your shade from your seat.</p></figure>
            <figure><Ph photo="H4" sizes="(max-width: 760px) 100vw, 33vw" b1="#E6DDD0" b2="#8F7B69" tag="Photo of pedicure chairs" /><h3>Pedicure lounge</h3><p>Deep chairs with massage, warm soaks and fresh, single-use liners for every guest.</p></figure>
            <figure><Ph photo="H5" sizes="(max-width: 760px) 100vw, 33vw" b1="#F0E5DA" b2="#B79A86" tag="Photo of polish wall" /><h3>Clean by habit</h3><p>Metal tools are sterilized after every client. Files and buffers are single-use.</p></figure>
          </div>
          <div className="hours-line"><b>Open seven days</b><span>Mon–Sat 9:30–7:30 · Sun 10–6</span><OpenStatus /><Link className="link-arrow" href="/about" style={{ marginLeft: "auto" }}>About the salon →</Link></div>
        </div>
      </section>

      {/* SHADES */}
      <section className="band sand" id="shades">
        <div className="wrap">
          <div className="sec-head split">
            <div>
              <p className="label">Colour</p>
              <h2>Choose your colour before you come in.</h2>
              <p className="lede">Choose a tone and finish before you arrive, then tell your technician. These swatches are a guide; the shades on our polish wall may differ slightly.</p>
            </div>
            <Link className="link-arrow" href="/shades">All shades →</Link>
          </div>
          <HomeShades />
        </div>
      </section>

      {/* REVIEWS */}
      <section className="band paper" id="reviews">
        <div className="wrap">
          <div className="sec-head split">
            <div>
              <p className="label">Kind words</p>
              <h2>What clients tell us.</h2>
            </div>
            <div className="rating"><b>4.9</b><span>Google rating · sample figure</span></div>
          </div>
          <div className="reviews">
            {[
              ["My Gel-X set lasted three and a half weeks without a single lift. Linh took her time and the shape is perfect.", "Jenny T."],
              ["The calmest pedicure I have had in years. Spotless stations and nobody rushed me out the door.", "Maria G."],
              ["Brought a photo from Instagram and they matched it exactly. Prices were what the website said.", "Alexis P."],
            ].map(([quote, who]) => (
              <figure key={who} className="review">
                <span className="stars" aria-label="5 out of 5 stars">★★★★★</span>
                <blockquote>{quote}</blockquote>
                <cite>Sample review · {who}</cite>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="band" id="faq">
        <div className="wrap faq-grid">
          <div className="sec-head">
            <p className="label">Questions</p>
            <h2>Before you book.</h2>
            <p className="lede">Can&apos;t find your answer? Call us at <span className="phone-text">{SALON.phoneDisplay}</span>.</p>
            <p><Link className="link-arrow" href="/faq">All questions →</Link></p>
          </div>
          <div className="faq">
            <details><summary>Do I need an appointment?</summary><p>Booking online is the surest way to get the time and technician you want. Walk-ins are welcome when a chair is free; call ahead to check same-day availability.</p></details>
            <details><summary>Do nail designs cost extra?</summary><p>Yes. Simple art starts at $5 for two nails and custom sets start at $20. Bring a photo and your technician will give you a price before starting.</p></details>
            <details><summary>Should I book a fill or a new full set?</summary><p>Book a fill if your enhancements are two to three weeks old and still intact. If more than two nails have lifted or broken, or you want a new shape or length, book a full set.</p></details>
            <details><summary>What is your cancellation policy?</summary><p>Cancel or reschedule free of charge up to 24 hours before your appointment by replying to your confirmation email or calling us. Arriving more than 15 minutes late may mean rescheduling.</p></details>
          </div>
        </div>
      </section>

      {/* JOURNAL */}
      <section className="band paper" id="journal">
        <div className="wrap">
          <div className="sec-head split">
            <div>
              <p className="label">Journal</p>
              <h2>Notes from the studio.</h2>
              <p className="lede">Short guides to help you choose the right service, shape and finish.</p>
            </div>
            <Link className="link-arrow" href="/journal">Read the journal →</Link>
          </div>
          <div className="posts">
            {POSTS.map((p) => (
              <Link key={p.href} className="post" href={p.href}>
                <Ph photo={p.photo} sizes="(max-width: 760px) 100vw, 33vw" b1={p.b1} b2={p.b2} hand={p.hand} />
                <span className="cat">{p.cat}</span>
                <h3>{p.title}</h3>
                <p>{p.text}</p>
                <span className="time">{p.time}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* VISIT */}
      <section className="band" id="visit">
        <div className="wrap">
          <div className="sec-head">
            <p className="label">Visit</p>
            <h2>Find us in Toronto.</h2>
          </div>
          <div className="visit">
            <div className="visit-info">
              <p className="addr">{SALON.address[0]}<br />{SALON.address[1]}</p>
              <div className="contact-list">
                <span>Phone: <a href={tel} className="phone-text">{SALON.phoneDisplay}</a></span>
                <span>Email: <a href={"mailto:" + SALON.email}>{SALON.email}</a></span>
                <span>Parking: add parking details</span>
              </div>
              <div className="ctas">
                <Link className="btn btn-solid" href="/book">Book online</Link>
                <a className="btn btn-line" href={SALON.directionsUrl} target="_blank" rel="noopener">Get directions</a>
              </div>
            </div>
            <div>
              <div className="hours-head"><p className="label">Opening hours</p><OpenStatus /></div>
              <HoursTable />
            </div>
          </div>
          <SalonMap className="visit-map" />
        </div>
      </section>
    </>
  );
}
