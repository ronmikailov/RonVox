import { useCallback, useEffect, useRef, useState } from "react";
import { useAgent } from "agents/react";
import { useAgentChat } from "@cloudflare/ai-chat/react";
import { getToolName, isToolUIPart, type UIMessage } from "ai";
import { CLINIC } from "./content";

const HE_DAYS = ["ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי", "שבת"];

export function sessionId(): string {
  const make = () => crypto.randomUUID().replace(/-/g, "").slice(0, 20);
  try {
    let s = localStorage.getItem("manof-session");
    if (!s) {
      s = make();
      localStorage.setItem("manof-session", s);
    }
    return s;
  } catch {
    const w = window as unknown as { __sid?: string };
    return (w.__sid ??= make());
  }
}

function slotLabel(slotId: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}:\d{2})_(t\d)$/.exec(slotId);
  if (!m) return { day: slotId, time: "", therapist: "" };
  const wd = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])).getUTCDay();
  return {
    day: `יום ${HE_DAYS[wd]} ${+m[3]}.${+m[2]}`,
    time: m[4],
    therapist: CLINIC.therapists.find((t) => t.id === m[5])?.name ?? ""
  };
}

const serviceName = (id: string) => CLINIC.services.find((s) => s.id === id)?.name ?? id;
const clean = (t: string) => t.replace(/\*\*(.+?)\*\*/g, "$1").replace(/^#+\s/gm, "");

const STARTERS = [
  "אני רוצה לקבוע תור",
  "כמה עולה טיפול?",
  "יש הסדר עם קופות?",
  "כואב לי הגב, מה עושים?",
  "Do you speak English?"
];

function ChatFrame(props: {
  live: boolean;
  onReset?: () => void;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  return (
    <section className="chat" aria-label="צ׳אט עם העוזר של מנוף">
      <div className="chat-head">
        <div className="avatar" aria-hidden="true">מ</div>
        <div>
          <b>העוזר של מנוף</b>
          <small>
            <span className={`dot ${props.live ? "" : "off"}`} />
            {props.live ? "זמין עכשיו · עונה תוך שניות" : "תצוגה מקדימה"}
          </small>
        </div>
        {props.onReset && (
          <button className="chat-reset" onClick={props.onReset} type="button">
            שיחה חדשה
          </button>
        )}
      </div>
      {props.children}
      {props.footer}
    </section>
  );
}

function LiveChat({ onFail }: { onFail: () => void }) {
  const [connected, setConnected] = useState(false);
  const [input, setInput] = useState("");
  const logRef = useRef<HTMLDivElement>(null);
  const everConnected = useRef(false);

  const agent = useAgent({
    agent: "ChatAgent",
    name: sessionId(),
    onOpen: useCallback(() => {
      everConnected.current = true;
      setConnected(true);
    }, []),
    onClose: useCallback(() => setConnected(false), [])
  });

  useEffect(() => {
    const t = setTimeout(() => {
      if (!everConnected.current) onFail();
    }, 6000);
    return () => clearTimeout(t);
  }, [onFail]);

  const { messages, sendMessage, clearHistory, addToolApprovalResponse, status } = useAgentChat({
    agent,
    experimental_throttle: 80
  });
  const busy = status === "streaming" || status === "submitted";

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, busy]);

  const send = (text: string) => {
    const t = text.trim();
    if (!t || busy) return;
    sendMessage({ text: t });
    setInput("");
  };

  return (
    <ChatFrame
      live={connected}
      onReset={messages.length ? () => clearHistory() : undefined}
      footer={
        <>
          {messages.length === 0 && (
            <div className="chips">
              {STARTERS.map((s) => (
                <button key={s} className="chip" type="button" onClick={() => send(s)}>
                  {s}
                </button>
              ))}
            </div>
          )}
          <form
            className="composer"
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
          >
            <input
              id="chat-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="כתבו כאן, למשל: כואבת לי הכתף"
              aria-label="הודעה לעוזר"
              autoComplete="off"
            />
            <button type="submit" disabled={busy || !input.trim()} aria-label="שליחה">
              שלח
            </button>
          </form>
          <p className="privacy">הדגמה לעסק בדיוני. אל תשתפו מידע רפואי רגיש. שיחות נמחקות אחרי 24 שעות.</p>
        </>
      }
    >
      <div className="log" ref={logRef} aria-live="polite">
        <div className="msg bot">
          היי, אני העוזר של מנוף 👋{"\n"}אפשר לשאול אותי על טיפולים, מחירים ושעות, ולקבוע תור כאן בצ׳אט.
        </div>
        {messages.map((m) => (
          <Message key={m.id} message={m} onPick={send} onApprove={addToolApprovalResponse} busy={busy} />
        ))}
        {busy && <div className="typing">העוזר מקליד…</div>}
      </div>
    </ChatFrame>
  );
}

