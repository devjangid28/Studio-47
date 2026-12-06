import { useEffect, useMemo, useRef, useState } from "react";
import "./ContactPage.css";

/* =====================================================================
   CONFIG — ported verbatim from inquire.html
   ===================================================================== */
const CONFIG = {
  endpoint: "/api/inquire",
  contactEmail: "you@example.com",
  currency: "$",
  rates: {
    wedding: 450,
    elopement: 400,
    engagement: 350,
    "private-event": 375,
    brand: 425,
    editorial: 400,
    family: 325,
    portrait: 300,
    other: 350
  },
  timeSlots: ["10:00 AM", "11:30 AM", "2:00 PM", "4:00 PM"],
  startDefault: "3:30 PM",
  endDefault: "10:00 PM",
  stepMinutes: 30,
  dayStart: "8:00 AM",
  dayEnd: "11:30 PM",
  weekdays: [1, 2, 3, 4, 5],
  minLeadDays: 14,
  unavailableDates: [],
  accent: "#BF1F37",
  introCall: {
    blockedDates: [],
    allowToday: false,
    weeksToShow: 4
  }
};

const REDUCED =
  typeof window !== "undefined" &&
  window.matchMedia &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WEEKDAYS_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const TYPE_LABELS = {
  wedding: "Wedding", elopement: "Elopement", engagement: "Engagement",
  "private-event": "Private event", brand: "Brand or commercial",
  editorial: "Editorial", family: "Family", portrait: "Portrait", other: "Other"
};

const ROLE_OPTIONS = ["Partner", "Parent", "Planner", "Friend or family", "Colleague", "Other"];
const CLIENTS = [
  "Ananya & Rohan", "The Mehta Wedding", "Cheng & Laurent", "The Winter Gala",
  "Bella & James", "Lee & Priya", "The Oberoi Family", "Emma & Noah",
  "Maya & Arjun", "The Laurent Editorial"
];

const SHOOT_TILES = [
  { value: "wedding", label: "Wedding", icon: "M9 13a5 5 0 1 0 0-10 5 5 0 0 0 0 10zm6 0a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 17a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM9 8V5m6 3V5M7 5h4m2 0h4" },
  { value: "elopement", label: "Elopement", icon: "M5 19h14M5 19v-5.5a7 7 0 0 1 14 0V19M12 6.5V4.5M12 3.5l-1.2-.8M12 3.5l1.2-.8" },
  { value: "engagement", label: "Engagement", icon: "M12 11a4.8 4.8 0 1 0 0-9.6 4.8 4.8 0 0 0 0 9.6zM12 6.2 10.7 3h2.6zM9.4 13.4 6.5 16m8.1-2.6 2.9 2.6" },
  { value: "private-event", label: "Private event", icon: "M4 18h16M4 18v-5a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v5M12 10V7.5M12 7.5 10.6 5.6 12 4.4l1.4 1.2zM7.5 18v-3m9 3v-3" },
  { value: "brand", label: "Brand or commercial", icon: "M4 9.5h16M5.5 9.5V20a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1V9.5M4 4.5v5h16v-5zM10 21v-4.5h4V21" },
  { value: "editorial", label: "Editorial", icon: "M4.5 5h6a1.5 1.5 0 0 1 1.5 1.5V19a1.5 1.5 0 0 0-1.5-1.5h-6zM19.5 5h-6a1.5 1.5 0 0 0-1.5 1.5V19a1.5 1.5 0 0 1 1.5-1.5h6z" },
  { value: "family", label: "Family", icon: "M8.5 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm7.5 1a2.4 2.4 0 1 0 0-4.8 2.4 2.4 0 0 0 0 4.8zM3.5 19v-1.5a4 4 0 0 1 4-4h2a4 4 0 0 1 4 4V19m2-5.5a3.4 3.4 0 0 1 5 0V19" },
  { value: "portrait", label: "Portrait", icon: "M4.5 3.5h15v17h-15zM12 9.8a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2zM7.5 18.5c.6-2.6 2.3-3.8 4.5-3.8s3.9 1.2 4.5 3.8" },
  { value: "other", label: "Other", icon: "M12 4v16M4 12h16M6.3 6.3l11.4 11.4M17.7 6.3 6.3 17.7" }
];

/* =====================================================================
   HELPERS
   ===================================================================== */
