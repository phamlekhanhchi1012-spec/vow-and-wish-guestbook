import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowDown, ArrowUpRight, CalendarDays, Check, Clock3, Heart, MapPin, Send, Sparkles } from "lucide-react";
import { getWeddingGuestbook, submitGuestbookWish, submitWeddingRsvp } from "@/lib/wedding.functions";
import { weddingConfig } from "@/lib/wedding-config";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "Vũ & Tú Uyên — 23.07.2027" },
    { name: "description", content: "Một lời mời nhỏ, cho ngày vui thật lớn. Cùng Vũ & Tú Uyên đón ngày 23.07.2027." },
    { property: "og:title", content: "Vũ & Tú Uyên — 23.07.2027" },
    { property: "og:description", content: "Save the date · 23.07.2027" },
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

  const guestbookQuery = useQuery({ queryKey: ["wedding-guestbook"], queryFn: () => getWeddingGuestbook() });
  const rsvpMutation = useMutation({
    mutationFn: (values: RsvpValues) => submitWeddingRsvp({ data: values }),
    onSuccess: (result) => {
      if (result.ok) { setRsvpMessage("Cảm ơn bạn. Vũ & Tú Uyên đã nhận được phản hồi của bạn!"); setFullName(""); setNotes(""); }
      else setRsvpMessage(result.message);
    },
    onError: () => setRsvpMessage("Chưa gửi được phản hồi. Bạn thử lại sau một chút nhé."),
  });
  const wishMutation = useMutation({
    mutationFn: (values: WishValues) => submitGuestbookWish({ data: values }),
    onSuccess: async (result) => {
      if (result.ok) {
        setWishMessage("Lời chúc đã được gửi. Cảm ơn bạn thật nhiều!");
        setGuestName(""); setWish("");
        await queryClient.invalidateQueries({ queryKey: ["wedding-guestbook"] });
      } else setWishMessage(result.message);
    },
    onError: () => setWishMessage("Chưa gửi được lời chúc. Bạn thử lại nhé."),
  });

  useEffect(() => {
    document.documentElement.classList.add("has-reveal");
    const nodes = Array.from(document.querySelectorAll<HTMLElement>(".reveal"));
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { entry.target.classList.add("is-visible"); observer.unobserve(entry.target); }
      });
    }, { threshold: 0.14, rootMargin: "0px 0px -40px 0px" });
    nodes.forEach((node) => observer.observe(node));
    return () => { observer.disconnect(); document.documentElement.classList.remove("has-reveal"); };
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
    event.preventDefault(); setRsvpMessage("");
    rsvpMutation.mutate({ fullName, attending, guestCount: attending ? guestCount : 1, notes, website: "" });
  };
  const handleWish = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setWishMessage("");
    wishMutation.mutate({ guestName, message: wish, website: "" });
  };
  const guestbook = guestbookQuery.data ?? [];

  return (
    <main className="wedding-site" onMouseMove={(event) => {
      const rect = event.currentTarget.getBoundingClientRect();
      event.currentTarget.style.setProperty("--pointer-x", (event.clientX - rect.left) + "px");
      event.currentTarget.style.setProperty("--pointer-y", (event.clientY - rect.top) + "px");
    }}>
      <div className="ambient-light" aria-hidden="true" />
      <header className="site-header">
        <a className="wordmark" href="#top" aria-label="Vũ và Tú Uyên, về đầu trang">V<span>&</span>U.</a>
        <nav aria-label="Điều hướng chính">
          <a href="#story">OUR STORY</a><a href="#celebration">THE DAY</a><a href="#dresscode">DRESS CODE</a><a href="#rsvp">RSVP <ArrowUpRight size={13} /></a>
        </nav>
        <span className="header-date">23 — 07 — 27</span>
      </header>

      <section className="hero" id="top">
        <div className="hero-copy">
          <p className="eyebrow"><span className="eyebrow-line" /> THE WEDDING OF <span className="eyebrow-line" /></p>
          <h1><span>VŨ</span><i>&</i><span>TÚ UYÊN</span></h1>
          <div className="hero-bottomline"><p>Một ngày để nhớ.<br />Một lời hẹn để thương.</p><p className="hero-date">23<span>.</span>07<span>.</span>2027</p></div>
          <a className="text-link" href="#story">SCROLL TO DISCOVER <ArrowDown size={15} /></a>
        </div>
        <div className="hero-bouquet-wrap">
          <div className="bouquet-note">A little wild<br />a little in love.</div>
          <BouquetArtwork />
          <span className="bouquet-caption">FLOWERS FOR OUR DAY · Nº 01</span>
        </div>
        <div className="hero-index">01 / 09</div>
      </section>

      <section className="intro-strip">
        <span>PLEASE SAVE THE DATE</span>
        <p>We found our favourite person.<br /><em>Now we get to celebrate.</em></p>
        <span>HO CHI MINH CITY · VIETNAM</span>
      </section>

      <section className="story-section section-pad" id="story">
        <div className="section-kicker reveal"><span>01</span><span>THE STORY SO FAR</span><span className="kicker-rule" /></div>
        <div className="story-heading reveal">
          <p className="serif-overline">A DAY IN OUR STORY</p>
          <h2>Not a perfect story.<br /><em>Just our favourite one.</em></h2>
          <p className="section-intro">Có những điều bắt đầu thật tình cờ, rồi trở thành điều mình muốn giữ gìn thật lâu. Và hôm nay, tụi mình muốn chia sẻ niềm vui ấy cùng bạn.</p>
        </div>
        <div className="story-collage">
          <div className="story-photo story-photo-one reveal"><CartoonPortrait variant="wave" /><span>CHAPTER 01 — THE BEGINNING</span></div>
          <div className="story-note reveal"><span className="note-star">✳</span><p>“The best things<br />happen when you<br /><em>least expect them.</em>”</p><span>— A NOTE TO US</span></div>
          <div className="story-photo story-photo-two reveal"><CartoonPortrait variant="flowers" /><span>CHAPTER 02 — THE YES</span></div>
        </div>
      </section>

      <section className="couple-section">
        <div className="couple-topline"><span>MEET THE TWO</span><span>EST. WITH LOVE</span></div>
        <div className="couple-grid">
          <article className="person-card reveal">
            <div className="person-portrait"><CartoonPortrait variant="wave" /></div>
            <div className="person-meta"><span>THE GROOM</span><span>01 / 02</span></div>
            <h3>Vũ<span>.</span></h3><p>Người sẽ luôn đứng về cùng một phía — phía của tụi mình.</p>
          </article>
          <div className="couple-center reveal"><span className="center-asterisk">✳</span><p>two people,<br /><em>one little universe.</em></p><span className="center-date">23.07.2027</span></div>
          <article className="person-card person-card-right reveal">
            <div className="person-portrait"><CartoonPortrait variant="flowers" /></div>
            <div className="person-meta"><span>THE BRIDE</span><span>02 / 02</span></div>
            <h3>Tú Uyên<span>.</span></h3><p>Người khiến những ngày bình thường cũng có điều để mong chờ.</p>
          </article>
        </div>
      </section>

      <section className="moment-section section-pad">
        <div className="moment-art reveal"><div className="moment-stamp">THE<br />MOMENT<br /><span>♥</span></div><div className="moment-illustration"><CartoonPortrait variant="together" /></div><span className="moment-side-note">A MEMORY IN THE MAKING</span></div>
        <div className="moment-copy reveal"><p className="serif-overline">02 — THE MOMENT</p><h2>Here’s to the<br /><em>next chapter.</em></h2><p>Ngày vui sẽ trọn vẹn hơn khi có những người tụi mình yêu quý ở bên. Cảm ơn bạn đã là một phần trong câu chuyện này.</p><a className="text-link dark-link" href="#rsvp">SAVE YOUR SEAT <ArrowUpRight size={15} /></a></div>
      </section>

      <section className="celebration-section section-pad" id="celebration">
        <div className="section-kicker reveal"><span>03</span><span>THE CELEBRATION</span><span className="kicker-rule" /></div>
        <div className="celebration-heading reveal"><p className="serif-overline">MARK YOUR CALENDAR</p><h2>One day.<br /><em>All our people.</em></h2></div>
        <div className="celebration-card reveal">
          <div className="celebration-date"><span>JULY</span><strong>23</strong><span>FRIDAY · 2027</span></div>
          <div className="celebration-details">
            <div className="detail-row"><CalendarDays size={18} /><div><span>WHEN</span><p>Friday, 23 July 2027</p></div></div>
            <div className="detail-row"><Clock3 size={18} /><div><span>TIME</span><p>Thời gian sẽ được cập nhật</p></div></div>
            <div className="detail-row"><MapPin size={18} /><div><span>WHERE</span><p>Địa điểm sẽ được cập nhật</p></div></div>
            <p className="detail-footnote">Thông tin chi tiết về buổi tiệc sẽ được gửi đến bạn sớm.</p>
          </div>
          <div className="celebration-side">COME AS YOU ARE.<br /><em>LEAVE WITH A MEMORY.</em></div>
        </div>
        <div className="countdown-block reveal"><p>COUNTING DOWN TO OUR DAY</p><div className="countdown"><CountdownUnit value={countdown.days} label="DAYS" /><span>:</span><CountdownUnit value={countdown.hours} label="HOURS" /><span>:</span><CountdownUnit value={countdown.minutes} label="MINUTES" /><span>:</span><CountdownUnit value={countdown.seconds} label="SECONDS" /></div></div>
      </section>

      <section className="dress-section section-pad" id="dresscode">
        <div className="dress-copy reveal"><p className="serif-overline">04 — WHAT TO WEAR</p><h2>Come dressed<br /><em>for a good day.</em></h2><p>Dress code và gợi ý trang phục sẽ được cập nhật. Tụi mình chỉ mong bạn cảm thấy thoải mái và vui vẻ trong ngày hôm ấy.</p><span className="dress-note"><Sparkles size={15} /> A LITTLE NOTE, WITH LOVE</span></div>
        <div className="dress-palette reveal"><div className="palette-swatch swatch-ivory"><span>01</span></div><div className="palette-swatch swatch-sand"><span>02</span></div><div className="palette-swatch swatch-rose"><span>03</span></div><div className="palette-swatch swatch-olive"><span>04</span></div><p>THE COLOUR STORY <span>COMING SOON</span></p></div>
      </section>

      <section className="rsvp-section section-pad" id="rsvp">
        <div className="rsvp-heading reveal"><p className="serif-overline">05 — THE RSVP</p><h2>Will you be<br /><em>there with us?</em></h2><p>Cho tụi mình biết bạn có thể đến chung vui không nhé. Hẹn gặp bạn!</p><div className="rsvp-flower-mark">✳</div></div>
        <form className="editorial-form reveal" onSubmit={handleRsvp}>
          <label className="field-label" htmlFor="rsvp-name">YOUR NAME <span>*</span></label>
          <input id="rsvp-name" value={fullName} onChange={(event) => setFullName(event.target.value)} placeholder="Tên của bạn" required maxLength={120} />
          <span className="field-label">WILL YOU JOIN US? <span>*</span></span>
          <div className="choice-row">
            <button type="button" className={attending ? "choice-button selected" : "choice-button"} onClick={() => setAttending(true)}><span className="choice-dot" /> YES, I'LL BE THERE</button>
            <button type="button" className={!attending ? "choice-button selected" : "choice-button"} onClick={() => setAttending(false)}><span className="choice-dot" /> SORRY, CAN'T MAKE IT</button>
          </div>
          {attending && <div className="form-field"><label className="field-label" htmlFor="guest-count">NUMBER OF GUESTS <span>*</span></label><select id="guest-count" value={guestCount} onChange={(event) => setGuestCount(Number(event.target.value))}>{Array.from({ length: weddingConfig.rsvp.maxGuests }, (_, index) => index + 1).map((number) => <option key={number} value={number}>{number} {number === 1 ? "guest" : "guests"}</option>)}</select></div>}
          <label className="field-label" htmlFor="rsvp-note">A NOTE FOR US <span className="optional">(OPTIONAL)</span></label>
          <textarea id="rsvp-note" value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Có điều gì muốn nhắn gửi tụi mình..." rows={3} maxLength={1000} />
          <button className="submit-button" type="submit" disabled={rsvpMutation.isPending}>{rsvpMutation.isPending ? "SENDING..." : "SEND RSVP"} <ArrowUpRight size={17} /></button>
          {rsvpMessage && <p className={rsvpMutation.data?.ok ? "form-feedback success" : "form-feedback"} role="status">{rsvpMutation.data?.ok && <Check size={16} />} {rsvpMessage}</p>}
          <p className="form-privacy">Your response is sent privately to the couple.</p>
        </form>
      </section>

      <section className="guestbook-section section-pad" id="guestbook">
        <div className="guestbook-intro reveal"><p className="serif-overline">06 — WORDS TO KEEP</p><h2>Leave a little<br /><em>love note.</em></h2><p>Một lời chúc nhỏ của bạn sẽ trở thành một phần thật đẹp trong ngày vui của tụi mình.</p><span className="guestbook-scribble">with love, always ♡</span></div>
        <div className="guestbook-form-wrap reveal">
          <form className="editorial-form wish-form" onSubmit={handleWish}>
            <label className="field-label" htmlFor="wish-name">YOUR NAME <span>*</span></label><input id="wish-name" value={guestName} onChange={(event) => setGuestName(event.target.value)} placeholder="Tên của bạn" required maxLength={120} />
            <label className="field-label" htmlFor="wish-message">YOUR WISH <span>*</span></label><textarea id="wish-message" value={wish} onChange={(event) => setWish(event.target.value)} placeholder="Viết lời chúc cho Vũ & Tú Uyên..." rows={4} required maxLength={600} />
            <button className="submit-button" type="submit" disabled={wishMutation.isPending}>{wishMutation.isPending ? "SENDING..." : "SEND YOUR WISH"} <Send size={16} /></button>
            {wishMessage && <p className={wishMutation.data?.ok ? "form-feedback success" : "form-feedback"} role="status">{wishMutation.data?.ok && <Check size={16} />} {wishMessage}</p>}
          </form>
        </div>
        <div className="wish-wall reveal">
          <div className="wish-wall-head"><span>THE WISH WALL</span><span>{String(guestbook.length).padStart(2, "0")} NOTES</span></div>
          {guestbookQuery.isLoading ? <p className="wall-empty">Đang tải những lời chúc...</p> : guestbookQuery.isError ? <p className="wall-empty">Chưa thể tải lời chúc lúc này.</p> : guestbook.length === 0 ? <p className="wall-empty">Lời chúc đầu tiên sẽ bắt đầu từ bạn. ♡</p> : <div className="wish-grid">{guestbook.map((entry) => <article className="wish-card" key={entry.id}><span className="wish-quote">“</span><p>{entry.message}</p><span className="wish-author">— {entry.guest_name}</span></article>)}</div>}
        </div>
      </section>

      <footer className="site-footer">
        <div className="footer-top"><span>THE BEGINNING OF FOREVER</span><Heart size={18} strokeWidth={1.3} /><span>23.07.2027</span></div>
        <p className="footer-title">VŨ <i>&</i> TÚ UYÊN</p><p className="footer-closing">AND SO, THE STORY CONTINUES.</p>
        <a className="back-top" href="#top">BACK TO TOP ↑</a>
        <div className="footer-bottom"><span>MADE WITH LOVE</span><span>© VŨ & TÚ UYÊN · 2027</span><span>SEE YOU THERE ♡</span></div>
      </footer>
    </main>
  );
}

