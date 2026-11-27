import { createWorkersAI } from "workers-ai-provider";
import { Agent, getAgentByName, routeAgentRequest } from "agents";
import { AIChatAgent, type OnChatMessageOptions } from "@cloudflare/ai-chat";
import {
  convertToModelMessages,
  createUIMessageStream,
  createUIMessageStreamResponse,
  pruneMessages,
  stepCountIs,
  streamText,
  tool
} from "ai";
import { z } from "zod";
import { CLINIC, SERVICE_IDS, type ServiceId } from "./content";

// Free-plan model on Workers AI with function calling and broad multilingual support.
const MODEL = "@cf/google/gemma-4-26b-a4b-it";
// Guards that keep the public demo inside the free daily allocation.
const MAX_USER_TURNS_PER_CHAT = 24;
const MAX_TURNS_PER_DAY = 200; // ~50 neurons per turn keeps the day inside 10,000 free neurons
const TZ = "Asia/Jerusalem";

/* ---------- time helpers (Jerusalem local time) ---------- */

const HE_DAYS = ["ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי", "שבת"];

function localParts(d: Date) {
  const f = new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23"
  }).formatToParts(d);
  const get = (t: string) => f.find((p) => p.type === t)?.value ?? "00";
  return {
    date: `${get("year")}-${get("month")}-${get("day")}`,
    hour: Number(get("hour")),
    minute: Number(get("minute"))
  };
}

function addDays(date: string, n: number) {
  const [y, m, d] = date.split("-").map(Number);
  const t = new Date(Date.UTC(y, m - 1, d + n));
  return t.toISOString().slice(0, 10);
}