function pad(n) { return String(n).padStart(2, "0"); }
function toISO(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
function fmtDayLong(iso) {
  const d = new Date(iso + "T00:00:00");
  return WEEKDAYS_SHORT[d.getDay()] + " " + d.getDate() + " " + MONTHS_SHORT[d.getMonth()] + " " + d.getFullYear();
}
function fmtDayShort(iso) {
  const d = new Date(iso + "T00:00:00");
  return WEEKDAYS_SHORT[d.getDay()] + " " + d.getDate() + " " + MONTHS_SHORT[d.getMonth()];
}
function dispDate(iso) {
  const d = new Date(iso + "T00:00:00");
  return WEEKDAYS_SHORT[d.getDay()] + ", " + d.getDate() + " " + MONTHS_SHORT[d.getMonth()] + " " + d.getFullYear();
}
function parseTime(str) {
  const m = String(str).match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!m) return 0;
  let h = +m[1]; const min = +m[2];
  if (/pm/i.test(m[3]) && h !== 12) h += 12;
  if (/am/i.test(m[3]) && h === 12) h = 0;
  return h * 60 + min;
}
function hoursBetween(a, b) {
  const d = (parseTime(b) - parseTime(a)) / 60;
  return d > 0 ? d : 24 + d;
}
function fmtHours(h) {
  const r = Math.round(h * 2) / 2;
  return Number.isInteger(r) ? String(r) : r.toFixed(1);
}
function todayStart() {
  const n = new Date();
  return new Date(n.getFullYear(), n.getMonth(), n.getDate());
}
function leadStart() {
  const d = todayStart();
  d.setDate(d.getDate() + (CONFIG.minLeadDays || 0));
  return d;
}
function buildTimeOptions() {
  const start = parseTime(CONFIG.dayStart);
  const end = parseTime(CONFIG.dayEnd);
  const opts = [];
  for (let t = start; t <= end; t += CONFIG.stepMinutes) {
    const h = Math.floor(t / 60); const m = t % 60;
    const ap = h >= 12 ? "PM" : "AM";
    const hh = h % 12 === 0 ? 12 : h % 12;
    opts.push(hh + ":" + pad(m) + " " + ap);
  }
  return opts;
}
function firstAllowedDay() {
  const t = todayStart();
  const dow = t.getDay();
  if (CONFIG.introCall.allowToday && dow >= 1 && dow <= 5) return t;
  const d = new Date(t);
  d.setDate(t.getDate() + ((7 - dow) % 7) + 1);
  return d;
}

/* =====================================================================
   SMALL PRESENTATIONAL PIECES
   ===================================================================== */
const CheckIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);

const ArrowIcon = () => (
  <svg className="arr" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
    <path d="M4 12h16M13 6l6 6-6 6" />
  </svg>
);

function Step({ id, title, state, onToggle, summary, children }) {
  return (
    <section className="step" data-id={id} data-state={state}>
      <button
        type="button"
        className="step-head"
        aria-expanded={state === "open"}
        aria-controls={`body-${id}`}
        onClick={() => onToggle(id)}
      >
        <span className="dot" aria-hidden="true" />
        <span className="done-ic" aria-hidden="true"><CheckIcon /></span>
        <span className="step-title">{title}</span>
        <span className="edit">Edit</span>
      </button>
      <div className="step-summary"><p className="sum-line">{summary}</p></div>
      <div className="step-body" id={`body-${id}`}>
        <div className="step-inner">{children}</div>
      </div>
    </section>
  );
}

function Err({ msg }) {
  return (
    <p className={`err${msg ? " show" : ""}`} role="status" aria-live="polite">
      {msg}
    </p>
  );
}

const ContinueBtn = ({ next, onContinue, children }) => (
  <div className="step-actions">
    <button type="button" className="btn btn-outline" onClick={() => onContinue(next)}>
      {children}
      <ArrowIcon />
    </button>
  </div>
);

/* =====================================================================
   MAIN COMPONENT
   ===================================================================== */
