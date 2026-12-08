/**
 * Campus Connect – JNCT | Gemini client, runtime store, retrieval & API helpers
 * ---------------------------------------------------------------------------
 * Server-side only (imported by /api/*.js). Contains:
 *   1. Gemini client with automatic model fallback + safe JSON parsing
 *   2. Admin auth helper (x-admin-passcode)
 *   3. Non-mutating runtime store for notices & tickets (cloned from seed data)
 *   4. Keyword retrieval across the grounded JNCT knowledge base
 *   5. Small HTTP helpers shared by the three API handlers
 *
 * The seed arrays imported from jnctKnowledge.js are NEVER mutated.
 */

import { createHash, timingSafeEqual } from "node:crypto";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import {
  campusProfile,
  departments,
  initialNotices,
  campusFaqs,
  upcomingEvents,
  initialTickets,
} from "../data/jnctKnowledge.js";

// Local development convenience (Vercel injects env vars itself in production).
try {
  dotenv.config({ path: [".env.local", ".env"], quiet: true });
} catch {
  /* ignore – env vars may already be present */
}

export { Type };

// ===========================================================================
// 1. CONSTANTS & ERRORS
// ===========================================================================

export const PRIMARY_MODEL = "gemini-4-hydrogen";
export const FALLBACK_MODEL = "gemini-3.5-flash-lite";

// vercel.json allows 30s per function: keep primary + fallback under that.
const PRIMARY_TIMEOUT_MS = 12000;
const FALLBACK_TIMEOUT_MS = 10000;

export const NOTICE_CATEGORIES = [
  "Scholarship",
  "Examination",
  "Event",
  "Library",
  "Administration",
  "Placement",
  "General",
];
export const TICKET_PRIORITIES = ["Low", "Medium", "High"];
export const TICKET_STATUSES = ["Open", "In Progress", "Resolved"];
export const TICKET_CATEGORIES = [
  "Portal",
  "ID Card",
  "Fees",
  "Scholarship",
  "Examination",
  "Library",
  "Certificates",
  "Attendance",
  "Academic",
  "General",
];
export const DEPARTMENT_IDS = departments.map((d) => d.id);

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.name = "HttpError";
    this.status = status;
  }
}

export class GeminiConfigError extends Error {
  constructor(message) {
    super(message);
    this.name = "GeminiConfigError";
  }
}

export class GeminiUnavailableError extends Error {
  constructor(message, attempts = []) {
    super(message);
    this.name = "GeminiUnavailableError";
    this.attempts = attempts;
  }
}

// ===========================================================================
// 2. GEMINI CLIENT
// ===========================================================================

let cachedClient = null;
let cachedKey = null;

/** Returns a singleton GoogleGenAI client or throws a clear GeminiConfigError. */
export function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "your_gemini_api_key_here") {
    throw new GeminiConfigError(
      "GEMINI_API_KEY is not set. Add it to .env.local for local development or to Vercel Environment Variables for deployment."
    );
  }
  if (!cachedClient || cachedKey !== apiKey) {
    cachedClient = new GoogleGenAI({ apiKey });
    cachedKey = apiKey;
  }
  return cachedClient;
}

/** Parses model output as JSON, tolerating code fences and surrounding text. */
export function parseJsonSafely(text) {
  if (typeof text !== "string" || !text.trim()) {
    throw new Error("Model returned an empty response.");
  }
  const cleaned = text
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "");

  const isPlainObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);

  try {
    const parsed = JSON.parse(cleaned);
    if (isPlainObject(parsed)) return parsed;
  } catch {
    /* try to extract below */
  }
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start !== -1 && end > start) {
    try {
      const parsed = JSON.parse(cleaned.slice(start, end + 1));
      if (isPlainObject(parsed)) return parsed;
    } catch {
      /* fall through */
    }
  }
  throw new Error("Model returned invalid JSON.");
}