function CountdownUnit({ value, label }: { value: string; label: string }) {
  return <div className="countdown-unit"><strong>{value}</strong><span>{label}</span></div>;
}

function CartoonPortrait({ variant }: { variant: "wave" | "flowers" | "together" }) {
  return (
    <svg className={"cartoon-art cartoon-" + variant} viewBox="0 0 360 390" role="img" aria-label="Minh hoạ nhân vật hoạt hình vui nhộn">
      <ellipse cx="180" cy="354" rx="112" ry="17" fill="#b5a99b" opacity=".35" />
      <path d="M93 345c5-78 27-120 87-120s83 42 87 120" fill="#4c5147" />
      <path d="M130 241c11 25 29 37 50 37s39-12 50-37l20 104H110z" fill="#f0ece2" />
      <path d="M163 276l17 24 17-24 13 69h-60z" fill="#a67d72" />
      <path d="M125 132c0-69 25-102 57-102 38 0 61 37 58 102l-5 69c-3 43-25 71-53 71s-51-28-54-71z" fill="#dba47d" />
      <path d="M121 126c-7-52 13-104 61-107 42-3 68 38 62 98-14-7-25-21-30-40-20 24-51 37-93 38z" fill="#342b28" />
      <path d="M121 121c-16-10-19 16-7 30 4 5 9 8 14 8m115-38c16-10 19 16 7 30-4 5-9 8-14 8" fill="#dba47d" />
      <ellipse cx="153" cy="151" rx="5" ry="7" fill="#332925" /><ellipse cx="207" cy="151" rx="5" ry="7" fill="#332925" />
      <path d="M168 177q12 10 24 0" fill="none" stroke="#8e4e47" strokeWidth="4" strokeLinecap="round" />
      <ellipse cx="139" cy="174" rx="13" ry="7" fill="#d77e75" opacity=".45" /><ellipse cx="221" cy="174" rx="13" ry="7" fill="#d77e75" opacity=".45" />
      <path d="M126 224q54 24 108 0" fill="none" stroke="#bd8668" strokeWidth="5" strokeLinecap="round" />
      <path d="M109 269c-36 6-54 34-57 72 26 10 51 4 70-14m129-58c36 6 54 34 57 72-26 10-51 4-70-14" fill="none" stroke="#dba47d" strokeWidth="25" strokeLinecap="round" />
      {variant === "wave" && <path d="M253 284q48-45 44-82" fill="none" stroke="#dba47d" strokeWidth="18" strokeLinecap="round" />}
      {variant === "flowers" && <g transform="translate(245 180)"><path d="M0 80q-4-52 24-82" stroke="#64775d" strokeWidth="6" fill="none"/><g fill="#b77b80"><ellipse cx="24" cy="-8" rx="12" ry="23"/><ellipse cx="24" cy="-8" rx="12" ry="23" transform="rotate(72 24 -8)"/><ellipse cx="24" cy="-8" rx="12" ry="23" transform="rotate(144 24 -8)"/><ellipse cx="24" cy="-8" rx="12" ry="23" transform="rotate(216 24 -8)"/><ellipse cx="24" cy="-8" rx="12" ry="23" transform="rotate(288 24 -8)"/></g><circle cx="24" cy="-8" r="8" fill="#d9b978"/></g>}
      {variant === "together" && <g><path d="M82 116q-25-20-38 3" fill="none" stroke="#dba47d" strokeWidth="12" strokeLinecap="round"/><path d="M276 116q25-20 38 3" fill="none" stroke="#dba47d" strokeWidth="12" strokeLinecap="round"/><path d="M162 91q18-22 36 0" fill="none" stroke="#8e4e47" strokeWidth="4" strokeLinecap="round"/></g>}
      <path d="M90 354h180" stroke="#6e6a5d" strokeWidth="2" opacity=".3" />
    </svg>
  );
}

