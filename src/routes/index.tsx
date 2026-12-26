import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowDown, ArrowUpRight, CalendarDays, Check, Clock3, MapPin, Send } from "lucide-react";
import { getWeddingGuestbook, submitGuestbookWish, submitWeddingRsvp } from "@/lib/wedding.functions";
import { weddingConfig } from "@/lib/wedding-config";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "Vũ & Tú Uyên | Wedding Invitation" },
    { name: "description", content: "Please join Vũ and Tú Uyên as they celebrate their wedding on 23 July 2027." },
    { property: "og:title", content: "Vũ & Tú Uyên | Wedding Invitation" },
    { property: "og:description", content: "Together with joy, we invite you to celebrate our wedding. 23 July 2027." },
  ] }),
  component: Index,
});

type RsvpValues = { fullName: string; attending: boolean; guestCount: number; notes: string; website: string };
type WishValues = { guestName: string; message: string; website: string };

function Index() {
  const queryClient = useQueryClient();
  const [guestName, setGuestName] = useState("");
  const [wish, setWish] = useState("");
  const [fullName, setFullName] = useState("");
  const [attending, setAttending] = useState(true);
  const [guestCount, setGuestCount] = useState(1);
  const [notes, setNotes] = useState("");
  const [rsvpMessage, setRsvpMessage] = useState("");
  const [wishMessage, setWishMessage] = useState("");
  const [countdown, setCountdown] = useState({ days: "--", hours: "--", minutes: "--", seconds: "--" });
  const [isOpened, setIsOpened] = useState(false);

  const guestbookQuery = useQuery({ queryKey: ["wedding-guestbook"], queryFn: () => getWeddingGuestbook() });
  const rsvpMutation = useMutation({
    mutationFn: (values: RsvpValues) => submitWeddingRsvp({ data: values }),
    onSuccess: (result) => {
      if (result.ok) {
        setRsvpMessage("Thank you. Your response has been received.");
        setFullName("");
        setNotes("");
      } else setRsvpMessage(result.message);
    },
    onError: () => setRsvpMessage("We couldn't send your response. Please try again."),
  });
  const wishMutation = useMutation({
    mutationFn: (values: WishValues) => submitGuestbookWish({ data: values }),
    onSuccess: async (result) => {
      if (result.ok) {
        setWishMessage("Your note has been added. Thank you for your kind words.");
        setGuestName("");
        setWish("");
        await queryClient.invalidateQueries({ queryKey: ["wedding-guestbook"] });
      } else setWishMessage(result.message);
    },
    onError: () => setWishMessage("We couldn't send your note. Please try again."),
  });

  useEffect(() => {
    document.body.style.overflow = isOpened ? "" : "hidden";
    return () => { document.body.style.overflow = ""; };
  }, [isOpened]);

  useEffect(() => {
    document.documentElement.classList.add("has-reveal");
    const nodes = Array.from(document.querySelectorAll<HTMLElement>(".reveal"));
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -36px 0px" });
    nodes.forEach((node) => observer.observe(node));
    return () => {
      observer.disconnect();
      document.documentElement.classList.remove("has-reveal");
    };
  }, []);

  useEffect(() => {
    const weddingDate = new Date(weddingConfig.date.year, weddingConfig.date.month - 1, weddingConfig.date.day).getTime();
    const update = () => {
      const seconds = Math.floor(Math.max(0, weddingDate - Date.now()) / 1000);
      setCountdown({
        days: String(Math.floor(seconds / 86400)).padStart(2, "0"),
        hours: String(Math.floor((seconds % 86400) / 3600)).padStart(2, "0"),
        minutes: String(Math.floor((seconds % 3600) / 60)).padStart(2, "0"),
        seconds: String(seconds % 60).padStart(2, "0"),
      });
    };
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const handleRsvp = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setRsvpMessage("");
    rsvpMutation.mutate({ fullName, attending, guestCount: attending ? guestCount : 1, notes, website: "" });
  };
  const handleWish = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setWishMessage("");
    wishMutation.mutate({ guestName, message: wish, website: "" });
  };

  const date = new Date(weddingConfig.date.year, weddingConfig.date.month - 1, weddingConfig.date.day);
  const dateLong = new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" }).format(date);
  const dateShort = [weddingConfig.date.day, weddingConfig.date.month, weddingConfig.date.year].map((part) => String(part).padStart(2, "0")).join(".");
  const guestbook = guestbookQuery.data ?? [];

  return (
    <main className="invitation-site" id="top">
      {!isOpened && (
        <div className="opening-screen" role="dialog" aria-modal="true" aria-label="Wedding invitation cover">
          <div className="opening-backdrop" />
          <div className="opening-card">
            <div className="opening-card-inner">
              <span className="opening-kicker">A WEDDING INVITATION</span>
              <div className="opening-monogram">V <i>&</i> U</div>
              <p className="opening-names">Anh Vũ <i>&</i> Tú Uyên</p>
              <span className="opening-date">23 · 07 · 2027</span>
              <button className="open-invitation" type="button" onClick={() => setIsOpened(true)}>
                <span>Click to open</span>
                <i aria-hidden="true">↗</i>
              </button>
            </div>
            <span className="opening-wax" aria-hidden="true">V<i>&</i>U</span>
          </div>
          <p className="opening-footnote">WITH LOVE, AND THE PROMISE OF FOREVER</p>
        </div>
      )}
      <header className="site-header">
        <a href="#top" className="brand-mark" aria-label="Vũ and Tú Uyên, home"><span>V</span><i>&</i><span>U</span></a>
        <nav aria-label="Main navigation">
          <a href="#invitation">THE INVITATION</a>
          <a href="#details">THE DAY</a>
          <a href="#attire">ATTIRE</a>
          <a href="#rsvp">RSVP</a>
        </nav>
        <span className="header-date">23 / 07 / 2027</span>
      </header>

      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-frame">
          <div className="hero-inner">
            <p className="hero-overline">TOGETHER WITH JOY</p>
            <div className="crest" aria-hidden="true"><span>V</span><i>&</i><span>U</span></div>
            <p className="hero-invite">WITH FULL HEARTS,</p>
            <h1 id="hero-title"><span className="hero-script">Anh Vũ <i>&</i> Tú Uyên</span></h1>
            <p className="hero-subtitle">invite you to celebrate their wedding</p>
            <div className="hero-rule"><span /></div>
            <p className="hero-date">{dateLong}</p>
            <p className="hero-location">SAVE THE DATE · {dateShort}</p>
          </div>
          <BotanicalEngraving className="hero-botanical botanical-left" />
          <BotanicalEngraving className="hero-botanical botanical-right" />
          <span className="hero-corner corner-tl" /><span className="hero-corner corner-tr" />
          <span className="hero-corner corner-bl" /><span className="hero-corner corner-br" />
        </div>
        <a className="scroll-cue" href="#invitation"><span>SCROLL TO EXPLORE</span><ArrowDown size={14} strokeWidth={1.4} /></a>
      </section>

      <section className="invitation-section section-shell" id="invitation">
        <div className="section-eyebrow reveal"><span>01</span><span className="eyebrow-line" /><span>THE INVITATION</span></div>
        <div className="invitation-copy reveal">
          <p className="small-caps">A NOTE FROM THE COUPLE</p>
          <h2>A day made more<br /><em>meaningful by you.</em></h2>
          <p className="body-copy">We would be delighted to have you with us as we begin this new chapter. Your presence would mean more than words can say, and we look forward to sharing this special day together.</p>
          <div className="signature">With love, <span>Vũ & Tú Uyên</span></div>
        </div>
        <div className="invitation-ornament" aria-hidden="true"><span /><span /><span /></div>
      </section>

      <section className="photo-interlude section-shell" aria-label="A glimpse of the celebration">
        <div className="photo-interlude-heading reveal">
          <p className="small-caps">A MOMENT, A MEMORY</p>
          <h2>Gathered in<br /><em>good company.</em></h2>
          <p className="photo-caption">A celebration of the people, places and little moments that make a day unforgettable.</p>
        </div>
        <div className="photo-composition reveal">
          <figure className="photo-large">
            <img src="https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1500&q=85" alt="An intimate wedding celebration surrounded by flowers" loading="lazy" />
            <figcaption>THE DAY WE BEGIN</figcaption>
          </figure>
          <figure className="photo-small">
            <img src="https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=900&q=85" alt="Soft white flowers in natural light" loading="lazy" />
            <figcaption>IN EVERY LITTLE DETAIL</figcaption>
          </figure>
          <span className="photo-seal" aria-hidden="true">V <i>&</i> U</span>
        </div>
      </section>

      <section className="details-section section-shell" id="details">
        <div className="section-eyebrow reveal"><span>02</span><span className="eyebrow-line" /><span>THE CELEBRATION</span></div>
        <div className="details-heading reveal"><p className="small-caps">THE DAY WE HAVE BEEN WAITING FOR</p><h2>Our day,<br /><em>together.</em></h2></div>
        <div className="details-panel reveal">
          <div className="date-panel">
            <span className="date-month">JULY</span>
            <strong>{String(weddingConfig.date.day).padStart(2, "0")}</strong>
            <span className="date-year">{weddingConfig.date.year}</span>
            <span className="date-weekday">{new Intl.DateTimeFormat("en-US", { weekday: "long" }).format(date)}</span>
          </div>
          <div className="event-information">
            <div className="event-detail"><CalendarDays size={18} /><div><span>DATE</span><p>{dateLong}</p></div></div>
            <div className="event-detail"><Clock3 size={18} /><div><span>TIME</span><p>Details to follow</p></div></div>
            <div className="event-detail"><MapPin size={18} /><div><span>VENUE</span><p>Venue to be announced</p></div></div>
            <p className="details-note">Further celebration details will be shared soon.</p>
          </div>
          <div className="panel-side-note">A DAY TO REMEMBER<br /><span>23 — 07 — 2027</span></div>
        </div>
        <div className="countdown-wrap reveal">
          <p className="small-caps">COUNTING DOWN TO OUR DAY</p>
          <div className="countdown">
            <CountdownUnit value={countdown.days} label="DAYS" />
            <span className="countdown-separator">:</span>
            <CountdownUnit value={countdown.hours} label="HOURS" />
            <span className="countdown-separator">:</span>
            <CountdownUnit value={countdown.minutes} label="MINUTES" />
            <span className="countdown-separator">:</span>
            <CountdownUnit value={countdown.seconds} label="SECONDS" />
          </div>
        </div>
      </section>

      <section className="attire-section section-shell" id="attire">
        <div className="attire-copy reveal">
          <div className="section-eyebrow"><span>03</span><span className="eyebrow-line" /><span>WHAT TO WEAR</span></div>
          <p className="small-caps">DRESS WITH EASE</p>
          <h2>A little guide<br /><em>to what to wear.</em></h2>
          <p className="body-copy">We invite you to dress in soft, understated colours that feel at home in the celebration. Choose a shade that feels like you.</p>
          <span className="attire-footnote">BURGUNDY · IVORY · CHAMPAGNE · SAGE</span>
        </div>
        <div className="attire-art reveal" aria-label="Wedding dress code palette in burgundy, ivory, champagne and sage">
          <div className="fabric-swatch swatch-ivory"><span>IVORY</span></div>
          <div className="fabric-swatch swatch-mist"><span>CHAMPAGNE</span></div>
          <div className="fabric-swatch swatch-blue"><span>BURGUNDY</span></div>
          <div className="fabric-swatch swatch-sage"><span>SAGE</span></div>
          <p className="palette-caption">A PALETTE FOR OUR CELEBRATION</p>
        </div>
      </section>

      <section className="rsvp-section section-shell" id="rsvp">
        <div className="rsvp-copy reveal">
          <div className="section-eyebrow"><span>04</span><span className="eyebrow-line" /><span>RESPONSE</span></div>
          <p className="small-caps">KINDLY REPLY</p>
          <h2 className="rsvp-title"><span>Will you</span><em>join us?</em></h2>
          <p className="body-copy">It would mean so much to have you there. Kindly let us know if you can celebrate this day with us.</p>
          <p className="reply-by">WE LOOK FORWARD TO HEARING FROM YOU.</p>
        </div>
        <form className="elegant-form reveal" onSubmit={handleRsvp}>
          <label htmlFor="rsvp-name">YOUR NAME <span>*</span></label>
          <input id="rsvp-name" value={fullName} onChange={(event) => setFullName(event.target.value)} placeholder="Full name" required maxLength={120} />
          <fieldset>
            <legend>WILL YOU BE ATTENDING? <span>*</span></legend>
            <div className="attendance-options">
              <button type="button" aria-pressed={attending} className={attending ? "attendance-choice active" : "attendance-choice"} onClick={() => setAttending(true)}><span className="radio-mark" /> JOYFULLY ACCEPT</button>
              <button type="button" aria-pressed={!attending} className={!attending ? "attendance-choice active" : "attendance-choice"} onClick={() => setAttending(false)}><span className="radio-mark" /> REGRETFULLY DECLINE</button>
            </div>
          </fieldset>
          {attending && <div className="form-field"><label htmlFor="guest-count">NUMBER OF GUESTS <span>*</span></label><select id="guest-count" value={guestCount} onChange={(event) => setGuestCount(Number(event.target.value))}>{Array.from({ length: weddingConfig.rsvp.maxGuests }, (_, index) => index + 1).map((number) => <option key={number} value={number}>{number} {number === 1 ? "guest" : "guests"}</option>)}</select></div>}
          <label htmlFor="rsvp-note">A NOTE FOR THE COUPLE <small>OPTIONAL</small></label>
          <textarea id="rsvp-note" value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Share a note with us..." rows={3} maxLength={1000} />
          <button className="form-submit" type="submit" disabled={rsvpMutation.isPending}>{rsvpMutation.isPending ? "SENDING..." : "SEND RESPONSE"} <ArrowUpRight size={16} /></button>
          {rsvpMessage && <p className={rsvpMutation.data?.ok ? "form-message success" : "form-message"} role="status">{rsvpMutation.data?.ok && <Check size={15} />} {rsvpMessage}</p>}
          <p className="form-note">Your response will be shared privately with the couple.</p>
        </form>
      </section>

      <section className="guestbook-section section-shell" id="guestbook">
        <div className="guestbook-heading reveal">
          <div className="section-eyebrow"><span>05</span><span className="eyebrow-line" /><span>THE GUESTBOOK</span></div>
          <p className="small-caps">WORDS TO KEEP</p>
          <h2>Leave a little<br /><em>kindness here.</em></h2>
          <p className="body-copy">Your warm wishes will be treasured long after the day has passed. Leave a note for Vũ & Tú Uyên.</p>
        </div>
        <div className="guestbook-form-wrap reveal">
          <form className="elegant-form guestbook-form" onSubmit={handleWish}>
            <label htmlFor="wish-name">YOUR NAME <span>*</span></label>
            <input id="wish-name" value={guestName} onChange={(event) => setGuestName(event.target.value)} placeholder="Full name" required maxLength={120} />
            <label htmlFor="wish-message">YOUR MESSAGE <span>*</span></label>
            <textarea id="wish-message" value={wish} onChange={(event) => setWish(event.target.value)} placeholder="Write your wishes..." rows={4} required maxLength={600} />
            <button className="form-submit" type="submit" disabled={wishMutation.isPending}>{wishMutation.isPending ? "SENDING..." : "LEAVE A WISH"} <Send size={15} /></button>
            {wishMessage && <p className={wishMutation.data?.ok ? "form-message success" : "form-message"} role="status">{wishMutation.data?.ok && <Check size={15} />} {wishMessage}</p>}
          </form>
        </div>
        <div className="guestbook-wall reveal">
          <div className="wall-heading"><span>NOTES FROM OUR GUESTS</span><span>{String(guestbook.length).padStart(2, "0")} MESSAGES</span></div>
          {guestbookQuery.isLoading ? <p className="wall-empty">Gathering your kind words...</p> : guestbookQuery.isError ? <p className="wall-empty">Messages are unavailable at the moment.</p> : guestbook.length === 0 ? <p className="wall-empty">The first note could be yours.</p> : <div className="message-grid">{guestbook.map((entry) => <article className="message-card" key={entry.id}><span className="message-mark">“</span><p>{entry.message}</p><span className="message-author">— {entry.guest_name}</span></article>)}</div>}
        </div>
      </section>

      <footer className="site-footer">
        <div className="footer-monogram">V <i>&</i> U</div>
        <p className="footer-names">Vũ <i>&</i> Tú Uyên</p>
        <p className="footer-line">WITH LOVE, AND THE PROMISE OF FOREVER.</p>
        <span className="footer-date">{dateShort}</span>
        <a href="#top" className="back-to-top">BACK TO TOP ↑</a>
        <div className="footer-bottom"><span>MADE WITH LOVE</span><span>23 JULY 2027</span><span>WE HOPE TO SEE YOU THERE</span></div>
      </footer>
    </main>
  );
}