function Message(props: {
  message: UIMessage;
  onPick: (t: string) => void;
  onApprove: (r: { id: string; approved: boolean }) => void;
  busy: boolean;
}) {
  const { message } = props;
  return (
    <>
      {message.parts.map((part, i) => {
        if (part.type === "text") {
          if (!part.text.trim()) return null;
          return (
            <div key={i} className={`msg ${message.role === "user" ? "me" : "bot"}`}>
              {clean(part.text)}
            </div>
          );
        }
        if (!isToolUIPart(part)) return null;
        const name = getToolName(part);
        if (part.state === "input-streaming" || part.state === "input-available") {
          const label =
            name === "check_availability" ? "בודק זמינות ביומן…" : name === "book_appointment" ? "מכין את התור…" : "רגע…";
          return (
            <div key={i} className="typing">
              {label}
            </div>
          );
        }
        if (name === "check_availability" && part.state === "output-available") {
          const out = part.output as { slots?: { slot_id: string; day: string; time: string; therapist: string }[] };
          if (!out?.slots?.length) return null;
          return (
            <div key={i} className="slots">
              {out.slots.slice(0, 4).map((s) => (
                <button
                  key={s.slot_id}
                  type="button"
                  className="slot"
                  disabled={props.busy}
                  onClick={() => props.onPick(`אני רוצה את ${s.day} בשעה ${s.time} אצל ${s.therapist}`)}
                >
                  <b>
                    {s.day} · {s.time}
                  </b>
                  {s.therapist}
                </button>
              ))}
            </div>
          );
        }
        if (name === "book_appointment") {
          const inp = part.input as { slot_id: string; service: string; full_name: string; phone: string };
          if (part.state === "approval-requested") {
            const approvalId = (part as { approval?: { id?: string } }).approval?.id;
            const s = slotLabel(inp.slot_id);
            return (
              <div key={i} className="confirm">
                <b>לאשר את התור?</b>
                <dl>
                  <dt>טיפול</dt>
                  <dd>{serviceName(inp.service)}</dd>
                  <dt>מתי</dt>
                  <dd>
                    {s.day} · {s.time}
                  </dd>
                  <dt>אצל</dt>
                  <dd>{s.therapist}</dd>
                  <dt>שם</dt>
                  <dd>{inp.full_name}</dd>
                  <dt>נייד</dt>
                  <dd dir="ltr" style={{ textAlign: "end" }}>
                    {inp.phone}
                  </dd>
                </dl>
                <div className="row">
                  <button
                    className="btn main"
                    type="button"
                    onClick={() => approvalId && props.onApprove({ id: approvalId, approved: true })}
                  >
                    אישור התור
                  </button>
                  <button
                    className="btn quiet"
                    type="button"
                    onClick={() => approvalId && props.onApprove({ id: approvalId, approved: false })}
                  >
                    לא עכשיו
                  </button>
                </div>
              </div>
            );
          }
          if (part.state === "output-available") {
            const out = part.output as { ok: boolean; code?: string; day?: string; time?: string; therapist?: string };
            if (!out?.ok) return null;
            return (
              <div key={i} className="booked">
                <b>
                  {out.day} · {out.time}
                </b>
                נקבע אצל {out.therapist}. קוד תור: {out.code}. תזכורת תישלח יום לפני.
              </div>
            );
          }
          if (part.state === "output-denied") {
            return (
              <div key={i} className="note">
                התור לא נקבע
              </div>
            );
          }
        }
        if (name === "request_human" && part.state === "output-available") {
          return (
            <div key={i} className="note">
              הפנייה הועברה לצוות הקליניקה
            </div>
          );
        }
        return null;
      })}
    </>
  );
}

const PREVIEW: { who: "me" | "bot" | "slots" | "booked"; text?: string }[] = [
  { who: "me", text: "כואבת לי הברך אחרי ריצות ארוכות. אפשר לקבוע?" },
  { who: "bot", text: "בטח. זה מתאים לשיקום ספורט אצל דנה אלמוג. נוח לך יותר בבוקר או בערב?" },
  { who: "me", text: "ערב, השבוע" },
  { who: "slots" },
  { who: "me", text: "אני רוצה את יום שלישי בשעה 18:00" },
  { who: "bot", text: "מעולה. מה השם המלא ומספר הנייד?" },
  { who: "booked" }
];

function PreviewChat() {
  return (
    <ChatFrame
      live={false}
      footer={
        <>
          <form className="composer" onSubmit={(e) => e.preventDefault()}>
            <input disabled placeholder="הצ׳אט החי יפעל אחרי העלאה לאוויר" aria-label="הודעה לעוזר" />
            <button type="button" disabled>
              שלח
            </button>
          </form>
          <p className="privacy">תצוגה מקדימה: זו שיחה לדוגמה. באתר החי העוזר עונה באמת וקובע תורים.</p>
        </>
      }
    >
      <div className="log">
        {PREVIEW.map((p, i) => {
          if (p.who === "slots")
            return (
              <div key={i} className="slots">
                <span className="slot">
                  <b>יום שלישי · 18:00</b>דנה אלמוג
                </span>
                <span className="slot">
                  <b>יום רביעי · 17:00</b>דנה אלמוג
                </span>
                <span className="slot">
                  <b>יום חמישי · 19:00</b>יואב שגיא
                </span>
              </div>
            );
          if (p.who === "booked")
            return (
              <div key={i} className="booked">
                <b>יום שלישי · 18:00</b>
                נקבע אצל דנה אלמוג. קוד תור: MN-4821. תזכורת תישלח יום לפני.
              </div>
            );
          return (
            <div key={i} className={`msg ${p.who}`}>
              {p.text}
            </div>
          );
        })}
      </div>
    </ChatFrame>
  );
}

export function Chat() {
  const [preview, setPreview] = useState(false);
  const fail = useCallback(() => setPreview(true), []);
  return preview ? <PreviewChat /> : <LiveChat onFail={fail} />;
}