async function runModel(ai, model, contents, config, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await ai.models.generateContent({
      model,
      contents,
      config: {
        ...config,
        abortSignal: controller.signal,
        httpOptions: { timeout: timeoutMs },
      },
    });
    return response;
  } catch (err) {
    if (controller.signal.aborted) {
      const timeoutError = new Error(`${model} timed out after ${timeoutMs}ms`);
      timeoutError.status = 408;
      throw timeoutError;
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Calls Gemini and returns parsed JSON.
 * Primary model first; on 429 / timeout / model error / bad JSON it automatically
 * retries once with the fallback model.
 *
 * @param {object} args
 * @param {string} args.prompt                 User-turn text.
 * @param {string} [args.systemInstruction]    System rules.
 * @param {object} [args.responseSchema]       Gemini response schema (uses Type enum).
 * @param {{mimeType?: string, data?: string}} [args.imagePart]  Base64 image (no data: prefix).
 * @returns {Promise<{ data: object, modelUsed: string }>}
 */
export async function generateStructuredJson({
  prompt,
  systemInstruction,
  responseSchema,
  imagePart,
}) {
  if (typeof prompt !== "string" || !prompt.trim()) {
    throw new Error("generateStructuredJson: `prompt` is required.");
  }

  const ai = getGeminiClient(); // throws GeminiConfigError when key is missing

  const parts = [{ text: prompt }];
  const imageData = imagePart?.data || imagePart?.base64;
  if (imageData) {
    parts.push({
      inlineData: { mimeType: imagePart.mimeType || "image/png", data: imageData },
    });
  }
  const contents = [{ role: "user", parts }];

  const config = {
    responseMimeType: "application/json",
    temperature: 0.2,
  };
  if (systemInstruction) config.systemInstruction = systemInstruction;
  if (responseSchema) config.responseSchema = responseSchema;

  const attempts = [
    [PRIMARY_MODEL, PRIMARY_TIMEOUT_MS],
    [FALLBACK_MODEL, FALLBACK_TIMEOUT_MS],
  ];
  const failures = [];

  for (const [model, timeoutMs] of attempts) {
    try {
      const response = await runModel(ai, model, contents, config, timeoutMs);
      const data = parseJsonSafely(response?.text);
      return { data, modelUsed: model };
    } catch (err) {
      failures.push({
        model,
        status: err?.status ?? null,
        message: String(err?.message || err).slice(0, 300),
      });
      console.warn(
        `[gemini] ${model} failed (${err?.status ?? "no status"}): ${String(err?.message || err).slice(0, 200)}`
      );
    }
  }

  throw new GeminiUnavailableError(
    "All Gemini models failed. Please try again shortly.",
    failures
  );
}

// ===========================================================================
// 3. ADMIN AUTH
// ===========================================================================

function sha256(value) {
  return createHash("sha256").update(String(value)).digest();
}

/** True when the request carries a valid x-admin-passcode header. */
export function isAdminRequest(req) {
  const raw = req?.headers?.["x-admin-passcode"];
  const supplied = Array.isArray(raw) ? raw[0] : raw;
  if (typeof supplied !== "string" || !supplied) return false;
  const expected = process.env.ADMIN_PASSCODE || "jnct2026";
  return timingSafeEqual(sha256(supplied), sha256(expected));
}

// ===========================================================================
// 4. RUNTIME STORE (non-mutating clones of the seed data)
// ===========================================================================

const STORE_KEY = Symbol.for("campusConnect.runtimeStore");
const MAX_NOTICES = 200;
const MAX_TICKETS = 500;

function getStore() {
  if (!globalThis[STORE_KEY]) {
    globalThis[STORE_KEY] = {
      notices: structuredClone(initialNotices),
      tickets: structuredClone(initialTickets),
    };
  }
  return globalThis[STORE_KEY];
}

function nextNumericId(items, prefix, start, pad) {
  let max = start - 1;
  for (const item of items) {
    const match = String(item.id).match(/(\d+)$/);
    if (match) max = Math.max(max, Number(match[1]));
  }
  const next = String(max + 1);
  return `${prefix}${pad ? next.padStart(pad, "0") : next}`;
}

/** Today's date (YYYY-MM-DD) in India Standard Time. */
export function todayIST() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function isValidIsoDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

/** Notices, newest first. Optional { category, q } filters. Returns clones. */
export function getNotices({ category, q } = {}) {
  let list = getStore().notices.slice();
  if (category) {
    const wanted = String(category).trim().toLowerCase();
    list = list.filter((n) => n.category.toLowerCase() === wanted);
  }
  if (q) {
    const tokens = String(q).toLowerCase().split(/\s+/).filter(Boolean);
    list = list.filter((n) => {
      const haystack =
        `${n.title} ${n.category} ${n.targetAudience} ${n.content}`.toLowerCase();
      return tokens.every((t) => haystack.includes(t));
    });
  }
  list.sort((a, b) =>
    a.date === b.date ? (a.id < b.id ? 1 : -1) : a.date < b.date ? 1 : -1
  );
  return structuredClone(list);
}

/** Appends a validated notice to the runtime store and returns the stored copy. */
export function addNotice(fields) {
  const store = getStore();
  const notice = {
    id: nextNumericId(store.notices, "notice-", 1, 3),
    title: fields.title,
    category: fields.category,
    date: fields.date,
    deadline: fields.deadline ?? null,
    targetAudience: fields.targetAudience,
    content: fields.content,
  };
  store.notices.push(notice);
  if (store.notices.length > MAX_NOTICES) {
    store.notices.splice(0, store.notices.length - MAX_NOTICES);
  }
  return structuredClone(notice);
}

/** Tickets, newest first. Optional { rollNo } filter. Returns clones. */
export function getTickets({ rollNo } = {}) {
  let list = getStore().tickets.slice();
  if (rollNo) {
    const wanted = String(rollNo).trim().toLowerCase();
    list = list.filter((t) => String(t.rollNo).toLowerCase() === wanted);
  }
  const idNumber = (t) => Number(String(t.id).match(/(\d+)$/)?.[1] ?? 0);
  list.sort((a, b) =>
    a.createdAt === b.createdAt ? idNumber(b) - idNumber(a) : a.createdAt < b.createdAt ? 1 : -1
  );
  return structuredClone(list);
}

/** Appends a ticket (status "Open", ISO createdAt) and returns the stored copy. */
export function addTicket(fields) {
  const store = getStore();
  const ticket = {
    id: nextNumericId(store.tickets, "TKT-", 1001, 0),
    studentName: fields.studentName,
    rollNo: fields.rollNo,
    title: fields.title,
    category: fields.category,
    priority: fields.priority,
    summary: fields.summary,
    assignedDepartment: fields.assignedDepartment,
    status: "Open",
    createdAt: new Date().toISOString(),
  };
  store.tickets.push(ticket);
  if (store.tickets.length > MAX_TICKETS) {
    store.tickets.splice(0, store.tickets.length - MAX_TICKETS);
  }
  return structuredClone(ticket);
}

/** Updates a ticket status. Returns the updated copy or null when not found. */
export function updateTicketStatus(id, status) {
  const ticket = getStore().tickets.find((t) => t.id === id);
  if (!ticket) return null;
  ticket.status = status;
  return structuredClone(ticket);
}

// ===========================================================================
// 5. KEYWORD RETRIEVAL
// ===========================================================================

const STOPWORDS = new Set(
  (
    "a an the is are was were be been am to of for in on at by with from and or but if so as it its " +
    "this that these those i me my mine we our you your he she they them their what which who whom " +
    "when where why how can could should would will shall do does did done get got give please pls " +
    "tell about any some there here also not no yes " +
    // Hinglish filler words
    "mera meri mere mujhe mujhko hum humko apna apni hai hain ho hoga hogi honge tha thi kya kab " +
    "kahan kaha kaise kyun kyon kaun kitna kitne kitni ka ki ke ko se me mein pe par aur ya ab bhi " +
    "toh to hi na nahi nahin kar karna karni karein karen kare karo kr jana jaana jao chahiye " +
    "chahie milegi milega milenge mil lena lene leni de dena dein diya liya wala wali wale ek yeh " +
    "ye woh wo iska iski uska uski iske uske abhi fir phir sakta sakti sakte sir mam madam gaya " +
    "gayi gaye hua hui hue"
  ).split(/\s+/)
);

function stem(token) {
  if (token.length > 4 && token.endsWith("ies")) return `${token.slice(0, -3)}y`;
  if (token.length > 3 && token.endsWith("s") && !token.endsWith("ss")) {
    return token.slice(0, -1);
  }
  return token;
}

/** Lowercase, split on non-letters/digits, drop stopwords & 1-char tokens, light stemming. */
export function tokenize(text) {
  return String(text ?? "")
    .toLowerCase()
    .split(/[^\p{L}\p{M}\p{N}]+/u)
    .filter((t) => t.length >= 2 && !STOPWORDS.has(t))
    .map(stem);
}

// Hinglish / alias terms -> canonical English terms used in the records.
const RAW_SYNONYMS = {
  kho: ["lost", "reprint", "replacement"],
  gum: ["lost", "reprint"],
  lost: ["reprint", "replacement"],
  pariksha: ["exam", "examination"],
  imtihan: ["exam", "examination"],
  exam: ["examination"],
  examination: ["exam"],
  admit: ["seating", "slip"],
  seating: ["slip", "admit"],
  paisa: ["fee", "payment"],
  shulk: ["fee", "payment"],
  fee: ["receipt", "payment"],
  payment: ["fee"],
  rasid: ["receipt"],
  receipt: ["fee"],
  pustakalaya: ["library"],
  kitab: ["library", "book"],
  kitaab: ["library", "book"],
  book: ["library"],
  chhatravritti: ["scholarship"],
  vritti: ["scholarship"],
  praman: ["certificate", "bonafide"],
  pramaan: ["certificate", "bonafide"],
  patra: ["certificate"],
  bonafied: ["bonafide", "certificate"],
  bonafide: ["certificate"],
  certificate: ["bonafide"],
  login: ["portal", "password", "reset"],
  password: ["portal", "login", "reset"],
  portal: ["login"],
  hajri: ["attendance"],
  upasthiti: ["attendance"],
  attendence: ["attendance"],
  naukri: ["placement"],
  job: ["placement"],
  recruitment: ["placement"],
  phone: ["contact", "number", "office"],
  mobile: ["contact", "number"],
  call: ["contact", "phone", "number"],
  sampark: ["contact", "number"],
  number: ["contact", "phone"],
  contact: ["phone", "number", "office"],
  helpline: ["contact", "number"],
  timing: ["hour", "office"],
  samay: ["hour"],
  hour: ["office", "timing"],
  open: ["hour"],
  address: ["location"],
  pata: ["address"],
  tarikh: ["date", "deadline"],
  tareekh: ["date", "deadline"],
  date: ["deadline"],
  deadline: ["date"],
  last: ["deadline"],
  hackathon: ["hackverse"],
  hackverse: ["hackathon"],
};

const SYNONYMS = new Map();
for (const [key, values] of Object.entries(RAW_SYNONYMS)) {
  const k = stem(key);
  const merged = new Set(SYNONYMS.get(k) ?? []);
  for (const v of values) merged.add(stem(v));
  SYNONYMS.set(k, merged);
}

/**
 * Tokenizes a query and adds synonym expansions.
 * Original tokens weigh 1.0, synonym-only tokens 0.6.
 */
export function expandQuery(text) {
  const base = new Set(tokenize(text));
  const weights = new Map();
  for (const t of base) weights.set(t, 1);
  for (const t of base) {
    for (const syn of SYNONYMS.get(t) ?? []) {
      if (!weights.has(syn)) weights.set(syn, 0.6);
    }
  }
  return { base, all: new Set(weights.keys()), weights };
}

function buildIndex(fields) {
  return fields.map(([text, weight]) => ({ weight, tokens: new Set(tokenize(text)) }));
}

function scoreAgainst(query, index) {
  let score = 0;
  for (const [token, queryWeight] of query.weights) {
    let best = 0;
    for (const field of index) {
      if (field.weight > best && field.tokens.has(token)) best = field.weight;
    }
    score += best * queryWeight;
  }
  return score;
}

function pickTop(records, indexFn, query, { minScore, max, relative = 0.4 }) {
  const scored = records
    .map((record) => ({ record, score: scoreAgainst(query, buildIndex(indexFn(record))) }))
    .filter((item) => item.score >= minScore)
    .sort((a, b) => b.score - a.score);
  if (scored.length === 0) return [];
  const floor = scored[0].score * relative;
  return scored.filter((item) => item.score >= floor).slice(0, max);
}

const PROFILE_TRIGGERS = new Set(
  [
    "contact", "phone", "number", "office", "hour", "address", "admission", "campus",
    "affiliation", "rgpv", "aicte", "approval", "timing", "helpline", "pincode", "location",
  ].map(stem)
);

export function getDepartmentSummary(id) {
  const dept = departments.find((d) => d.id === id);
  if (!dept) return null;
  return {
    id: dept.id,
    name: dept.name,
    location: dept.location,
    contact: dept.contact,
    officeHours: dept.officeHours,
  };
}

/** Best-matching department id for free text, or null when nothing matches. */
export function inferDepartmentId(text) {
  const query = expandQuery(text);
  const hits = pickTop(
    departments,
    (d) => [[d.name, 3], [d.services.join(" "), 2]],
    query,
    { minScore: 2, max: 1 }
  );
  return hits.length ? hits[0].record.id : null;
}

/**
 * Searches departments, FAQs, notices, events and the campus profile.
 * @param {string} queryText
 * @param {{ notices?: object[] }} [options]  Use to pass the live notice list.
 */
export function searchKnowledge(queryText, { notices } = {}) {
  const liveNotices = notices ?? getNotices();
  const query = expandQuery(queryText);

  const faqs = pickTop(
    campusFaqs,
    (f) => [[f.question, 3], [f.category, 2], [f.answer, 1], [f.sourceTitle, 1]],
    query,
    { minScore: 3, max: 4 }
  ).map((h) => h.record);

  const matchedNotices = pickTop(
    liveNotices,
    (n) => [[n.title, 3], [n.category, 2], [n.content, 1], [n.targetAudience, 1]],
    query,
    { minScore: 3, max: 3 }
  ).map((h) => h.record);

  const events = pickTop(
    upcomingEvents,
    (e) => [[e.title, 3], [e.category, 2], [e.description, 1], [e.venue, 1]],
    query,
    { minScore: 3, max: 2 }
  ).map((h) => h.record);

  const deptHits = pickTop(
    departments,
    (d) => [[d.name, 3], [d.services.join(" "), 2]],
    query,
    { minScore: 3, max: 3 }
  ).map((h) => h.record);

  // Always include the owning department of the top FAQ matches.
  const matchedDepartments = [...deptHits];
  for (const faq of faqs.slice(0, 2)) {
    const owner = departments.find((d) => d.id === faq.departmentId);
    if (owner && !matchedDepartments.some((d) => d.id === owner.id)) {
      matchedDepartments.push(owner);
    }
  }

  const profile = [...query.base].some((t) => PROFILE_TRIGGERS.has(t))
    ? campusProfile
    : null;

  return {
    faqs,
    notices: matchedNotices,
    events,
    departments: matchedDepartments.slice(0, 4),
    profile,
    hasMatch:
      faqs.length > 0 ||
      matchedNotices.length > 0 ||
      events.length > 0 ||
      deptHits.length > 0 ||
      profile !== null,
  };
}

// ===========================================================================
// 6. HTTP HELPERS (shared by api/*.js)
// ===========================================================================

const MAX_BODY_BYTES = 5 * 1024 * 1024;

export function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(payload));
}

