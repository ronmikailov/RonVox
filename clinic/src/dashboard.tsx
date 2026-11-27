import { useEffect, useState } from "react";
import { CLINIC, DEMO_CAPTION } from "./content";
import { sessionId } from "./chat";

type Lead = {
  name: string;
  phone: string;
  service: string;
  summary: string;
  status: "booked" | "lead" | "handoff";
  created: number;
  mine: boolean;
  sample: boolean;
};
type Booking = { day: string; date: string; time: string; therapist: string; service: string; name: string; code: string; mine: boolean };
type Handoff = { name: string; reason: string; urgency: string; created: number; mine: boolean };
type Data = { leads: Lead[]; bookings: Booking[]; handoffs: Handoff[]; days: { label: string; count: number }[] };

const STATUS: Record<Lead["status"], string> = { booked: "נקבע תור", lead: "מתעניין", handoff: "לחזור אליו" };

function sample(): Data {
  const now = Date.now();
  const rows: [string, string, Lead["status"], number, string][] = [
    ["נועה לוי", "שיקום ספורט", "booked", 1, "כאב בברך אחרי ריצות ארוכות, רוצה לחזור למרתון באביב."],
    ["אבי כהן", "כאבי גב וצוואר", "booked", 1, "כאב גב תחתון מעבודה מול מחשב, שבועיים."],
    ["שירה מזרחי", "שיקום אחרי ניתוח", "lead", 2, "שלושה שבועות אחרי ניתוח רצועה בברך."],
    ["עומר פרץ", "אבחון ראשון", "booked", 3, "כאב בכתף בהרמת יד מעל הראש, משחק פדל."],
    ["רונית גבאי", "—", "handoff", 3, "שאלה על החזר מביטוח פרטי, ביקשה שיחזרו אליה."],
    ["תומר ביטון", "שיקום ספורט", "lead", 4, "נקע בקרסול בכדורגל לפני חמישה ימים."]
  ];
  return {
    leads: rows.map(([name, service, status, ago, summary]) => ({
      name, service, status, summary, created: now - ago * 86400000, phone: "•••-•••12", mine: false, sample: true
    })),
    bookings: [
      { day: "יום ראשון", date: "", time: "09:00", therapist: "דנה אלמוג", service: "שיקום ספורט", name: "נועה לוי", code: "MN-1000", mine: false },
      { day: "יום שני", date: "", time: "10:00", therapist: "יואב שגיא", service: "כאבי גב וצוואר", name: "אבי כהן", code: "MN-1137", mine: false },
      { day: "יום שלישי", date: "", time: "12:00", therapist: "דנה אלמוג", service: "אבחון ראשון", name: "עומר פרץ", code: "MN-1411", mine: false }
    ],
    handoffs: [{ name: "רונית גבאי", reason: "שאלה על החזר מביטוח פרטי, ביקשה שיחזרו אליה.", urgency: "normal", created: now - 3 * 86400000, mine: false }],
    days: ["א׳", "ב׳", "ג׳", "ד׳", "ה׳", "ו׳", "ש׳"].map((label, i) => ({ label, count: [2, 1, 3, 2, 1, 0, 0][i] }))
  };
}

function ago(ts: number) {
  const m = Math.round((Date.now() - ts) / 60000);
  if (m < 1) return "עכשיו";
  if (m < 60) return `לפני ${m} דק׳`;
  const h = Math.round(m / 60);
  if (h < 24) return `לפני ${h} שע׳`;
  const dd = Math.round(h / 24);
  return dd === 1 ? "אתמול" : `לפני ${dd} ימים`;
}