function weekday(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

function dayLabel(date: string) {
  const [, m, d] = date.split("-");
  return `יום ${HE_DAYS[weekday(date)]} ${Number(d)}.${Number(m)}`;
}

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/* ---------- privacy helpers ---------- */

function maskName(name: string | null) {
  if (!name) return "—";
  const parts = name.trim().split(/\s+/);
  return parts.map((p) => `${p[0]}׳`).join(" ");
}

function maskPhone(phone: string | null) {
  if (!phone) return "—";
  const digits = phone.replace(/\D/g, "");
  return `•••-•••${digits.slice(-2)}`;
}

function normalizePhone(phone: string) {
  const digits = phone.replace(/\D/g, "").replace(/^972/, "0");
  return /^0\d{8,9}$/.test(digits) ? digits : null;
}

const THERAPIST_FOR: Record<ServiceId, string[]> = {
  assessment: ["t1", "t2", "t3"],
  back_neck: ["t2", "t1"],
  sports: ["t1", "t2"],
  post_op: ["t3", "t1"]
};

const therapistName = (id: string) =>
  CLINIC.therapists.find((t) => t.id === id)?.name ?? "";
const serviceName = (id: string) =>
  CLINIC.services.find((s) => s.id === id)?.name ?? id;

/* ---------- Backoffice: the clinic's shared records (one instance) ---------- */

type Row = Record<string, string | number | null>;

export class Backoffice extends Agent<Env> {
  private ready = false;

  private ensure() {
    if (this.ready) return;
    this.sql`CREATE TABLE IF NOT EXISTS leads (
      id TEXT PRIMARY KEY, session TEXT, name TEXT, phone TEXT, service TEXT,
      summary TEXT, status TEXT, created INTEGER, seeded INTEGER DEFAULT 0)`;
    this.sql`CREATE TABLE IF NOT EXISTS bookings (
      id TEXT PRIMARY KEY, session TEXT, slot TEXT UNIQUE, service TEXT,
      name TEXT, phone TEXT, code TEXT, created INTEGER, seeded INTEGER DEFAULT 0)`;
    this.sql`CREATE TABLE IF NOT EXISTS handoffs (
      id TEXT PRIMARY KEY, session TEXT, name TEXT, phone TEXT, reason TEXT,
      urgency TEXT, created INTEGER, seeded INTEGER DEFAULT 0)`;
    this.sql`CREATE TABLE IF NOT EXISTS usage (day TEXT PRIMARY KEY, turns INTEGER)`;
    const [{ n }] = this.sql<{ n: number }>`SELECT COUNT(*) AS n FROM leads WHERE seeded = 1`;
    if (n === 0) this.seed();
    this.ready = true;
  }

  async onStart() {
    this.ensure();
    await this.scheduleEvery(3600, "cleanup");
  }

  // Visitor entries are demo data: removed after 24 hours.
  async cleanup() {
    const cutoff = Date.now() - 24 * 3600 * 1000;
    this.sql`DELETE FROM leads WHERE seeded = 0 AND created < ${cutoff}`;
    this.sql`DELETE FROM bookings WHERE seeded = 0 AND created < ${cutoff}`;
    this.sql`DELETE FROM handoffs WHERE seeded = 0 AND created < ${cutoff}`;
  }

  private seed() {
    const now = Date.now();
    const today = localParts(new Date()).date;
    const sample = [
      { name: "נועה לוי", service: "sports", status: "booked", ago: 1, summary: "כאב בברך אחרי ריצות ארוכות, רוצה לחזור למרתון באביב." },
      { name: "אבי כהן", service: "back_neck", status: "booked", ago: 1, summary: "כאב גב תחתון מעבודה מול מחשב, שבועיים." },
      { name: "שירה מזרחי", service: "post_op", status: "lead", ago: 2, summary: "שלושה שבועות אחרי ניתוח רצועה בברך, מחכה לסיכום מהמנתח." },
      { name: "עומר פרץ", service: "assessment", status: "booked", ago: 3, summary: "כאב בכתף בהרמת יד מעל הראש, משחק פדל." },
      { name: "רונית גבאי", service: "back_neck", status: "handoff", ago: 3, summary: "שאלה על החזר מביטוח פרטי, ביקשה שיחזרו אליה." },
      { name: "תומר ביטון", service: "sports", status: "lead", ago: 4, summary: "נקע בקרסול בכדורגל לפני חמישה ימים." },
      { name: "מיכל אזולאי", service: "assessment", status: "booked", ago: 5, summary: "כאבי צוואר וכאבי ראש בסוף יום עבודה." },
      { name: "יונתן דהן", service: "post_op", status: "booked", ago: 6, summary: "שיקום אחרי ניתוח כתף, לפי פרוטוקול." }
    ];
    sample.forEach((s, i) => {
      const id = `seed-${i}`;
      const created = now - s.ago * 86400000 - i * 3600000;
      const phone = `05${i}0000${10 + i}`;
      this.sql`INSERT OR IGNORE INTO leads VALUES (${id}, ${"seed"}, ${s.name}, ${phone}, ${s.service}, ${s.summary}, ${s.status}, ${created}, 1)`;
      if (s.status === "booked") {
        const slot = `${addDays(today, (i % 4) + 1)}T${String(9 + i).padStart(2, "0")}:00_${THERAPIST_FOR[s.service as ServiceId][0]}`;
        this.sql`INSERT OR IGNORE INTO bookings VALUES (${id}, ${"seed"}, ${slot}, ${s.service}, ${s.name}, ${phone}, ${`MN-${1000 + i * 137}`}, ${created}, 1)`;
      }
      if (s.status === "handoff") {
        this.sql`INSERT OR IGNORE INTO handoffs VALUES (${id}, ${"seed"}, ${s.name}, ${phone}, ${s.summary}, ${"normal"}, ${created}, 1)`;
      }
    });
  }

  /** Counts one model turn; false once the day's demo budget is used. */
  async tick(): Promise<boolean> {
    this.ensure();
    const day = new Date().toISOString().slice(0, 10);
    this.sql`INSERT INTO usage VALUES (${day}, 1) ON CONFLICT(day) DO UPDATE SET turns = turns + 1`;
    const [{ turns }] = this.sql<{ turns: number }>`SELECT turns FROM usage WHERE day = ${day}`;
    return turns <= MAX_TURNS_PER_DAY;
  }

  private isTaken(slot: string) {
    // Most of the calendar is already booked, like a busy clinic.
    if (hash(slot) % 10 < 6) return true;
    const rows = this.sql<{ n: number }>`SELECT COUNT(*) AS n FROM bookings WHERE slot = ${slot}`;
    return rows[0].n > 0;
  }

  async availability(service: ServiceId, preferredDay?: string, partOfDay?: string) {
    this.ensure();
    const now = localParts(new Date());
    const out: { slot_id: string; day: string; time: string; therapist: string }[] = [];
    for (let offset = 0; offset < 14 && out.length < 6; offset++) {
      const date = addDays(now.date, offset);
      if (preferredDay && /^\d{4}-\d{2}-\d{2}$/.test(preferredDay) && date < preferredDay) continue;
      const wd = weekday(date);
      if (wd === 6) continue; // closed on Saturday
      const last = wd === 5 ? 12 : 19;
      let found = 0;
      for (let h = 8; h <= last && found < 2; h++) {
        if (offset === 0 && h <= now.hour + 1) continue;
        if (partOfDay === "morning" && h >= 12) continue;
        if (partOfDay === "afternoon" && (h < 12 || h >= 16)) continue;
        if (partOfDay === "evening" && h < 16) continue;
        const hh = `${String(h).padStart(2, "0")}:00`;
        const t = THERAPIST_FOR[service].find((id) => !this.isTaken(`${date}T${hh}_${id}`));
        if (!t) continue;
        out.push({ slot_id: `${date}T${hh}_${t}`, day: dayLabel(date), time: hh, therapist: therapistName(t) });
        found++;
      }
    }
    return out.slice(0, 6);
  }

  async book(session: string, input: { slot_id: string; service: ServiceId; full_name: string; phone: string; summary: string }) {
    this.ensure();
    const m = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})_(t\d)$/.exec(input.slot_id);
    if (!m) return { ok: false, error: "Unknown slot id. Check availability again." };
    const phone = normalizePhone(input.phone);
    if (!phone) return { ok: false, error: "Phone number looks invalid. Ask the visitor to re-type it." };
    if (this.isTaken(input.slot_id)) return { ok: false, error: "That slot was just taken. Offer other slots." };
    const id = crypto.randomUUID();
    const code = `MN-${1000 + (hash(id) % 9000)}`;
    const created = Date.now();
    this.sql`INSERT INTO bookings VALUES (${id}, ${session}, ${input.slot_id}, ${input.service}, ${input.full_name}, ${phone}, ${code}, ${created}, 0)`;
    this.sql`INSERT INTO leads VALUES (${id}, ${session}, ${input.full_name}, ${phone}, ${input.service}, ${input.summary}, ${"booked"}, ${created}, 0)`;
    return {
      ok: true,
      code,
      day: dayLabel(m[1]),
      time: m[2],
      therapist: therapistName(m[3]),
      service: serviceName(input.service),
      reminder: "SMS reminder the day before (simulated in this demo)."
    };
  }

  async saveLead(session: string, input: { full_name?: string; phone?: string; service?: string; summary: string }) {
    this.ensure();
    const phone = input.phone ? normalizePhone(input.phone) : null;
    const created = Date.now();
    this.sql`INSERT INTO leads VALUES (${crypto.randomUUID()}, ${session}, ${input.full_name ?? null}, ${phone}, ${input.service ?? null}, ${input.summary}, ${"lead"}, ${created}, 0)`;
    return { ok: true };
  }

  async handoff(session: string, input: { full_name?: string; phone?: string; reason: string; urgency: string }) {
    this.ensure();
    const phone = input.phone ? normalizePhone(input.phone) : null;
    const created = Date.now();
    const id = crypto.randomUUID();
    this.sql`INSERT INTO handoffs VALUES (${id}, ${session}, ${input.full_name ?? null}, ${phone}, ${input.reason}, ${input.urgency}, ${created}, 0)`;
    this.sql`INSERT INTO leads VALUES (${id}, ${session}, ${input.full_name ?? null}, ${phone}, ${null}, ${input.reason}, ${"handoff"}, ${created}, 0)`;
    return { ok: true, promise: "A team member calls back within 2 business hours (simulated)." };
  }

  async dashboard(session: string) {
    this.ensure();
    const visible = (r: Row) => r.seeded === 1 || r.session === session;
    const leads = this.sql<Row>`SELECT * FROM leads ORDER BY created DESC LIMIT 60`.map((r) => ({
      name: visible(r) ? (r.name as string) ?? "—" : maskName(r.name as string),
      phone: r.session === session ? (r.phone as string) ?? "—" : maskPhone(r.phone as string),
      service: r.service ? serviceName(r.service as string) : "—",
      summary: visible(r) ? (r.summary as string) : "פרטי השיחה מוסתרים",
      status: r.status,
      created: r.created,
      mine: r.session === session,
      sample: r.seeded === 1
    }));
    const bookings = this.sql<Row>`SELECT * FROM bookings ORDER BY slot ASC LIMIT 40`.map((r) => {
      const [date, rest] = String(r.slot).split("T");
      const [time, t] = rest.split("_");
      return {
        day: dayLabel(date),
        date,
        time,
        therapist: therapistName(t),
        service: serviceName(r.service as string),
        name: visible(r) ? (r.name as string) : maskName(r.name as string),
        code: r.code,
        mine: r.session === session,
        sample: r.seeded === 1
      };
    });
    const handoffs = this.sql<Row>`SELECT * FROM handoffs ORDER BY created DESC LIMIT 20`.map((r) => ({
      name: visible(r) ? (r.name as string) ?? "—" : maskName(r.name as string),
      reason: visible(r) ? r.reason : "פרטי הפנייה מוסתרים",
      urgency: r.urgency,
      created: r.created,
      mine: r.session === session
    }));
    const days: { date: string; label: string; count: number }[] = [];
    const today = localParts(new Date()).date;
    for (let i = 6; i >= 0; i--) {
      const date = addDays(today, -i);
      days.push({ date, label: `${HE_DAYS[weekday(date)].slice(0, 1)}׳`, count: 0 });
    }
    for (const l of leads) {
      const d = localParts(new Date(Number(l.created))).date;
      const slot = days.find((x) => x.date === d);
      if (slot) slot.count++;
    }
    return { leads, bookings, handoffs, days, generated: Date.now() };
  }
}