function BouquetArtwork() {
  return (
    <svg className="bouquet-art" viewBox="0 0 560 650" role="img" aria-label="Bó hoa cưới với hoa và lá đang lay nhẹ trong gió">
      <defs>
        <linearGradient id="paper" x1="0" x2="1" y1="0" y2="1"><stop stopColor="#eee8dc"/><stop offset="1" stopColor="#c9bcae"/></linearGradient>
        <linearGradient id="leaf" x1="0" x2="1" y1="0" y2="1"><stop stopColor="#78836a"/><stop offset="1" stopColor="#3f5145"/></linearGradient>
      </defs>
      <g className="bouquet-stems" fill="none" stroke="#52644d" strokeWidth="5" strokeLinecap="round"><path d="M279 580Q240 390 132 190"/><path d="M281 580Q284 370 278 118"/><path d="M285 580Q345 380 431 205"/><path d="M280 580Q185 405 82 295"/><path d="M285 580Q380 420 492 315"/><path d="M280 580Q270 385 196 245"/></g>
      <g className="bouquet-leaves">
        <path d="M180 430Q85 405 91 332Q164 340 180 430" fill="url(#leaf)"/><path d="M180 430Q120 381 91 332" fill="none" stroke="#a8ad91" strokeWidth="2"/>
        <path d="M357 420Q440 375 446 303Q374 327 357 420" fill="url(#leaf)"/><path d="M357 420Q408 352 446 303" fill="none" stroke="#a8ad91" strokeWidth="2"/>
        <path d="M222 360Q133 319 151 248Q218 271 222 360" fill="#879077"/><path d="M222 360Q188 298 151 248" fill="none" stroke="#c0bda6" strokeWidth="2"/>
        <path d="M324 350Q390 291 372 224Q314 263 324 350" fill="#65755f"/><path d="M324 350Q349 275 372 224" fill="none" stroke="#c0bda6" strokeWidth="2"/>
        <path d="M264 450Q201 404 218 351Q273 378 264 450" fill="#9a9d7f"/><path d="M300 470Q355 412 345 365Q294 390 300 470" fill="#6c7a62"/>
      </g>
      <g className="flower flower-a" transform="translate(128 188)"><g fill="#b77e83"><ellipse cy="-31" rx="22" ry="42"/><ellipse cy="-31" rx="22" ry="42" transform="rotate(72)"/><ellipse cy="-31" rx="22" ry="42" transform="rotate(144)"/><ellipse cy="-31" rx="22" ry="42" transform="rotate(216)"/><ellipse cy="-31" rx="22" ry="42" transform="rotate(288)"/></g><circle r="17" fill="#d8b879"/><circle r="7" fill="#9e7558"/></g>
      <g className="flower flower-b" transform="translate(278 116)"><g fill="#eee4d2"><ellipse cy="-30" rx="20" ry="40"/><ellipse cy="-30" rx="20" ry="40" transform="rotate(60)"/><ellipse cy="-30" rx="20" ry="40" transform="rotate(120)"/><ellipse cy="-30" rx="20" ry="40" transform="rotate(180)"/><ellipse cy="-30" rx="20" ry="40" transform="rotate(240)"/><ellipse cy="-30" rx="20" ry="40" transform="rotate(300)"/></g><circle r="15" fill="#c9a15e"/></g>
      <g className="flower flower-c" transform="translate(431 205)"><g fill="#c88d91"><ellipse cy="-29" rx="19" ry="37"/><ellipse cy="-29" rx="19" ry="37" transform="rotate(72)"/><ellipse cy="-29" rx="19" ry="37" transform="rotate(144)"/><ellipse cy="-29" rx="19" ry="37" transform="rotate(216)"/><ellipse cy="-29" rx="19" ry="37" transform="rotate(288)"/></g><circle r="14" fill="#e1c38a"/></g>
      <g className="flower flower-d" transform="translate(82 295)"><g fill="#d7c9b8"><ellipse cy="-23" rx="15" ry="30"/><ellipse cy="-23" rx="15" ry="30" transform="rotate(72)"/><ellipse cy="-23" rx="15" ry="30" transform="rotate(144)"/><ellipse cy="-23" rx="15" ry="30" transform="rotate(216)"/><ellipse cy="-23" rx="15" ry="30" transform="rotate(288)"/></g><circle r="12" fill="#c5a16b"/></g>
      <g className="flower flower-e" transform="translate(492 315)"><g fill="#e6d7d1"><ellipse cy="-22" rx="14" ry="28"/><ellipse cy="-22" rx="14" ry="28" transform="rotate(72)"/><ellipse cy="-22" rx="14" ry="28" transform="rotate(144)"/><ellipse cy="-22" rx="14" ry="28" transform="rotate(216)"/><ellipse cy="-22" rx="14" ry="28" transform="rotate(288)"/></g><circle r="11" fill="#caa56b"/></g>
      <g className="flower flower-f" transform="translate(196 245)"><g fill="#9f7479"><ellipse cy="-20" rx="14" ry="28"/><ellipse cy="-20" rx="14" ry="28" transform="rotate(72)"/><ellipse cy="-20" rx="14" ry="28" transform="rotate(144)"/><ellipse cy="-20" rx="14" ry="28" transform="rotate(216)"/><ellipse cy="-20" rx="14" ry="28" transform="rotate(288)"/></g><circle r="10" fill="#d6b16e"/></g>
      <g className="bouquet-paper"><path d="M135 340Q278 420 430 340L342 615Q280 642 220 615Z" fill="url(#paper)" opacity=".85"/><path d="M135 340Q278 420 430 340L342 615Q280 642 220 615Z" fill="none" stroke="#b5a89a" strokeWidth="2"/><path d="M207 394Q280 440 358 394L310 600Q280 610 250 600Z" fill="#e8dfd3" opacity=".55"/><path d="M236 571q44 35 87 0" fill="none" stroke="#a77e7d" strokeWidth="8" strokeLinecap="round"/></g>
      <g className="floating-petal petal-one"><ellipse cx="55" cy="145" rx="9" ry="17" fill="#c88d91" transform="rotate(-28 55 145)"/></g>
      <g className="floating-petal petal-two"><ellipse cx="480" cy="105" rx="8" ry="15" fill="#eee4d2" transform="rotate(40 480 105)"/></g>
      <g className="floating-petal petal-three"><ellipse cx="470" cy="470" rx="7" ry="13" fill="#b77e83" transform="rotate(55 470 470)"/></g>
    </svg>
  );
}