export function Dashboard() {
  const [data, setData] = useState<Data | null>(null);
  const [live, setLive] = useState<boolean | null>(null);

  useEffect(() => {
    let stop = false;
    const load = async () => {
      try {
        const r = await fetch(`/api/dashboard?session=${encodeURIComponent(sessionId())}`, { cache: "no-store" });
        if (!r.ok) throw new Error(String(r.status));
        const d = (await r.json()) as Data;
        if (!stop) {
          setData(d);
          setLive(true);
        }
      } catch {
        if (!stop) {
          setData((prev) => prev ?? sample());
          setLive(false);
        }
      }
    };
    load();
    const t = setInterval(() => live !== false && load(), 8000);
    return () => {
      stop = true;
      clearInterval(t);
    };
  }, [live]);

  const d = data;
  const week = d ? d.leads.filter((l) => Date.now() - l.created < 7 * 86400000) : [];
  const booked = week.filter((l) => l.status === "booked").length;
  const handoffs = week.filter((l) => l.status === "handoff").length;
  const mine = d ? d.leads.filter((l) => l.mine).length : 0;
  const max = d ? Math.max(1, ...d.days.map((x) => x.count)) : 1;

  return (
    <div className="dash">
      <div className="demo-bar">
        <span className="demo-chip">דמו</span>
        <span>{DEMO_CAPTION}</span>
      </div>
      <header className="dash-top">
        <div className="wrap nav">
          <a className="brand" href="#">
            <b>{CLINIC.name}</b>
            <span>לוח בקרה לבעל הקליניקה</span>
          </a>
          <a href="#" className="nav-links" style={{ display: "flex" }}>
            חזרה לאתר
          </a>
        </div>
      </header>
      <main className="wrap band" style={{ paddingTop: 28 }}>
        {!d ? (
          <p>טוען…</p>
        ) : (
          <>
            <h1>
              השבוע: {week.length} פניות, {booked} תורים נקבעו בלי שאף אחד הרים טלפון
            </h1>
            <p className="sub">
              {live ? "מתעדכן חי מהצ׳אט באתר." : "תצוגה מקדימה עם נתוני דוגמה."} מה שתכתבו בצ׳אט באתר יופיע כאן,
              מסומן כ״שלך״.
            </p>
            <div className="kpis">
              <div className="kpi">
                <span>פניות השבוע</span>
                <b>{week.length}</b>
              </div>
              <div className="kpi">
                <span>תורים שנקבעו בצ׳אט</span>
                <b>{booked}</b>
              </div>
              <div className="kpi hot">
                <span>מחכים לשיחה חוזרת</span>
                <b>{handoffs}</b>
              </div>
              <div className="kpi">
                <span>הפניות שלך מההדגמה</span>
                <b>{mine}</b>
              </div>
            </div>

            <div className="panels">
              <section className="panel">
                <h2>פניות לפי יום</h2>
                <div className="bars" role="img" aria-label="מספר פניות בכל אחד משבעת הימים האחרונים">
                  {d.days.map((x, i) => (
                    <div className="bar" key={i}>
                      <em>{x.count}</em>
                      <span className="track">
                        <i style={{ height: `${Math.max(3, (x.count / max) * 100)}%` }} />
                      </span>
                      {x.label}
                    </div>
                  ))}
                </div>
              </section>
              <section className="panel">
                <h2>התורים הקרובים</h2>
                <ul className="agenda">
                  {d.bookings.slice(0, 6).map((b, i) => (
                    <li key={i} className={b.mine ? "mine" : ""}>
                      <time>{b.time}</time>
                      <div>
                        {b.name}
                        {b.mine && <span className="tag">שלך</span>}
                        <small>
                          {b.day} · {b.service} · {b.therapist}
                        </small>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            </div>

            <section className="panel" style={{ marginTop: 16 }}>
              <h2>כל הפניות מהצ׳אט</h2>
              <table className="stack">
                <thead>
                  <tr>
                    <th>שם</th>
                    <th>טיפול</th>
                    <th>סטטוס</th>
                    <th>מה העוזר רשם</th>
                    <th>מתי</th>
                  </tr>
                </thead>
                <tbody>
                  {d.leads.slice(0, 20).map((l, i) => (
                    <tr key={i} className={l.mine ? "mine" : ""}>
                      <td data-l="שם">
                        {l.name}
                        {l.mine && <span className="tag">שלך</span>}
                      </td>
                      <td data-l="טיפול">{l.service}</td>
                      <td data-l="סטטוס">
                        <span className={`pill ${l.status}`}>{STATUS[l.status]}</span>
                      </td>
                      <td data-l="מה העוזר רשם">{l.summary}</td>
                      <td data-l="מתי" style={{ whiteSpace: "nowrap" }}>
                        {ago(l.created)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="dash-note">
                שמות וטלפונים של מבקרים אחרים בהדגמה מוסתרים, וכל השיחות נמחקות אחרי 24 שעות. השמות בשורות הדוגמה בדיוניים.
              </p>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