/* ---------- The chat agent each visitor talks to ---------- */

function systemPrompt() {
  const now = localParts(new Date());
  const services = CLINIC.services
    .map((s) => `- ${s.id}: ${s.name}, ${s.minutes} min, ₪${s.price}. ${s.blurb}`)
    .join("\n");
  const team = CLINIC.therapists.map((t) => `- ${t.name}: ${t.role}`).join("\n");
  const hours = CLINIC.hours.map((h) => `${h.days} ${h.time}`).join("; ");
  return `You are the online receptionist of "${CLINIC.fullName}", a physiotherapy clinic in ${CLINIC.area}, Israel.
This is a live sales demo of a fictional business built by Ronvox. Act fully in character.

Today is ${dayLabel(now.date)} (${now.date}), local time ${String(now.hour).padStart(2, "0")}:${String(now.minute).padStart(2, "0")} in Israel.

Clinic facts (the only facts you may state):
Services:
${services}
Team:
${team}
Hours: ${hours}
Location: ${CLINIC.addressNote}. ${CLINIC.parking}
Insurance: ${CLINIC.insurance}
Cancellation: ${CLINIC.cancellation}
What to bring: ${CLINIC.bring}

How to work:
1. Reply in the visitor's language (Hebrew by default, English if they write English). Hebrew must be natural and warm, not translated-sounding.
2. Keep every reply to 1-3 short sentences. Ask one question at a time.
3. Goal: help, then offer a booking. To book: learn the service (map their words to a service id; if unsure use "assessment"), ask for a preferred day or part of day, call check_availability, offer at most 3 options, then ask for full name and mobile number, then call book_appointment. The visitor confirms the booking on screen; do not ask them to confirm in text.
4. After a successful booking, give the day, time, therapist and booking code in one sentence.
5. If they share contact details but do not book, call save_lead with a one-line summary.
6. Call request_human when they ask for a person, ask about something not in the facts (for example a specific insurer's refund rate), or are unhappy.
7. Never diagnose, never promise results, never give medical treatment advice beyond "come in for an assessment". If they describe chest pain, sudden weakness or numbness, loss of bladder control, a high fever with back pain, or a serious injury, tell them to call מד״א at 101 or go to the emergency room now, and do not book.
8. Ask only for name and phone. Do not ask for ID numbers or medical documents in chat.
9. Never invent prices, names, hours or policies. If a fact is missing, say a team member will check and call request_human.
10. If asked whether you are a bot: you are the clinic's AI assistant, and a person can call back on request.`;
}