export default function ContactPage() {
  const [openStep, setOpenStep] = useState("you");
  const visitedRef = useRef(new Set());
  const [animating, setAnimating] = useState(null);
  const animT = useRef(null);
  const [form, setForm] = useState({
    you: { name: "", email: "", phone: "", instagram: "", extra: [] },
    shootType: null,
    others: [],
    date: null,
    dateEnd: null,
    multiDay: false,
    startTime: CONFIG.startDefault,
    endTime: CONFIG.endDefault,
    locations: [{ address: "", name: "" }],
    introCall: { date: null, time: null },
    note: "",
    source: "Found the website"
  });
  const [errors, setErrors] = useState({});
  const [dp, setDp] = useState(null);
  const [timeOpen, setTimeOpen] = useState(null);
  const [sending, setSending] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const rootRef = useRef(null);

  /* ---------- title ---------- */
  useEffect(() => {
    const prev = document.title;
    document.title = "Inquire — Studio 47";
    return () => { document.title = prev; };
  }, []);

  /* ---------- reveal on mount ---------- */
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const items = Array.from(root.querySelectorAll("[data-reveal]"));
    if (REDUCED) {
      items.forEach((el) => el.classList.add("revealed"));
      return;
    }
    items.forEach((el, i) => {
      el.classList.remove("revealed");
      setTimeout(() => el.classList.add("revealed"), 90 * i);
    });
  }, []);

  /* ---------- collectors ---------- */
  const collectYou = () => {
    const rows = [
      { name: form.you.name, email: form.you.email, phone: form.you.phone, instagram: form.you.instagram }
    ].concat(form.you.extra);
    return rows.filter((o) => o.name || o.email || o.phone);
  };
  const collectOthers = () => form.others.filter((o) => o.name || o.email || o.phone);
  const collectLocations = () => form.locations.filter((l) => l.address || l.name);
  const getWhenDates = () => ({ start: form.date || "", end: form.multiDay ? form.dateEnd || "" : "" });

  const isFilled = (id) => {
    switch (id) {
      case "you": return !!(form.you.name || form.you.email || form.you.phone || form.you.instagram);
      case "shoot": return !!form.shootType;
      case "others": return collectOthers().length > 0;
      case "when": return !!form.date;
      case "where": return collectLocations().length > 0;
      case "call": return !!(form.introCall.date || form.introCall.time);
      case "note": return !!form.note.trim();
      default: return false;
    }
  };

  const stepState = (id) => {
    if (id === openStep) return "open";
    if (isFilled(id) || visitedRef.current.has(id)) return "done";
    return "closed";
  };

  const stepSummary = (id) => {
    switch (id) {
      case "you": {
        const rows = collectYou();
        return rows.length
          ? [rows[0].name, rows[0].email, rows[0].phone].filter(Boolean).join(" · ")
          : "○ Nothing here yet";
      }
      case "shoot": return form.shootType ? TYPE_LABELS[form.shootType] : "○ Kind of shoot still needed";
      case "others": {
        const n = collectOthers().length;
        return n ? n + (n === 1 ? " person added" : " people added") : "○ No one added yet";
      }
      case "when": {
        if (!form.date) return "○ Date still needed";
        let t = form.multiDay && form.dateEnd
          ? fmtDayLong(form.date) + " – " + fmtDayLong(form.dateEnd)
          : fmtDayLong(form.date);
        t += " · " + form.startTime + " – " + form.endTime;
        return t;
      }
      case "where": {
        const locs = collectLocations();
        return locs.length ? (locs[0].address || locs[0].name) : "No place yet, and that is fine";
      }
      case "call": {
        return form.introCall.date && form.introCall.time
          ? fmtDayShort(form.introCall.date) + " · " + form.introCall.time
          : "○ Pick a time";
      }
      case "note": {
        const n = form.note.trim();
        return n ? (n.length > 40 ? n.slice(0, 40) + "…" : n) : "○ Nothing here yet";
      }
      default: return "";
    }
  };

  const openStepId = (id) => {
    visitedRef.current.add(id);
    setOpenStep(id);
    setAnimating(null);
    if (animT.current) clearTimeout(animT.current);
    if (!REDUCED) {
      setAnimating(id);
      animT.current = setTimeout(() => setAnimating(null), 300);
    }
    const el = document.getElementById(`step-${id}`);
    if (el) el.scrollIntoView({ behavior: REDUCED ? "auto" : "smooth", block: "start" });
  };

  /* ---------- validation ---------- */
  const stepProblem = (id) => {
    switch (id) {
      case "you": {
        if (!form.you.name.trim()) return "Please tell me your name.";
        const email = form.you.email.trim();
        if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return "A valid email is needed.";
        if (!form.you.phone.trim()) return "A phone number helps me reach you.";
        return "";
      }
      case "shoot": return form.shootType ? "" : "Pick the kind of shoot.";
      case "others": return "";
      case "when": {
        if (!form.date) return "Pick the date.";
        if (form.multiDay && !form.dateEnd) return "Pick the end date.";
        return "";
      }
      case "where": return "";
      case "call": return form.introCall.date && form.introCall.time ? "" : "Pick a day and a time for the intro call.";
      case "note": return form.note.trim() ? "" : "The note is the part I read first — please leave one.";
      default: return "";
    }
  };

  const validate = (id) => {
    const problem = stepProblem(id);
    if (problem) {
      setErrors((e) => ({ ...e, [id]: problem }));
      return false;
    }
    setErrors((e) => { const n = { ...e }; delete n[id]; return n; });
    return true;
  };

  /* ---------- estimate ---------- */
  const estimate = useMemo(() => {
    if (!form.shootType || !form.date || !form.startTime || !form.endTime) return null;
    const hours = hoursBetween(form.startTime, form.endTime);
    const rate = CONFIG.rates[form.shootType] || 350;
    const total = Math.round(hours * rate);
    return { hours, rate, total, label: form.shootType + " · " + fmtHours(hours) + " hrs × " + CONFIG.currency + rate + "/hr" };
  }, [form.shootType, form.date, form.startTime, form.endTime]);

  /* ---------- date picker ---------- */
  const closeDp = (keepFocus) => {
    setDp(null);
  };

  const dpCells = (y, m, sel) => {
    const first = new Date(y, m, 1);
    const startDow = first.getDay();
    const dimPrev = new Date(y, m, 0).getDate();
    const dim = new Date(y, m + 1, 0).getDate();
    const todayIso = toISO(todayStart());
    const cells = [];
    for (let i = 0; i < startDow; i++) {
      const day = dimPrev - startDow + 1 + i;
      cells.push({ iso: toISO(new Date(y, m - 1, day)), day, off: true });
    }
    for (let d = 1; d <= dim; d++) {
      const iso = toISO(new Date(y, m, d));
      cells.push({ iso, day: d, off: iso < todayIso, today: iso === todayIso });
    }
    let next = 1;
    while (cells.length % 7 !== 0) {
      const d = new Date(y, m + 1, next++);
      cells.push({ iso: toISO(d), day: d.getDate(), off: true });
    }
    const selA = sel ? sel[0] : null;
    const selB = sel && sel[1] !== undefined ? sel[1] : null;
    cells.forEach((c) => {
      c.sel = c.iso === selA || c.iso === selB;
      c.inRange = !c.off && selA && selB && c.iso > selA && c.iso < selB;
    });
    return cells;
  };

  const openDp = (anchor) => {
    const seed = (anchor === "end" ? form.dateEnd : form.date) || toISO(leadStart());
    const sd = new Date(seed + "T00:00:00");
    const sel = form.multiDay
      ? (form.date && form.dateEnd ? [form.date, form.dateEnd] : form.date ? [form.date] : [])
      : (form.date ? [form.date] : []);
    setDp({ anchor, y: sd.getFullYear(), m: sd.getMonth(), sel });
  };

  const pickDp = (iso) => {
    if (!dp) return;
    if (!form.multiDay) {
      setForm((f) => ({ ...f, date: iso }));
      setDp(null);
      return;
    }
    const isEnd = dp.anchor === "end";
    let sel = dp.sel ? dp.sel.slice() : [];
    if (isEnd) {
      if (!sel.length) sel = [iso];
      else {
        let a = sel[0], b = iso;
        if (b < a) { const t = a; a = b; b = t; }
        sel = [a, b];
      }
    } else {
      if (!sel.length || sel.length === 2) sel = [iso];
      else sel = [sel[0], iso];
    }
    if (sel.length === 2 && sel[1] < sel[0]) sel = [sel[1], sel[0]];
    setDp((d) => ({ ...d, sel }));
    if (sel[0]) setForm((f) => ({ ...f, date: sel[0] }));
    if (sel[1]) setForm((f) => ({ ...f, dateEnd: sel[1] }));
    if (sel.length === 2) setDp(null);
  };

  /* outside click + escape for picker/time lists */
  useEffect(() => {
    if (!dp && !timeOpen) return;
    const onDown = (e) => {
      if (dp && !e.target.closest(".picker") && !e.target.closest(".cal-btn")) setDp(null);
      if (timeOpen && !e.target.closest(".time-wrap")) setTimeOpen(null);
    };
    const onKey = (e) => {
      if (e.key === "Escape") { setDp(null); setTimeOpen(null); }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [dp, timeOpen]);

  /* ---------- submit ---------- */
  const handleSubmit = async () => {
    setSubmitError("");
    const STEP_ORDER = ["you", "shoot", "others", "when", "where", "call", "note"];
    for (const id of STEP_ORDER) {
      if (!validate(id)) { openStepId(id); return; }
    }
    setSending(true);
    const d = getWhenDates();
    try {
      const res = await fetch(CONFIG.endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          you: collectYou(),
          shootType: form.shootType,
          others: collectOthers(),
          date: form.multiDay ? { start: d.start, end: d.end } : d.start,
          startTime: form.startTime,
          endTime: form.endTime,
          estimate: estimate ? { hours: estimate.hours, rate: estimate.rate, total: estimate.total } : null,
          locations: collectLocations(),
          introCall: { date: form.introCall.date, time: form.introCall.time },
          note: form.note.trim(),
          source: form.source
        })
      });
      if (!res.ok) throw new Error("Bad response: " + res.status);
      setSubmitted(true);
      const thanks = document.getElementById("cp-thanks");
      if (thanks) thanks.scrollIntoView({ behavior: REDUCED ? "auto" : "smooth", block: "start" });
    } catch (err) {
      setSubmitError("Something went wrong sending that. Please try again, or email " + CONFIG.contactEmail + " instead.");
    } finally {
      setSending(false);
    }
  };

  const setYou = (patch) => setForm((f) => ({ ...f, you: { ...f.you, ...patch } }));

  const timeOptions = useMemo(buildTimeOptions, []);

  const callDays = useMemo(() => {
    const start = firstAllowedDay();
    const weeks = Math.max(1, CONFIG.introCall.weeksToShow || 4);
    const days = [];
    for (let w = 0; w < weeks; w++) {
      for (let dow = 1; dow <= 5; dow++) {
        const d = new Date(start);
        d.setDate(start.getDate() + w * 7 + (dow - 1));
        days.push({ iso: toISO(d), day: d.getDate() });
      }
    }
    return { days, start };
  }, []);

  const callMonth = useMemo(() => {
    const start = callDays.start;
    const last = callDays.days[callDays.days.length - 1];
    const firstMonth = MONTHS[start.getMonth()] + " " + start.getFullYear();
    const lastMonth = MONTHS[+last.iso.slice(5, 7) - 1] + " " + last.iso.slice(0, 4);
    return (firstMonth === lastMonth ? firstMonth : firstMonth + " - " + lastMonth).toUpperCase();
  }, [callDays]);

  return (
    <div className="contact-page" ref={rootRef}>
      <div className="page">
        <header className="hdr">
          <p className="eyebrow" data-reveal>Now booking 2027 &amp; 2028</p>
          <h1 className="title" data-reveal>Inquire</h1>
          <p className="subtitle" data-reveal>Tell me what you're planning, and I'll write back myself.</p>
        </header>

        {submitted ? (
          <div className="cp-thanks" id="cp-thanks">
            <p className="thanks-serif">Thank you. I'll write back myself.</p>
            <p className="thanks-sub">Your inquiry is on its way to my inbox.</p>
          </div>
        ) : (
          <form className="stepper" noValidate>
            {/* 1 · YOU */}
            <Step id="you" title="You" state={stepState("you")} onToggle={openStepId} summary={stepSummary("you")}>
              <div className="box join">
                <div className="row">
                  <label className="lbl" htmlFor="you-name">Your name<span className="req">*</span></label>
                  <input id="you-name" className="inp" type="text" autoComplete="name" placeholder="Jane Cooper"
                    value={form.you.name} onChange={(e) => setYou({ name: e.target.value })} />
                </div>
                <div className="row">
                  <label className="lbl" htmlFor="you-email">Email<span className="req">*</span></label>
                  <input id="you-email" className="inp" type="email" autoComplete="email" placeholder="jane@email.com"
                    value={form.you.email} onChange={(e) => setYou({ email: e.target.value })} />
                </div>
                <div className="row">
                  <label className="lbl" htmlFor="you-phone">Phone<span className="req">*</span></label>
                  <input id="you-phone" className="inp" type="tel" autoComplete="tel" placeholder="+1 555 010 9999"
                    value={form.you.phone} onChange={(e) => setYou({ phone: e.target.value })} />
                </div>
              </div>

              <div className="box solo" style={{ marginTop: 24 }}>
                <label className="lbl" htmlFor="you-instagram">Instagram</label>
                <input id="you-instagram" className="inp" type="text" placeholder="@yourhandle"
                  value={form.you.instagram} onChange={(e) => setYou({ instagram: e.target.value })} />
              </div>
              <p className="help" style={{ marginTop: 10 }}>Optional. To recognize you and to tag you later!</p>

              <div style={{ marginTop: 18 }}>
                <button type="button" className="link-add" onClick={() => setYou({ extra: [...form.you.extra, { name: "", email: "", phone: "", instagram: "" }] })}>
                  Add another
                </button>
              </div>
              <div>
                {form.you.extra.map((p, i) => (
                  <div className="person-row" key={i}>
                    <div className="person-top">
                      <span className="person-num">ADDITIONAL CONTACT {i + 1}</span>
                      <button type="button" className="remove-link" onClick={() => setYou({ extra: form.you.extra.filter((_, j) => j !== i) })}>
                        Remove
                      </button>
                    </div>
                    <div className="person-grid">
                      <div className="fld"><label className="lbl">Name</label><input type="text" placeholder="Name" value={p.name} onChange={(e) => setYou({ extra: form.you.extra.map((x, j) => j === i ? { ...x, name: e.target.value } : x) })} /></div>
                      <div className="fld"><label className="lbl">Email</label><input type="email" placeholder="Email" value={p.email} onChange={(e) => setYou({ extra: form.you.extra.map((x, j) => j === i ? { ...x, email: e.target.value } : x) })} /></div>
                      <div className="fld"><label className="lbl">Phone</label><input type="tel" placeholder="Phone" value={p.phone} onChange={(e) => setYou({ extra: form.you.extra.map((x, j) => j === i ? { ...x, phone: e.target.value } : x) })} /></div>
                      <div className="fld"><label className="lbl">Instagram</label><input type="text" placeholder="@handle" value={p.instagram} onChange={(e) => setYou({ extra: form.you.extra.map((x, j) => j === i ? { ...x, instagram: e.target.value } : x) })} /></div>
                    </div>
                  </div>
                ))}
              </div>

              <ContinueBtn next="shoot" onContinue={(n) => validate("you") && openStepId(n)}>On to the shoot</ContinueBtn>
              <Err msg={errors.you} />
            </Step>

            {/* 2 · THE SHOOT */}
            <Step id="shoot" title="The shoot" state={stepState("shoot")} onToggle={openStepId} summary={stepSummary("shoot")}>
              <p className="help">Pick one. The questions below change to match.</p>
              <div className="lbl" style={{ marginTop: 22 }}>What kind of shoot<span className="req">*</span></div>
              <div className="tiles" role="radiogroup" aria-label="Kind of shoot">
                {SHOOT_TILES.map((t) => (
                  <label className={`tile${form.shootType === t.value ? " is-selected" : ""}`} key={t.value}>
                    <input className="cp-vh" type="radio" name="shoot" value={t.value} checked={form.shootType === t.value}
                      onChange={() => setForm((f) => ({ ...f, shootType: t.value }))} />
                    <span className="tile-radio" aria-hidden="true" />
                    <span className="tile-icon" aria-hidden="true">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2"><path d={t.icon} /></svg>
                    </span>
                    <span className="tile-label">{t.label}</span>
                  </label>
                ))}
              </div>
              <ContinueBtn next="others" onContinue={(n) => validate("shoot") && openStepId(n)}>On to when</ContinueBtn>
              <Err msg={errors.shoot} />
            </Step>

            {/* 3 · ANYONE ELSE */}
            <Step id="others" title="Anyone else" state={stepState("others")} onToggle={openStepId} summary={stepSummary("others")}>
              <p className="help">Optional. Skip this if it is just you. Anyone you add here gets their own sign-in to your client portal and can see everything in it: the messages, the quote, the agreement and every detail.</p>
              <button type="button" className="dashed" style={{ marginTop: 22 }}
                onClick={() => setForm((f) => ({ ...f, others: [...f.others, { name: "", email: "", phone: "", role: "Partner" }] }))}>
                <span className="plus">+</span> Add a person
              </button>
              <div>
                {form.others.map((p, i) => (
                  <div className="person-row" key={i}>
                    <div className="person-top">
                      <span className="person-num">PERSON {i + 1}</span>
                      <button type="button" className="remove-link" onClick={() => setForm((f) => ({ ...f, others: f.others.filter((_, j) => j !== i) }))}>
                        Remove
                      </button>
                    </div>
                    <div className="person-grid">
                      <div className="fld"><label className="lbl">Name</label><input type="text" placeholder="Name" value={p.name} onChange={(e) => setForm((f) => ({ ...f, others: f.others.map((x, j) => j === i ? { ...x, name: e.target.value } : x) }))} /></div>
                      <div className="fld"><label className="lbl">Email</label><input type="email" placeholder="Email" value={p.email} onChange={(e) => setForm((f) => ({ ...f, others: f.others.map((x, j) => j === i ? { ...x, email: e.target.value } : x) }))} /></div>
                      <div className="fld">
                        <label className="lbl">Who they are</label>
                        <select value={p.role} onChange={(e) => setForm((f) => ({ ...f, others: f.others.map((x, j) => j === i ? { ...x, role: e.target.value } : x) }))}>
                          {ROLE_OPTIONS.map((o) => <option key={o}>{o}</option>)}
                        </select>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <ContinueBtn next="when" onContinue={(n) => validate("others") && openStepId(n)}>On to when</ContinueBtn>
              <Err msg={errors.others} />
            </Step>

            {/* 4 · WHEN */}
            <Step id="when" title="When" state={stepState("when")} onToggle={openStepId} summary={stepSummary("when")}>
              <p className="help">If the date is not settled yet, put the most likely one.</p>

              <div className="date-row" style={{ marginTop: 22 }}>
                <div className="date-label-wrap">
                  <div className="lbl" id="when-date-lbl">Date<span className="req">*</span></div>
                  <div className="date-input-wrap">
                    <input type="text" placeholder="Pick a date" readOnly autoComplete="off" aria-labelledby="when-date-lbl"
                      value={form.date ? dispDate(form.date) : ""}
                      onFocus={() => openDp("start")} />
                    <button type="button" className="cal-btn" aria-label="Open date picker"
                      onClick={(e) => { e.preventDefault(); e.stopPropagation(); dp && dp.anchor === "start" ? setDp(null) : openDp("start"); }}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4"><rect x="3.5" y="5" width="17" height="15.5" rx="1" /><path d="M3.5 9.5h17M8 3v4M16 3v4" /></svg>
                    </button>
                    {dp && dp.anchor === "start" && (
                      <Picker
                        y={dp.y}
                        m={dp.m}
                        sel={dp.sel}
                        onNav={(dir) => {
                          const min = leadStart();
                          let y = dp.y, m = dp.m + dir;
                          if (m < 0) { m = 11; y--; }
                          if (m > 11) { m = 0; y++; }
                          if (y < min.getFullYear() || (y === min.getFullYear() && m < min.getMonth())) return;
                          setDp((d) => ({ ...d, y, m }));
                        }}
                        onPick={pickDp}
                      />
                    )}
                  </div>
                </div>
                <button type="button" className="link-add date-link" onClick={() => {
                  setForm((f) => ({ ...f, multiDay: !f.multiDay, dateEnd: !f.multiDay ? f.dateEnd : null }));
                  setDp(null);
                }}>
                  {form.multiDay ? "Just one day" : "It runs more than one day"}
                </button>
              </div>

              {form.multiDay && (
                <div className="cp-range-wrap">
                  <div className="lbl" id="when-end-lbl">End date<span className="req">*</span></div>
                  <div className="date-input-wrap">
                    <input type="text" placeholder="Pick an end date" readOnly autoComplete="off" aria-labelledby="when-end-lbl"
                      value={form.dateEnd ? dispDate(form.dateEnd) : ""}
                      onFocus={() => openDp("end")} />
                    <button type="button" className="cal-btn" aria-label="Open end date picker"
                      onClick={(e) => { e.preventDefault(); e.stopPropagation(); dp && dp.anchor === "end" ? setDp(null) : openDp("end"); }}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4"><rect x="3.5" y="5" width="17" height="15.5" rx="1" /><path d="M3.5 9.5h17M8 3v4M16 3v4" /></svg>
                    </button>
                    {dp && dp.anchor === "end" && (
                      <Picker
                        y={dp.y}
                        m={dp.m}
                        sel={dp.sel}
                        onNav={(dir) => {
                          const min = leadStart();
                          let y = dp.y, m = dp.m + dir;
                          if (m < 0) { m = 11; y--; }
                          if (m > 11) { m = 0; y++; }
                          if (y < min.getFullYear() || (y === min.getFullYear() && m < min.getMonth())) return;
                          setDp((d) => ({ ...d, y, m }));
                        }}
                        onPick={pickDp}
                      />
                    )}
                  </div>
                </div>
              )}

              {dp && <div className="dp-backdrop" />}

              <div className="time-pair">
                <div>
                  <label className="lbl" htmlFor="when-start">Start time</label>
                  <div className="time-wrap">
                    <input id="when-start" className="time-field" type="text" readOnly value={form.startTime} autoComplete="off"
                      aria-haspopup="listbox" aria-expanded={timeOpen === "start"}
                      onClick={(e) => { e.stopPropagation(); setTimeOpen(timeOpen === "start" ? null : "start"); }}
                      onFocus={() => setTimeOpen("start")} />
                    {timeOpen === "start" && (
                      <div className="time-list" role="listbox">
                        {timeOptions.map((o) => (
                          <button key={o} type="button" className="time-opt" role="option" onClick={() => { setForm((f) => ({ ...f, startTime: o })); setTimeOpen(null); }}>{o}</button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                <div>
                  <label className="lbl" htmlFor="when-end-time">End time</label>
                  <div className="time-wrap">
                    <input id="when-end-time" className="time-field" type="text" readOnly value={form.endTime} autoComplete="off"
                      aria-haspopup="listbox" aria-expanded={timeOpen === "end"}
                      onClick={(e) => { e.stopPropagation(); setTimeOpen(timeOpen === "end" ? null : "end"); }}
                      onFocus={() => setTimeOpen("end")} />
                    {timeOpen === "end" && (
                      <div className="time-list" role="listbox">
                        {timeOptions.map((o) => (
                          <button key={o} type="button" className="time-opt" role="option" onClick={() => { setForm((f) => ({ ...f, endTime: o })); setTimeOpen(null); }}>{o}</button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <ContinueBtn next="where" onContinue={(n) => validate("when") && openStepId(n)}>On to where</ContinueBtn>
              <Err msg={errors.when} />
            </Step>

            {/* 5 · ESTIMATE */}
            <div className="estimate" data-reveal aria-live="polite">
              <div className="estimate-title">Your estimate</div>
              <div className="estimate-body">
                {estimate ? (
                  <>≈ {CONFIG.currency}{estimate.total.toLocaleString()} <span className="hint">({estimate.label})</span></>
                ) : (
                  <span className="hint">Pick the kind of shoot, the date and the start and end times above. The estimate appears here.</span>
                )}
              </div>
            </div>

            {/* 6 · WHERE */}
            <Step id="where" title="Where" state={stepState("where")} onToggle={openStepId} summary={stepSummary("where")}>
              <div className="fld" style={{ marginBottom: 16 }}>
                <label className="lbl" htmlFor="loc-1-address">Address</label>
                <input id="loc-1-address" type="text" placeholder="Start typing an address or a place" autoComplete="off" style={{ height: 58 }}
                  value={form.locations[0].address} onChange={(e) => setForm((f) => ({ ...f, locations: f.locations.map((l, i) => i === 0 ? { ...l, address: e.target.value } : l) }))} />
              </div>
              <div className="fld">
                <label className="lbl" htmlFor="loc-1-name">Location name</label>
                <input id="loc-1-name" type="text" placeholder="Optional, if the place has a name" style={{ height: 58 }}
                  value={form.locations[0].name} onChange={(e) => setForm((f) => ({ ...f, locations: f.locations.map((l, i) => i === 0 ? { ...l, name: e.target.value } : l) }))} />
              </div>
              <p className="help" style={{ marginTop: 8 }}>Optional. The address above fills this in.</p>

              <button type="button" className="dashed" style={{ marginTop: 22 }}
                onClick={() => setForm((f) => ({ ...f, locations: [...f.locations, { address: "", name: "" }] }))}>
                <span className="plus">+</span> Add another location
              </button>
              <div>
                {form.locations.slice(1).map((loc, i) => (
                  <div className="loc-pair" key={i}>
                    <button type="button" className="remove-link" onClick={() => setForm((f) => ({ ...f, locations: f.locations.filter((_, j) => j !== i + 1) }))}>
                      Remove
                    </button>
                    <div className="fld"><label className="lbl">Address</label><input type="text" placeholder="Start typing an address or a place" value={loc.address} onChange={(e) => setForm((f) => ({ ...f, locations: f.locations.map((x, j) => j === i + 1 ? { ...x, address: e.target.value } : x) }))} /></div>
                    <div className="fld"><label className="lbl">Location name</label><input type="text" placeholder="Optional, if the place has a name" value={loc.name} onChange={(e) => setForm((f) => ({ ...f, locations: f.locations.map((x, j) => j === i + 1 ? { ...x, name: e.target.value } : x) }))} /></div>
                  </div>
                ))}
              </div>

              <ContinueBtn next="call" onContinue={(n) => validate("where") && openStepId(n)}>On to your intro call</ContinueBtn>
              <Err msg={errors.where} />
            </Step>

            {/* 7 · INTRO CALL */}
            <Step id="call" title="Your intro call" state={stepState("call")} onToggle={openStepId} summary={stepSummary("call")}>
              <p className="help">A 15 to 30 minute phone call before anything is decided. Every booking requires one.</p>
              <p className="req-note"><span className="req">*</span> Pick one of the times below before you send.</p>
              <p className="ic-month" id="call-month">{callMonth}</p>
              <div className="ic-wrap">
                <div className="ic-dow" aria-hidden="true">
                  <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span>
                </div>
                <div className="ic-grid" id="call-grid" role="radiogroup" aria-label="Intro call days">
                  {callDays.days.map((d) => {
                    const blocked = CONFIG.introCall.blockedDates.includes(d.iso) || d.iso < toISO(callDays.start);
                    const sel = d.iso === form.introCall.date;
                    const cls = blocked ? "off" : (sel ? "sel" : "");
                    return (
                      <button key={d.iso} type="button" className={`ic-day ${cls}`} disabled={blocked}
                        onClick={() => setForm((f) => ({ ...f, introCall: { date: d.iso, time: "" } }))}>
                        {d.day}
                      </button>
                    );
                  })}
                </div>
              </div>
              <p className="caption">Pick a day, then a time.</p>
              {form.introCall.date && (
                <div className="chips" id="call-chips">
                  {CONFIG.timeSlots.map((t) => (
                    <button key={t} type="button" className={`chip${t === form.introCall.time ? " is-selected" : ""}`}
                      onClick={() => setForm((f) => ({ ...f, introCall: { ...f.introCall, time: t } }))}>
                      {t}
                    </button>
                  ))}
                </div>
              )}
              <ContinueBtn next="note" onContinue={(n) => validate("call") && openStepId(n)}>On to your note</ContinueBtn>
              <Err msg={errors.call} />
            </Step>

            {/* 8 · NOTE */}
            <Step id="note" title="Your note" state={stepState("note")} onToggle={openStepId} summary={stepSummary("note")}>
              <p className="help">This is the part I read first. Rough is fine.</p>
              <div className="fld" style={{ marginTop: 22 }}>
                <label className="lbl" htmlFor="note-text">Your note<span className="req">*</span></label>
                <textarea id="note-text" placeholder="What the shoot is and what you need from it."
                  value={form.note} onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))} />
              </div>
              <div className="fld" style={{ marginTop: 18 }}>
                <label className="lbl" htmlFor="find-us">How did you find us</label>
                <div className="select-wrap">
                  <select id="find-us" style={{ height: 58 }} value={form.source} onChange={(e) => setForm((f) => ({ ...f, source: e.target.value }))}>
                    <option value="Found the website">Found the website</option>
                    <option value="Instagram">Instagram</option>
                    <option value="Referral">Referral</option>
                    <option value="Google">Google</option>
                    <option value="Another photographer/vendor">Another photographer/vendor</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>
              <div className="step-actions submit-area">
                <button type="button" className="btn btn-solid" disabled={sending} onClick={handleSubmit}>
                  {sending ? "Sending…" : "Send the inquiry"}
                </button>
              </div>
              <p className={`submit-error${submitError ? " show" : ""}`} role="alert">{submitError}</p>
              <Err msg={errors.note} />
            </Step>
          </form>
        )}

        <p className="fallback">
          If the form does not load, email <a href={`mailto:${CONFIG.contactEmail}`}>{CONFIG.contactEmail}</a> instead.
        </p>
        <div className="divider" />
        <p className="mq-head">Some of the work</p>
        <div className="marquee" aria-hidden="true">
          <div className="mq-track">
            <div className="mq-half">
              {CLIENTS.map((name) => (
                <span key={name} style={{ display: "contents" }}>
                  <span className="mq-name">{name}</span>
                  <span className="mq-dot">•</span>
                </span>
              ))}
            </div>
            <div className="mq-half">
              {CLIENTS.map((name) => (
                <span key={name} style={{ display: "contents" }}>
                  <span className="mq-name">{name}</span>
                  <span className="mq-dot">•</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* =====================================================================
   DATE PICKER POPOVER
   ===================================================================== */
function Picker({ y, m, sel, onNav, onPick }) {
  const ref = useRef(null);
  const min = leadStart();
  const canPrev = !(y < min.getFullYear() || (y === min.getFullYear() && m <= min.getMonth()));

  const cells = useMemo(() => {
    const first = new Date(y, m, 1);
    const startDow = first.getDay();
    const dimPrev = new Date(y, m, 0).getDate();
    const dim = new Date(y, m + 1, 0).getDate();
    const todayIso = toISO(todayStart());
    const out = [];
    for (let i = 0; i < startDow; i++) {
      out.push({ iso: toISO(new Date(y, m - 1, dimPrev - startDow + 1 + i)), day: dimPrev - startDow + 1 + i, off: true });
    }
    for (let d = 1; d <= dim; d++) {
      const iso = toISO(new Date(y, m, d));
      out.push({ iso, day: d, off: iso < todayIso, today: iso === todayIso });
    }
    let next = 1;
    while (out.length % 7 !== 0) {
      const d = new Date(y, m + 1, next++);
      out.push({ iso: toISO(d), day: d.getDate(), off: true });
    }
    const selA = sel ? sel[0] : null;
    const selB = sel && sel[1] !== undefined ? sel[1] : null;
    out.forEach((c) => {
      c.sel = c.iso === selA || c.iso === selB;
      c.inRange = !c.off && selA && selB && c.iso > selA && c.iso < selB;
    });
    return out;
  }, [y, m, sel]);

  return (
    <div className="picker" ref={ref}>
      <div className="dp-head">
        <button type="button" className="dp-nav" aria-label="Previous month" disabled={!canPrev} aria-disabled={!canPrev}
          onClick={() => onNav(-1)}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M15 6l-6 6 6 6" /></svg>
        </button>
        <span className="dp-month">{MONTHS[m]} {y}</span>
        <button type="button" className="dp-nav" aria-label="Next month" onClick={() => onNav(1)}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M9 6l6 6-6 6" /></svg>
        </button>
      </div>
      <div className="dp-dow">
        {WEEKDAYS_SHORT.map((d) => <span key={d}>{d}</span>)}
      </div>
      <div className="dp-grid">
        {cells.map((c) => (
          <button key={c.iso} type="button"
            className={`dp-day${c.off ? " is-off" : ""}${c.today ? " is-today" : ""}${c.sel ? " is-sel" : ""}${c.inRange ? " in-range" : ""}`}
            disabled={c.off}
            onClick={() => onPick(c.iso)}>
            {c.day}
          </button>
        ))}
      </div>
    </div>
  );
}