function CountdownUnit({ value, label }: { value: string; label: string }) {
  return <div className="countdown-unit"><strong>{value}</strong><span>{label}</span></div>;
}

function BotanicalEngraving({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 300 520" fill="none" aria-hidden="true">
      <g stroke="currentColor" strokeWidth="1.15" strokeLinecap="round" strokeLinejoin="round">
        <path d="M145 500C151 417 132 354 143 281C154 211 196 158 211 66" />
        <path d="M144 350C103 314 69 269 53 208C98 229 132 274 144 350Z" />
        <path d="M150 300C194 275 228 233 242 180C199 193 164 234 150 300Z" />
        <path d="M144 424C102 395 76 361 66 319C107 337 133 372 144 424Z" />
        <path d="M149 240C116 207 102 168 108 126C140 154 153 193 149 240Z" />
        <path d="M145 350C124 312 101 266 53 208M150 300C176 261 211 216 242 180M144 424C119 387 92 350 66 319M149 240C133 200 116 162 108 126" />
        <path d="M211 66C195 45 194 22 210 8C229 28 228 49 211 66Z" />
        <path d="M211 66C232 48 254 46 269 61C250 80 229 81 211 66Z" />
        <path d="M211 66C191 81 170 81 155 65C173 47 193 47 211 66Z" />
        <path d="M211 66C225 86 223 108 207 123C188 104 190 84 211 66Z" />
        <path d="M211 66C197 44 178 38 160 48C171 71 190 78 211 66Z" />
        <path d="M211 66C229 68 241 83 240 101C217 101 205 87 211 66Z" />
        <path d="M211 66C204 54 205 42 211 32" />
        <path d="M52 208C38 188 29 164 31 139M242 180C259 160 271 139 276 115M66 319C43 310 24 294 12 272" />
      </g>
      <g fill="currentColor" opacity=".7"><circle cx="211" cy="66" r="3.5" /><circle cx="31" cy="139" r="2" /><circle cx="276" cy="115" r="2" /></g>
    </svg>
  );
}