export function methodNotAllowed(res, allowed) {
  res.setHeader("Allow", allowed.join(", "));
  sendJson(res, 405, { error: `Method not allowed. Use ${allowed.join(" or ")}.` });
}

export function getQuery(req) {
  return new URL(req.url || "/", "http://localhost").searchParams;
}

/** Reads a JSON body whether the runtime pre-parsed it or not. */
export async function readJsonBody(req) {
  const body = req.body;
  if (body !== undefined && body !== null) {
    if (Buffer.isBuffer(body)) return parseBodyString(body.toString("utf8"));
    if (typeof body === "string") return parseBodyString(body);
    if (typeof body === "object") return body;
  }
  if (typeof req.on !== "function") return {};

  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) throw new HttpError(413, "Request body is too large.");
    chunks.push(chunk);
  }
  return parseBodyString(Buffer.concat(chunks).toString("utf8"));
}

function parseBodyString(text) {
  if (!text.trim()) return {};
  try {
    const parsed = JSON.parse(text);
    if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new Error("not an object");
    }
    return parsed;
  } catch {
    throw new HttpError(400, "Request body must be valid JSON.");
  }
}

/** Converts any thrown error into a safe JSON response. */
export function handleApiError(res, err) {
  if (err instanceof HttpError) {
    return sendJson(res, err.status, { error: err.message });
  }
  if (err instanceof GeminiConfigError) {
    console.error("[api] config error:", err.message);
    return sendJson(res, 503, {
      error: "AI service is not configured on the server. Please contact the administrator.",
    });
  }
  if (err instanceof GeminiUnavailableError) {
    console.error("[api] gemini unavailable:", JSON.stringify(err.attempts));
    return sendJson(res, 502, {
      error: "The AI service is busy right now. Please try again in a moment.",
    });
  }
  console.error("[api] unexpected error:", err);
  return sendJson(res, 500, { error: "Internal server error." });
}
