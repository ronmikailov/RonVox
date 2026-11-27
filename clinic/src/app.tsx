import { useEffect, useState } from "react";
import { CLINIC, DEMO_CAPTION } from "./content";
import { Chat } from "./chat";
import { Dashboard } from "./dashboard";

/* Line drawings of the body parts each service treats. */
const ICONS: Record<string, React.ReactNode> = {
  assessment: (
    <svg viewBox="0 0 56 56" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
      <circle cx="28" cy="10" r="5" />
      <path d="M28 15v18M18 22l10 3 10-3M22 50l6-17 6 17" />
      <path d="M44 34a10 10 0 1 1-4-8" strokeDasharray="3 4" />
    </svg>
  ),
  back_neck: (
    <svg viewBox="0 0 56 56" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
      {[8, 15, 22, 29, 36, 43].map((y, i) => (
        <rect key={y} x={22 + (i % 2 ? 1.5 : 0)} y={y} width="12" height="5" rx="2.5" />
      ))}
      <path d="M14 12c4 10 4 22 0 34M42 12c-4 10-4 22 0 34" strokeDasharray="2 4" />
    </svg>
  ),
  sports: (
    <svg viewBox="0 0 56 56" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
      <path d="M22 6c-2 10 0 18 6 22s7 12 4 22" />
      <path d="M34 6c1 8-1 14-4 18" />
      <ellipse cx="29" cy="28" rx="6" ry="4.5" />
      <path d="M12 30h8M36 30h8" strokeDasharray="2 3" />
    </svg>
  ),
  post_op: (
    <svg viewBox="0 0 56 56" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
      <path d="M14 44c6-6 8-14 10-22M24 22c6-6 12-8 18-8" />
      <circle cx="24" cy="22" r="5" />
      <path d="M19 30l10-10M17 26l3 3M27 16l3 3" />
    </svg>
  )
};

function Site() {
  return (
    <>
      <div className="demo-bar">
        <span className="demo-chip">דמו</span>
        <span>{DEMO_CAPTION}</span>
      </div>
      <header className="top">
        <nav className="wrap nav" aria-label="ניווט ראשי">
          <a className="brand" href="#">
            <b>{CLINIC.name}</b>
            <span>פיזיותרפיה ושיקום ספורט · {CLINIC.area}</span>
          </a>
          <div className="nav-links">
            <a href="#services">טיפולים</a>
            <a href="#visit">הביקור הראשון</a>
            <a href="#prices">מחירים</a>
            <a href="#team">הצוות</a>
            <a href="#dashboard">מה בעל העסק רואה</a>
          </div>
        </nav>
      </header>

      <section className="hero">
        <div className="tape one" />
        <div className="tape two" />
        <div className="wrap">
          <h1 className="hero-title">חוזרים לזוז.</h1>
          <div className="hero-grid">
            <div className="hero-copy">
              <p>
                פיזיותרפיה לגב, לברכיים ולכתפיים, ושיקום אחרי פציעת ספורט או ניתוח. העוזר שלנו עונה עכשיו, גם בלילה,
                וקובע לכם תור ישר ביומן.
              </p>
              <div className="facts">
                <span>תור תוך 48 שעות</span>
                <span>תוכנית תרגילים כבר בפגישה הראשונה</span>
                <span>חניה חינם</span>
              </div>
            </div>
            <Chat />
          </div>
        </div>
      </section>

      <section className="band" id="services">
        <div className="wrap">
          <h2>במה אנחנו מטפלים</h2>
          <p className="lede">ארבעה מסלולים, כל אחד עם מטפל שזה התחום שלו. לא בטוחים מה מתאים? מתחילים באבחון.</p>
          <div className="services">
            {CLINIC.services.map((s) => (
              <article className="service" key={s.id}>
                {ICONS[s.id]}
                <h3>{s.name}</h3>
                <p>{s.blurb}</p>
                <span className="price">
                  ₪{s.price} · {s.minutes} דק׳
                </span>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="band visit" id="visit">
        <div className="wrap">
          <h2>מה קורה בפגישה הראשונה</h2>
          <p className="lede">שעה אחת, ויוצאים עם הבנה ברורה ועם תוכנית.</p>
          <ol className="steps">
            {CLINIC.firstVisit.map((s) => (
              <li key={s.title}>
                <b>{s.title}</b>
                <span>{s.text}</span>
              </li>
            ))}
          </ol>
          <p className="bring">מה להביא: {CLINIC.bring}</p>
        </div>
      </section>

      <section className="band" id="prices">
        <div className="wrap split">
          <div>
            <h2>מחירים</h2>
            <table>
              <thead>
                <tr>
                  <th>טיפול</th>
                  <th className="num">משך</th>
                  <th className="num">מחיר</th>
                </tr>
              </thead>
              <tbody>
                {CLINIC.services.map((s) => (
                  <tr key={s.id}>
                    <td>{s.name}</td>
                    <td className="num">{s.minutes} דק׳</td>
                    <td className="num">₪{s.price}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div>
            <h2>ביטוח וביטולים</h2>
            <div className="policy">
              <p>{CLINIC.insurance}</p>
              <p>{CLINIC.cancellation}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="band" id="team" style={{ background: "var(--soft)" }}>
        <div className="wrap split">
          <div>
            <h2>הצוות</h2>
            <div className="team" style={{ gridTemplateColumns: "minmax(0,1fr)" }}>
              {CLINIC.therapists.map((t) => (
                <div className="person" key={t.id}>
                  <div className="mono" aria-hidden="true">
                    {t.initials}
                  </div>
                  <div>
                    <b>{t.name}</b>
                    <span>{t.role}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div>
            <h2>שעות ומיקום</h2>
            <div className="hours">
              {CLINIC.hours.map((h) => (
                <div key={h.days}>
                  <span>{h.days}</span>
                  <span>{h.time}</span>
                </div>
              ))}
            </div>
            <p className="lede" style={{ fontSize: 16 }}>
              {CLINIC.addressNote}. {CLINIC.parking}
            </p>
          </div>
        </div>
      </section>

      <section className="band owner">
        <div className="wrap owner-grid">
          <div>
            <h2>וזה מה שבעל הקליניקה רואה</h2>
            <p className="lede">
              כל פנייה מהצ׳אט נרשמת עם סיכום קצר, כל תור נכנס ליומן, ומי שביקש שיחה חוזרת מסומן. קבעו תור בצ׳אט
              למעלה ותראו אותו מופיע.
            </p>
          </div>
          <a className="btn" href="#dashboard">
            ללוח הבקרה
          </a>
        </div>
      </section>

      <footer>
        <div className="wrap">
          <span>{CLINIC.fullName} · עסק בדיוני</span>
          <span>{DEMO_CAPTION} · נבנה על ידי Ronvox</span>
        </div>
      </footer>
    </>
  );
}

export default function App() {
  const [view, setView] = useState(() => location.hash.replace("#", ""));
  useEffect(() => {
    const on = () => {
      const v = location.hash.replace("#", "");
      setView(v);
      if (v === "dashboard" || v === "") window.scrollTo(0, 0);
    };
    addEventListener("hashchange", on);
    return () => removeEventListener("hashchange", on);
  }, []);
  return view === "dashboard" ? <Dashboard /> : <Site />;
}