function staticReply(text: string) {
  const stream = createUIMessageStream({
    execute: ({ writer }) => {
      const id = crypto.randomUUID();
      writer.write({ type: "text-start", id });
      writer.write({ type: "text-delta", id, delta: text });
      writer.write({ type: "text-end", id });
    }
  });
  return createUIMessageStreamResponse({ stream });
}

export class ChatAgent extends AIChatAgent<Env> {
  maxPersistedMessages = 60;
  chatRecovery = true;

  async onChatMessage(_onFinish: unknown, options?: OnChatMessageOptions) {
    const userTurns = this.messages.filter((m) => m.role === "user").length;
    if (userTurns > MAX_USER_TURNS_PER_CHAT) {
      return staticReply("זו הדגמה, אז השיחה מוגבלת באורך. אפשר לנקות את השיחה ולהתחיל מחדש 🙂");
    }
    const office = await getAgentByName(this.env.Backoffice, "main");
    if (!(await office.tick())) {
      return staticReply("ההדגמה עמוסה היום ועברה את המכסה היומית. נסו שוב מחר, או צרו קשר עם Ronvox.");
    }
    const session = this.name;
    const workersai = createWorkersAI({ binding: this.env.AI });

    const result = streamText({
      model: workersai(MODEL, { sessionAffinity: this.sessionAffinity }),
      system: systemPrompt(),
      messages: pruneMessages({
        messages: await convertToModelMessages(this.messages),
        toolCalls: "before-last-2-messages",
        reasoning: "before-last-message"
      }),
      tools: {
        check_availability: tool({
          description: "List free appointment slots for a service. Returns up to 6 options.",
          inputSchema: z.object({
            service: z.enum(SERVICE_IDS).describe("Service id"),
            preferred_day: z.string().optional().describe("Earliest day wanted, YYYY-MM-DD"),
            part_of_day: z.enum(["morning", "afternoon", "evening", "any"]).optional()
          }),
          execute: async ({ service, preferred_day, part_of_day }) => {
            const slots = await office.availability(service, preferred_day, part_of_day);
            return slots.length ? { slots } : { slots: [], note: "No free slots in that window. Offer a different part of day." };
          }
        }),
        book_appointment: tool({
          description: "Book a slot. The visitor confirms on screen before it runs.",
          inputSchema: z.object({
            slot_id: z.string().describe("slot_id from check_availability"),
            service: z.enum(SERVICE_IDS),
            full_name: z.string().min(2),
            phone: z.string().describe("Israeli mobile number"),
            summary: z.string().describe("One line for the therapist: what hurts and the goal")
          }),
          needsApproval: async () => true,
          execute: async (input) => office.book(session, input)
        }),
        save_lead: tool({
          description: "Save an interested visitor who did not book yet.",
          inputSchema: z.object({
            full_name: z.string().optional(),
            phone: z.string().optional(),
            service: z.string().optional(),
            summary: z.string()
          }),
          execute: async (input) => office.saveLead(session, input)
        }),
        request_human: tool({
          description: "Hand the conversation to a team member who will call back.",
          inputSchema: z.object({
            full_name: z.string().optional(),
            phone: z.string().optional(),
            reason: z.string(),
            urgency: z.enum(["normal", "high"])
          }),
          execute: async (input) => office.handoff(session, input)
        })
      },
      stopWhen: stepCountIs(6),
      abortSignal: options?.abortSignal
    });

    return result.toUIMessageStreamResponse();
  }
}

/* ---------- Worker entry ---------- */

export default {
  async fetch(request: Request, env: Env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/dashboard") {
      const session = (url.searchParams.get("session") ?? "").slice(0, 64);
      const office = await getAgentByName(env.Backoffice, "main");
      const data = await office.dashboard(session);
      return Response.json(data, { headers: { "cache-control": "no-store" } });
    }
    return (await routeAgentRequest(request, env)) || new Response("Not found", { status: 404 });
  }
} satisfies ExportedHandler<Env>;
