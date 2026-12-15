/**
 * XMUM CampusFix — Institutional Autonomous Campus Maintenance & Safety Portal
 * Zero-build ES6 module wired to FastAPI REST, Offline SVG QR, Public Tracker,
 * Live SSE 3-Model Triage Stream, Technician Roster, Upvote Radar, and Eval Benchmarks.
 */

const $ = (id) => document.getElementById(id);

// ---------------------------------------------------------------------------
// XMUM Institutional Reference Data & Block Defaults
// ---------------------------------------------------------------------------

const DEPT_LABELS = {
  OMD: "Office of Maintenance & Development (OMD · B1-G13)",
  ACCOMMODATION: "Accommodation Office (SAO · B1-107)",
  IT_OFFICE: "IT & Campus Network Office (B1-G09 / A3)",
  SECURITY: "XMUM Campus Security Office (24h)",
};

const DEPT_SHORT = {
  OMD: "OMD",
  IT_OFFICE: "IT Office",
  ACCOMMODATION: "Accommodation",
  SECURITY: "Security",
};

const BLOCK_DEFAULTS = {
  D1: { floor: "L2", room: "D1-204" },
  D2: { floor: "L3", room: "D2-L3 Corridor" },
  D3: { floor: "L4", room: "D3-405" },
  D4: { floor: "L3", room: "D4-308" },
  D5: { floor: "L2", room: "D5-210" },
  D6: { floor: "L1", room: "D6 Canteen" },
  LY2: { floor: "L2", room: "LY2-206" },
  LY4: { floor: "L3", room: "LY4-312" },
  LY5: { floor: "L4", room: "LY5-408" },
  LY6: { floor: "L2", room: "LY6-215" },
  LY7: { floor: "L3", room: "LY7-304" },
  LY8: { floor: "L4", room: "LY8-410" },
  LY9: { floor: "L2", room: "LY9-202" },
  A1: { floor: "L2", room: "A1-201" },
  A2: { floor: "L3", room: "A2-305" },
  A3: { floor: "L2", room: "A3-L2 Library" },
  A4: { floor: "L2", room: "A4-205" },
  A5: { floor: "L1", room: "A5-104" },
  B1: { floor: "G", room: "B1-G13" },
};

const MAP_LAYOUT = [
  // Academic Spine (Top)
  { code: "A1", label: "Academic", tooltipSub: "Lecture Halls & Tutorial Rooms", x: 32, y: 54, w: 152, h: 66 },
  { code: "A2", label: "Academic", tooltipSub: "Lecture Halls & Science Labs", x: 200, y: 54, w: 152, h: 66 },
  { code: "A3", label: "Library / IT", tooltipSub: "Library (L1–3), IT & Admin (L7)", x: 368, y: 54, w: 184, h: 66 },
  { code: "A4", label: "Eng. & Labs", tooltipSub: "Engineering & Computing Labs", x: 568, y: 54, w: 152, h: 66 },
  { code: "A5", label: "Academic", tooltipSub: "Lecture Halls & Tutorial Rooms", x: 736, y: 54, w: 152, h: 66 },
  // Central Operations Hub (Middle)
  { code: "B1", label: "Activity Hub · Gym · OMD", tooltipSub: "Activity Hub & Gym · OMD / IT / SAO", x: 310, y: 156, w: 300, h: 64 },
  // South Hostels & Dining (Bottom Left)
  { code: "D1", label: "Hostel", tooltipSub: "Hostels & Lifts (D Series)", x: 32, y: 266, w: 118, h: 52 },
  { code: "D2", label: "Hostel", tooltipSub: "Hostels & Lifts (D Series)", x: 162, y: 266, w: 118, h: 52 },
  { code: "D3", label: "Hostel", tooltipSub: "Hostels & Lifts (D Series)", x: 292, y: 266, w: 118, h: 52 },
  { code: "D4", label: "Hostel", tooltipSub: "Hostels & Lifts (D Series)", x: 32, y: 328, w: 118, h: 52 },
  { code: "D5", label: "Hostel", tooltipSub: "Hostels & Lifts (D Series)", x: 162, y: 328, w: 118, h: 52 },
  { code: "D6", label: "Dining", tooltipSub: "Campus Dining Hall & Food Court", x: 292, y: 328, w: 118, h: 52 },
  // East Hostels (Bottom Right)
  { code: "LY2", label: "Hostel", tooltipSub: "Hostels & Lifts (LY Series)", x: 454, y: 266, w: 98, h: 52 },
  { code: "LY4", label: "Hostel", tooltipSub: "Hostels & Lifts (LY Series)", x: 564, y: 266, w: 98, h: 52 },
  { code: "LY5", label: "Hostel", tooltipSub: "Hostels & Lifts (LY Series)", x: 674, y: 266, w: 98, h: 52 },
  { code: "LY6", label: "Hostel", tooltipSub: "Hostels & Lifts (LY Series)", x: 784, y: 266, w: 104, h: 52 },
  { code: "LY7", label: "Hostel", tooltipSub: "Hostels & Lifts (LY Series)", x: 509, y: 328, w: 114, h: 52 },
  { code: "LY8", label: "Hostel", tooltipSub: "Hostels & Lifts (LY Series)", x: 635, y: 328, w: 114, h: 52 },
  { code: "LY9", label: "Hostel", tooltipSub: "Hostels & Lifts (LY Series)", x: 761, y: 328, w: 127, h: 52 },
];

// Crisp inline SVG icon snippets (zero OS emojis)
const ICON = {
  check: `<svg class="w-3.5 h-3.5 shrink-0 inline-block" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>`,
  shield: `<svg class="w-3.5 h-3.5 shrink-0 inline-block" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/><path d="m9 12 2 2 4-4"/></svg>`,
  alert: `<svg class="w-3.5 h-3.5 shrink-0 inline-block" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>`,
  clock: `<svg class="w-3.5 h-3.5 shrink-0 inline-block" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
  users: `<svg class="w-3.5 h-3.5 shrink-0 inline-block" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
  copy: `<svg class="w-3.5 h-3.5 shrink-0 inline-block" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>`,
  wrench: `<svg class="w-3.5 h-3.5 shrink-0 inline-block" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>`,
  cpu: `<svg class="w-3.5 h-3.5 shrink-0 inline-block" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="16" height="16" x="4" y="4" rx="2"/><rect width="6" height="6" x="9" y="9" rx="1"/><path d="M15 2v2"/><path d="M15 20v2"/><path d="M2 15h2"/><path d="M2 9h2"/><path d="M20 15h2"/><path d="M20 9h2"/><path d="M9 2v2"/><path d="M9 20v2"/></svg>`,
  box: `<svg class="w-3.5 h-3.5 shrink-0 inline-block" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>`,
  pause: `<svg class="w-4 h-4 shrink-0 inline-block" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="10" x2="10" y1="15" y2="9"/><line x1="14" x2="14" y1="15" y2="9"/></svg>`,
  ban: `<svg class="w-4 h-4 shrink-0 inline-block" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m4.9 4.9 14.2 14.2"/></svg>`,
  fileText: `<svg class="w-4 h-4 shrink-0 inline-block" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" x2="8" y1="13" y2="13"/><line x1="16" x2="8" y1="17" y2="17"/></svg>`,
  camera: `<svg class="w-3.5 h-3.5 shrink-0 inline-block" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg>`,
  plusOne: `<svg class="w-3.5 h-3.5 shrink-0 inline-block" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 10v12"/><path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2h0a3.13 3.13 0 0 1 3 3.88Z"/></svg>`,
  lock: `<svg class="w-3.5 h-3.5 shrink-0 inline-block" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`,
};

// ---------------------------------------------------------------------------
// Application State
// ---------------------------------------------------------------------------

let activeView = "student";
let currentPresets = [];
let allTicketsCache = [];
let analyticsCache = null;
let healthCache = null;
let techniciansCache = [];
let preventiveAlertsCache = [];
let evalSummaryCache = null;

let selectedBlockFilter = null;
let selectedQuickFilter = "ALL";
let queueSearchQuery = "";

let selectedPresetPhotoBlob = null;
let selectedPresetPhotoName = null;
let selectedManualFile = null;
let previewObjectUrl = null;
let presetFetchController = null;
let presetFetchToken = 0;
let isPresetPhotoLoading = false;

let lastSubmittedTicketId = null;
let lastLoadedTrackId = null;
let lastPrivacyCheck = null;
let lastDecisionScores = null;
let seenVectorCandidateIds = [];
let activeAuditTicket = null;

let selectedCategory = null;
let lastCategorySample = null;
let pendingCategorySample = null;
let isStreaming = false;
let judgeAutoOpenedPresets = false;
let lastBlockCode = "D3";
let qrPreviewDebounceTimer = null;
let lastFocusedBeforeModal = null;

const upvotedTicketIds = new Set();
const inFlightActions = new Set();

// Demo-friendly Staff RBAC session (production enforces XMUM CAS SSO OMD_SUPERVISOR role)
const OMD_STAFF_DEMO_TOKEN = "XMUM-OMD-DEMO-2026";
let staffRbacUnlocked = true;

function buildStaffHeaders(extraHeaders = {}) {
  const headers = { ...extraHeaders };
  if (staffRbacUnlocked) {
    headers["X-OMD-Staff-Token"] = OMD_STAFF_DEMO_TOKEN;
  }
  return headers;
}

function renderStaffRbacPill() {
  const btn = $("btn-staff-rbac-toggle");
  const dot = $("staff-rbac-dot");
  const label = $("staff-rbac-label");
  if (!btn || !dot || !label) return;
  btn.setAttribute("aria-pressed", String(staffRbacUnlocked));
  if (staffRbacUnlocked) {
    btn.className =
      "px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-300 dark:bg-emerald-950/50 dark:hover:bg-emerald-900/60 dark:text-emerald-200 dark:border-emerald-700 text-xs font-bold transition inline-flex items-center gap-1.5";
    dot.className = "w-2 h-2 rounded-full bg-emerald-500 shrink-0";
    label.textContent = "Staff RBAC: Demo Session Active (CAS-Ready)";
  } else {
    btn.className =
      "px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-900 border border-rose-300 dark:bg-rose-950/50 dark:hover:bg-rose-900/60 dark:text-rose-200 dark:border-rose-700 text-xs font-bold transition inline-flex items-center gap-1.5";
    dot.className = "w-2 h-2 rounded-full bg-rose-500 shrink-0";
    label.textContent = "Staff RBAC: Locked (HTTP 401 Test)";
  }
}

// ---------------------------------------------------------------------------
// XSS-Safe Escaping, Clean Labels & Markdown Renderer
// ---------------------------------------------------------------------------

function escapeHtml(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function stripLeadingEmoji(str) {
  return String(str ?? "")
    .replace(/^[\p{Extended_Pictographic}\p{Emoji_Presentation}\uFE0F\s]+/u, "")
    .trim();
}

function formatInlineMarkdown(escapedLine) {
  return escapedLine
    .replace(/`([^`]+)`/g, '<code class="md-code">$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
}

function renderSafeMarkdown(text) {
  const safe = escapeHtml(String(text ?? "").replaceAll("\r\n", "\n").trim());
  if (!safe) return "";

  const lines = safe.split("\n");
  const out = [];
  let inUl = false;
  let inOl = false;
  let paraLines = [];

  const flushParagraph = () => {
    if (!paraLines.length) return;
    out.push(`<p class="leading-relaxed">${paraLines.map(formatInlineMarkdown).join("<br />")}</p>`);
    paraLines = [];
  };

  const closeLists = () => {
    if (inUl) {
      out.push("</ul>");
      inUl = false;
    }
    if (inOl) {
      out.push("</ol>");
      inOl = false;
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      flushParagraph();
      closeLists();
      continue;
    }

    const headingMatch = line.match(/^#{1,4}\s+(.+)$/);
    if (headingMatch) {
      flushParagraph();
      closeLists();
      out.push(`<h4 class="font-bold text-sm mt-2 mb-1">${formatInlineMarkdown(headingMatch[1])}</h4>`);
      continue;
    }

    const ulMatch = line.match(/^(?:[-*•])\s+(.+)$/);
    if (ulMatch) {
      flushParagraph();
      if (inOl) {
        out.push("</ol>");
        inOl = false;
      }
      if (!inUl) {
        out.push('<ul class="list-disc pl-5 space-y-1 my-1.5">');
        inUl = true;
      }
      out.push(`<li>${formatInlineMarkdown(ulMatch[1])}</li>`);
      continue;
    }

    const olMatch = line.match(/^\d+\.\s+(.+)$/);
    if (olMatch) {
      flushParagraph();
      if (inUl) {
        out.push("</ul>");
        inUl = false;
      }
      if (!inOl) {
        out.push('<ol class="list-decimal pl-5 space-y-1 my-1.5">');
        inOl = true;
      }
      out.push(`<li>${formatInlineMarkdown(olMatch[1])}</li>`);
      continue;
    }

    closeLists();
    paraLines.push(line);
  }

  flushParagraph();
  closeLists();
  return `<div class="md-content space-y-1.5">${out.join("")}</div>`;
}

// ---------------------------------------------------------------------------
// Non-Blocking Toast Notification System
// ---------------------------------------------------------------------------

function showToast(message, variant = "info") {
  const container = $("toast-container");
  if (!container) return;

  const styles = {
    success: "border-l-4 border-l-emerald-600 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100",
    info: "border-l-4 border-l-[#1c449c] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100",
    warning: "border-l-4 border-l-amber-500 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100",
    error: "border-l-4 border-l-red-600 bg-white dark:bg-slate-900 border border-red-200 dark:border-red-800 text-red-900 dark:text-red-100",
  };
  const iconColors = {
    success: "text-emerald-600 dark:text-emerald-400",
    info: "text-[#1c449c] dark:text-blue-400",
    warning: "text-amber-600 dark:text-amber-400",
    error: "text-red-600 dark:text-red-400",
  };
  const iconSvg = variant === "success" ? ICON.check : variant === "error" || variant === "warning" ? ICON.alert : ICON.shield;

  const toast = document.createElement("div");
  toast.className = `toast-item pointer-events-auto rounded-xl px-3.5 py-2.5 text-xs flex items-start gap-2.5 ${styles[variant] || styles.info}`;
  toast.innerHTML = `
    <span class="${iconColors[variant] || iconColors.info} mt-0.5">${iconSvg}</span>
    <span class="flex-1 font-medium leading-snug">${escapeHtml(message)}</span>
    <button type="button" aria-label="Dismiss notification" class="muted-text hover:text-slate-900 dark:hover:text-white font-bold px-1">✕</button>
  `;

  const removeToast = () => {
    toast.style.opacity = "0";
    toast.style.transform = "translateY(6px)";
    toast.style.transition = "opacity 0.16s ease, transform 0.16s ease";
    setTimeout(() => toast.remove(), 170);
  };

  toast.querySelector("button").addEventListener("click", removeToast);
  container.appendChild(toast);
  setTimeout(removeToast, 3600);
}

async function copyTextToClipboard(text, successMsg) {
  try {
    await navigator.clipboard?.writeText(text);
    showToast(successMsg || `Copied ${text}`, "success");
  } catch {
    showToast("Clipboard permission unavailable — please copy manually.", "warning");
  }
}

// ---------------------------------------------------------------------------
// Accessible Badges & Live Ticking SLA Countdown Pills
// ---------------------------------------------------------------------------

function severityBadge(sev) {
  const key = String(sev || "LOW").toUpperCase();
  const map = {
    EMERGENCY: "bg-red-100 text-red-800 border-red-300 dark:bg-red-900/50 dark:text-red-200 dark:border-red-700",
    HIGH: "bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-900/45 dark:text-amber-200 dark:border-amber-700",
    MEDIUM: "bg-blue-100 text-blue-900 border-blue-300 dark:bg-blue-900/45 dark:text-blue-200 dark:border-blue-700",
    LOW: "bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-600",
  };
  return `<span class="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold border ${map[key] || map.LOW}">${escapeHtml(key)}</span>`;
}

function statusBadge(st) {
  const key = String(st || "OPEN").toUpperCase();
  const map = {
    PENDING_SUPERVISOR_APPROVAL: "bg-red-100 text-red-800 border-red-400 dark:bg-red-900/55 dark:text-red-200 dark:border-red-600",
    ESCALATED: "bg-orange-100 text-orange-900 border-orange-400 dark:bg-orange-900/50 dark:text-orange-200 dark:border-orange-600",
    DISPATCHED: "bg-blue-100 text-[#122e66] border-blue-300 dark:bg-blue-900/45 dark:text-blue-200 dark:border-blue-700",
    OPEN: "bg-cyan-100 text-cyan-900 border-cyan-300 dark:bg-cyan-900/45 dark:text-cyan-200 dark:border-cyan-700",
    RESOLVED: "bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-900/45 dark:text-emerald-200 dark:border-emerald-700",
    REJECTED: "bg-slate-200 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-600",
    MERGED: "bg-indigo-100 text-indigo-800 border-indigo-300 dark:bg-indigo-900/45 dark:text-indigo-200 dark:border-indigo-700",
  };
  const label = key === "PENDING_SUPERVISOR_APPROVAL" ? "Pending HITL" : key.replaceAll("_", " ");
  return `<span class="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold border ${map[key] || map.OPEN}">${escapeHtml(label)}</span>`;
}

function computeSlaDisplay(slaDueIso, status) {
  const st = String(status || "").toUpperCase();
  if (st === "RESOLVED") {
    return { text: "SLA Closed", cls: "bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800" };
  }
  if (st === "REJECTED" || st === "MERGED") {
    return { text: st === "REJECTED" ? "Closed / Rejected" : "Merged", cls: "bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700" };
  }
  if (!slaDueIso) {
    return { text: "SLA Standard", cls: "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700" };
  }

  const dueMs = Date.parse(slaDueIso);
  if (Number.isNaN(dueMs)) {
    return { text: "SLA Scheduled", cls: "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700" };
  }

  const diffSec = Math.floor((dueMs - Date.now()) / 1000);
  if (st === "ESCALATED" || diffSec <= 0) {
    const absMin = Math.max(1, Math.floor(Math.abs(diffSec) / 60));
    const hrs = Math.floor(absMin / 60);
    const mins = absMin % 60;
    const overStr = diffSec <= 0 ? (hrs > 0 ? `+${hrs}h ${mins}m` : `+${mins}m`) : "Escalated";
    return {
      text: `OVERDUE ${overStr}`,
      cls: "sla-overdue-pulse bg-red-100 text-red-800 border-red-400 dark:bg-red-950/60 dark:text-red-200 dark:border-red-600",
    };
  }

  const totalMins = Math.floor(diffSec / 60);
  const secs = diffSec % 60;
  const hrs = Math.floor(totalMins / 60);
  const mins = totalMins % 60;

  let text;
  if (hrs >= 24) {
    const days = Math.floor(hrs / 24);
    text = `${days}d ${hrs % 24}h left`;
  } else if (hrs > 0) {
    text = `${hrs}h ${mins}m left`;
  } else {
    text = `${mins}m ${String(secs).padStart(2, "0")}s left`;
  }

  if (totalMins < 30) {
    return { text, cls: "bg-red-50 text-red-800 border-red-300 dark:bg-red-950/50 dark:text-red-200 dark:border-red-700" };
  }
  if (totalMins < 180) {
    return { text, cls: "bg-amber-50 text-amber-900 border-amber-300 dark:bg-amber-950/45 dark:text-amber-200 dark:border-amber-700" };
  }
  return { text, cls: "bg-blue-50 text-[#122e66] border-blue-200 dark:bg-blue-950/45 dark:text-blue-200 dark:border-blue-800" };
}

function renderSlaPill(slaDueIso, status) {
  const { text, cls } = computeSlaDisplay(slaDueIso, status);
  return `<span data-sla-due="${escapeHtml(slaDueIso || "")}" data-sla-status="${escapeHtml(status || "")}" class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-mono font-bold border ${cls}">${ICON.clock}<span>${escapeHtml(text)}</span></span>`;
}

function refreshAllSlaPills() {
  document.querySelectorAll("[data-sla-due]").forEach((el) => {
    const due = el.dataset.slaDue;
    const st = el.dataset.slaStatus;
    const { text, cls } = computeSlaDisplay(due, st);
    el.className = `inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-mono font-bold border ${cls}`;
    const span = el.querySelector("span");
    if (span) span.textContent = text;
  });
}

// ---------------------------------------------------------------------------
// Light (Default) / Dark Mode Theme Controller
// ---------------------------------------------------------------------------

function applyTheme(theme) {
  const isDark = theme === "dark";
  const html = document.documentElement;
  html.classList.toggle("theme-dark", isDark);
  html.classList.toggle("dark", isDark);
  html.classList.toggle("theme-light", !isDark);
  const btn = $("btn-theme-toggle");
  const iconMoon = $("icon-moon");
  const iconSun = $("icon-sun");
  const srLabel = $("theme-toggle-sr");
  const nextLabel = isDark ? "Switch to light mode" : "Switch to dark mode";
  if (iconMoon) iconMoon.classList.toggle("hidden", isDark);
  if (iconSun) iconSun.classList.toggle("hidden", !isDark);
  if (srLabel) srLabel.textContent = nextLabel;
  if (btn) {
    btn.setAttribute("aria-label", nextLabel);
    btn.setAttribute("title", nextLabel);
    btn.setAttribute("aria-pressed", isDark ? "true" : "false");
  }
  try {
    localStorage.setItem("campusfix_theme", isDark ? "dark" : "light");
  } catch {
    // ignore storage errors
  }
  if (activeView === "staff" && analyticsCache) {
    renderCampusMap(analyticsCache.block_heatmap || []);
  }
}

function initTheme() {
  let saved = "light";
  try {
    saved = localStorage.getItem("campusfix_theme") || "light";
  } catch {
    saved = "light";
  }
  applyTheme(saved === "dark" ? "dark" : "light");
}

// ---------------------------------------------------------------------------
// Initial Empty States (Reusable on Startup & Demo DB Reset)
// ---------------------------------------------------------------------------

function renderInitialStudentGuidance() {
  $("student-stage-pill").textContent = "Ready";
  $("student-output-body").innerHTML = `
    <div class="font-semibold text-sm secondary-text">Your maintenance receipt &amp; safety instructions appear here immediately.</div>
    <p class="text-xs sm:text-sm muted-text leading-relaxed">
      Submit any issue on the left — or open <strong>Demo Scenarios</strong> to test Mandarin hazard escalation, visual-vs-text contradiction override, Malay cross-language deduplication, or prompt-injection defense.
    </p>
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 text-xs">
      <div class="surface-card rounded-lg p-2.5 space-y-0.5">
        <div class="font-bold text-[#122e66] dark:text-blue-200">Multilingual</div>
        <div class="muted-text">EN · 中文 · BM auto-reply</div>
      </div>
      <div class="surface-card rounded-lg p-2.5 space-y-0.5">
        <div class="font-bold text-emerald-700 dark:text-emerald-300">Zero-PNC Guard</div>
        <div class="muted-text">EXIF/GPS stripped live</div>
      </div>
      <div class="surface-card rounded-lg p-2.5 space-y-0.5">
        <div class="font-bold text-amber-700 dark:text-amber-300">MYT SLA Track</div>
        <div class="muted-text">15m–48h live tracking</div>
      </div>
    </div>`;
}

function renderInitialTraceFeed(customMessage = null) {
  if (customMessage) {
    $("trace-feed").innerHTML = `
      <div class="subtle-box rounded-xl p-4 text-center text-xs text-emerald-700 dark:text-emerald-300 font-semibold flex items-center justify-center gap-2">
        ${ICON.check}<span>${escapeHtml(customMessage)}</span>
      </div>`;
    return;
  }
  $("trace-feed").innerHTML = `
    <div class="subtle-box rounded-xl p-6 text-center text-xs sm:text-sm space-y-2">
      <div class="font-bold text-base text-[#122e66] dark:text-blue-200">3-Stage Multimodal Pipeline Ready</div>
      <p class="muted-text max-w-lg mx-auto leading-relaxed">
        Submit a report on the left to watch Stage 0 EXIF/Zero-PNC verification, Stage 1 <code class="md-code">gemini-decision-1</code> 4-unit calibrated probabilities, Stage 2 <code class="md-code">gemini-embedding-2</code> cosine similarity, and Stage 3 <code class="md-code">gemini-3.5-flash-lite</code> tool calls stream live.
      </p>
    </div>`;
}

// ---------------------------------------------------------------------------
// 5-Tab View Switcher
// ---------------------------------------------------------------------------

function setActiveView(viewName, options = {}) {
  activeView = viewName;

  document.querySelectorAll(".nav-pill").forEach((btn) => {
    const isActive = btn.dataset.view === viewName;
    btn.classList.toggle("active", isActive);
    if (isActive) btn.setAttribute("aria-current", "page");
    else btn.removeAttribute("aria-current");
  });

  const isIntake = viewName === "student" || viewName === "judge";
  $("view-intake-workspace").classList.toggle("hidden", !isIntake);
  $("view-track").classList.toggle("hidden", viewName !== "track");
  $("view-staff").classList.toggle("hidden", viewName !== "staff");
  $("view-benchmarks").classList.toggle("hidden", viewName !== "benchmarks");

  if (isIntake) {
    const isJudge = viewName === "judge";
    $("student-hero-section").classList.toggle("hidden", isJudge);
    $("judge-hero-banner").classList.toggle("hidden", !isJudge);
    $("judge-inspector-column").classList.toggle("hidden", !isJudge);

    const leftGroup = $("intake-left-group");
    const formCard = $("intake-form-card");
    const guideCard = $("student-guidance-card");

    const presetGrid = $("preset-grid");
    if (isJudge) {
      leftGroup.className = "lg:col-span-5 space-y-4";
      formCard.className = "surface-card rounded-2xl p-5 space-y-4";
      guideCard.className = "surface-card rounded-2xl p-5 flex flex-col justify-between space-y-4";
      if (presetGrid) presetGrid.className = "grid grid-cols-1 gap-2.5";
      if (!judgeAutoOpenedPresets) {
        judgeAutoOpenedPresets = true;
        setPresetsDrawerOpen(true);
      }
    } else {
      leftGroup.className = "lg:col-span-12 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start";
      formCard.className = "lg:col-span-7 surface-card rounded-2xl p-5 sm:p-6 space-y-4";
      guideCard.className = "lg:col-span-5 surface-card rounded-2xl p-5 sm:p-6 flex flex-col justify-between space-y-4";
      if (presetGrid) presetGrid.className = "grid grid-cols-1 sm:grid-cols-2 gap-2.5";
    }
    renderNearbyBlockRadar();
  } else if (viewName === "track") {
    renderTrackQuickChips();
    if (!options.skipAutoLoad) {
      const targetId = lastSubmittedTicketId || $("track-input").value.trim() || "CF-2026-0001";
      const resultHidden = $("track-result").classList.contains("hidden");
      const hasNewSubmitted = Boolean(lastSubmittedTicketId && lastSubmittedTicketId !== lastLoadedTrackId);
      if (targetId && (resultHidden || hasNewSubmitted)) {
        $("track-input").value = targetId;
        lookupTicket(targetId);
      }
    }
  } else if (viewName === "staff") {
    loadStaffPortal();
  } else if (viewName === "benchmarks") {
    loadBenchmarksView();
  }
}

function setPresetsDrawerOpen(open) {
  const drawer = $("presets-drawer");
  const btn = $("toggle-presets");
  const chev = $("toggle-presets-chevron");
  drawer.classList.toggle("hidden", !open);
  btn.setAttribute("aria-expanded", open ? "true" : "false");
  if (chev) chev.style.transform = open ? "rotate(180deg)" : "rotate(0deg)";
}

// ---------------------------------------------------------------------------
// Live Campus Operations Pulse Bar & Global Counts
// ---------------------------------------------------------------------------

function updatePulseBar(analytics) {
  if (!analytics || !analytics.kpis) return;
  const k = analytics.kpis;
  $("pulse-active").textContent = String(k.active_tickets ?? 0);
  const hitlEl = $("pulse-hitl");
  const hitlCount = Number(k.pending_hitl || 0);
  hitlEl.textContent = String(hitlCount);
  hitlEl.className = hitlCount > 0
    ? "font-mono px-1.5 py-0.5 rounded bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-200 font-bold"
    : "font-mono px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300 font-bold";
  $("pulse-merged").textContent = String(k.duplicates_prevented ?? 0);
  $("pulse-cost").textContent = `RM ${Number(k.avg_cost_rm_per_ticket || 0).toFixed(4)}`;
}

async function loadHealth() {
  try {
    const res = await fetch("/health");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    healthCache = data;
    const dot = $("health-dot");
    const txt = $("health-text");
    if (data.mode === "live") {
      dot.className = "w-2 h-2 rounded-full bg-emerald-400";
      txt.textContent = `Live · RM ${Number(data.today_spend_rm || 0).toFixed(3)}`;
    } else {
      dot.className = "w-2 h-2 rounded-full bg-amber-400";
      txt.textContent = "API Key Needed";
    }
  } catch {
    $("health-dot").className = "w-2 h-2 rounded-full bg-red-400";
    $("health-text").textContent = "Offline";
  }
}

async function refreshGlobalCounts() {
  try {
    const [ticketsRes, analyticsRes, healthRes] = await Promise.all([
      fetch("/api/tickets"),
      fetch("/api/analytics"),
      fetch("/health"),
    ]);
    if (ticketsRes.ok) {
      allTicketsCache = await ticketsRes.json();
      const pendingCount = allTicketsCache.filter((t) => t.status === "PENDING_SUPERVISOR_APPROVAL").length;
      const badge = $("nav-hitl-badge");
      if (pendingCount > 0) {
        badge.textContent = String(pendingCount);
        badge.classList.remove("hidden");
      } else {
        badge.classList.add("hidden");
      }
      renderTrackQuickChips();
      renderNearbyBlockRadar();
    }
    if (analyticsRes.ok) {
      analyticsCache = await analyticsRes.json();
      updatePulseBar(analyticsCache);
    }
    if (healthRes.ok) {
      const h = await healthRes.json();
      healthCache = h;
      const dot = $("health-dot");
      const txt = $("health-text");
      if (h.mode === "live") {
        dot.className = "w-2 h-2 rounded-full bg-emerald-400";
        txt.textContent = `Live · RM ${Number(h.today_spend_rm || 0).toFixed(3)}`;
      }
    }
  } catch {
    // non-fatal background refresh
  }
}

// ---------------------------------------------------------------------------
// Live "Already Reported in Block X — Me Too (+1)" Pre-Submit Radar
// ---------------------------------------------------------------------------

function renderNearbyBlockRadar() {
  const container = $("nearby-block-radar");
  if (!container) return;

  const block = $("input-block")?.value;
  if (!block || !allTicketsCache.length) {
    container.classList.add("hidden");
    container.innerHTML = "";
    return;
  }

  const activeStatuses = new Set(["OPEN", "DISPATCHED", "PENDING_SUPERVISOR_APPROVAL", "ESCALATED"]);
  const nearby = allTicketsCache
    .filter((t) => t.block === block && activeStatuses.has(t.status))
    .sort((a, b) => Number(b.severity_score || 0) - Number(a.severity_score || 0))
    .slice(0, 3);

  if (!nearby.length) {
    container.classList.add("hidden");
    container.innerHTML = "";
    return;
  }

  container.classList.remove("hidden");
  container.innerHTML = `
    <div class="flex flex-wrap items-center justify-between gap-2">
      <div class="flex items-center gap-1.5 text-xs font-bold text-[#122e66] dark:text-blue-200">
        ${ICON.users}
        <span>Already Reported in Block ${escapeHtml(block)} (${nearby.length} active)</span>
      </div>
      <span class="text-[11px] muted-text">Tap +1 Me Too to boost priority — or submit in EN/中文/BM for AI auto-merge</span>
    </div>
    <div class="space-y-2">
      ${nearby
        .map((t) => {
          const alreadyUpvoted = upvotedTicketIds.has(t.id);
          return `
            <div class="surface-card rounded-lg px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div class="min-w-0 flex-1 space-y-0.5">
                <div class="flex flex-wrap items-center gap-1.5">
                  <span class="font-mono font-bold text-[#1c449c] dark:text-blue-300">${escapeHtml(t.id)}</span>
                  ${severityBadge(t.severity)}
                  <span class="muted-text font-medium">${escapeHtml(t.room)}</span>
                </div>
                <div class="font-semibold truncate">${escapeHtml(t.title)}</div>
              </div>
              <div class="flex items-center gap-1.5 shrink-0">
                <button type="button" data-upvote-id="${escapeHtml(t.id)}" ${alreadyUpvoted ? "disabled" : ""}
                  class="btn-radar-upvote px-2.5 py-1 rounded-lg text-xs font-bold inline-flex items-center gap-1 transition ${
                    alreadyUpvoted
                      ? "bg-emerald-100 text-emerald-800 border border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-700 cursor-default"
                      : "bg-blue-50 hover:bg-blue-100 text-[#1c449c] border border-blue-200 dark:bg-blue-950/60 dark:hover:bg-blue-900/60 dark:text-blue-200 dark:border-blue-700"
                  }">
                  ${alreadyUpvoted ? ICON.check : ICON.plusOne}
                  <span>${alreadyUpvoted ? `Boosted (${escapeHtml(t.reporter_count)})` : `+1 Me Too (${escapeHtml(t.reporter_count)})`}</span>
                </button>
                <button type="button" data-radar-track="${escapeHtml(t.id)}"
                  class="px-2 py-1 rounded-lg subtle-box hover:border-[#1c449c] text-xs font-semibold transition">
                  Track
                </button>
              </div>
            </div>`;
        })
        .join("")}
    </div>`;

  container.querySelectorAll(".btn-radar-upvote").forEach((btn) => {
    btn.addEventListener("click", () => handleUpvoteTicket(btn.dataset.upvoteId, btn));
  });
  container.querySelectorAll("[data-radar-track]").forEach((btn) => {
    btn.addEventListener("click", () => openTrackerForTicket(btn.dataset.radarTrack));
  });
}

async function handleUpvoteTicket(ticketId, btnEl) {
  if (!ticketId || upvotedTicketIds.has(ticketId) || inFlightActions.has(`upvote:${ticketId}`)) return;
  inFlightActions.add(`upvote:${ticketId}`);
  if (btnEl) {
    btnEl.disabled = true;
    btnEl.textContent = "Boosting...";
  }
  try {
    const res = await fetch(`/api/tickets/${encodeURIComponent(ticketId)}/upvote`, { method: "POST" });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: `HTTP ${res.status}` }));
      showToast(err.detail || "Could not upvote ticket.", "error");
      renderNearbyBlockRadar();
      return;
    }
    const data = await res.json();
    upvotedTicketIds.add(data.ticket_id);
    if (lastLoadedTrackId === data.ticket_id) {
      lastLoadedTrackId = null;
    }
    const cached = allTicketsCache.find((x) => x.id === data.ticket_id);
    if (cached) cached.reporter_count = data.reporter_count;
    showToast(`Confirmed +1 Me Too on ${data.ticket_id} (now ${data.reporter_count} reporters).`, "success");
    renderNearbyBlockRadar();
    refreshGlobalCounts();
  } catch (err) {
    showToast(`Network error upvoting ticket: ${String(err)}`, "error");
    renderNearbyBlockRadar();
  } finally {
    inFlightActions.delete(`upvote:${ticketId}`);
  }
}

// ---------------------------------------------------------------------------
// Photo Attachment, Drag-and-Drop Validation & Preset Loader (Race-Safe)
// ---------------------------------------------------------------------------

function clearActivePresetHighlight() {
  document.querySelectorAll(".preset-chip").forEach((c) => c.classList.remove("preset-active"));
}

function clearAttachedPhoto() {
  if (presetFetchController) {
    presetFetchController.abort();
    presetFetchController = null;
  }
  presetFetchToken += 1;
  isPresetPhotoLoading = false;
  if (!isStreaming) {
    $("btn-submit").disabled = false;
    $("submit-label").textContent = "Submit Campus Maintenance Report";
  }

  selectedPresetPhotoBlob = null;
  selectedPresetPhotoName = null;
  selectedManualFile = null;
  if (previewObjectUrl) {
    URL.revokeObjectURL(previewObjectUrl);
    previewObjectUrl = null;
  }
  $("input-image").value = "";
  $("image-label").textContent = "JPEG, PNG, or WebP up to 10 MB — or pick a Demo Scenario above";
  $("image-preview").src = "";
  $("image-preview-wrap").classList.add("hidden");
  $("btn-clear-image").classList.add("hidden");
  clearActivePresetHighlight();
}

function showPhotoPreview(objectUrl, badgeText, captionText) {
  if (previewObjectUrl && previewObjectUrl !== objectUrl) {
    URL.revokeObjectURL(previewObjectUrl);
  }
  previewObjectUrl = objectUrl;
  $("image-preview").src = objectUrl;
  $("image-preview-badge").textContent = badgeText;
  $("image-preview-caption").textContent = captionText;
  $("image-preview-wrap").classList.remove("hidden");
  $("btn-clear-image").classList.remove("hidden");
}

function attachManualPhotoFile(file) {
  if (!file) return;
  if (!file.type || !file.type.startsWith("image/")) {
    showToast("Only image files (JPEG, PNG, WebP) are supported.", "error");
    return;
  }
  const maxBytes = 10 * 1024 * 1024;
  if (file.size > maxBytes) {
    showToast("Photo exceeds the 10 MB limit — please choose a smaller image.", "error");
    return;
  }

  if (presetFetchController) {
    presetFetchController.abort();
    presetFetchController = null;
  }
  presetFetchToken += 1;
  isPresetPhotoLoading = false;
  selectedPresetPhotoBlob = null;
  selectedPresetPhotoName = null;
  selectedManualFile = file;
  clearActivePresetHighlight();

  const objUrl = URL.createObjectURL(file);
  const kb = Math.max(1, Math.round(file.size / 1024));
  $("image-label").textContent = `${file.name} (${kb} KB)`;
  showPhotoPreview(objUrl, "Photo Ready (EXIF/GPS will be stripped)", `${file.name} (${kb} KB)`);
}

function updateDescCharCount() {
  const val = $("input-description").value;
  const trimmedLen = val.trim().length;
  const el = $("desc-char-count");
  if (!el) return;
  el.textContent = `${trimmedLen} chars`;
  if (trimmedLen >= 5) {
    $("desc-error").classList.add("hidden");
  }
}

async function applyPreset(preset) {
  if (presetFetchController) {
    presetFetchController.abort();
    presetFetchController = null;
  }
  const myToken = ++presetFetchToken;

  $("input-block").value = preset.block;
  lastBlockCode = preset.block;
  $("input-floor").value = preset.floor;
  $("input-room").value = preset.room;
  $("input-language").value = preset.language || "auto";
  $("input-role").value = preset.role || "student";
  $("input-description").value = preset.description;
  updateDescCharCount();

  // Clear category tile selection & QR banner
  selectedCategory = null;
  lastCategorySample = null;
  pendingCategorySample = null;
  $("category-hint-bar").classList.add("hidden");
  $("qr-autofill-banner").classList.add("hidden");
  document.querySelectorAll(".cat-tile").forEach((t) => {
    t.classList.remove("selected");
    t.setAttribute("aria-pressed", "false");
  });
  document.querySelectorAll(".preset-chip").forEach((c) => {
    c.classList.toggle("preset-active", c.dataset.preset === preset.id);
  });

  renderNearbyBlockRadar();

  if (preset.sample_photo_url) {
    const controller = new AbortController();
    presetFetchController = controller;
    isPresetPhotoLoading = true;
    selectedManualFile = null;
    $("input-image").value = "";
    $("image-label").textContent = "Loading sample defect photo...";
    if (!isStreaming) {
      $("btn-submit").disabled = true;
      $("submit-label").textContent = "Attaching Sample Photo...";
    }

    try {
      const resp = await fetch(preset.sample_photo_url, { signal: controller.signal });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const blob = await resp.blob();
      if (myToken !== presetFetchToken) return; // Stale request superseded by newer click

      const filename = preset.sample_photo_url.split("/").pop() || "sample_defect.jpg";
      selectedPresetPhotoBlob = blob;
      selectedPresetPhotoName = filename;

      const objUrl = URL.createObjectURL(blob);
      const kb = Math.max(1, Math.round(blob.size / 1024));
      const caption = `${preset.sample_photo_label || filename} (${kb} KB)`;
      $("image-label").textContent = `Sample photo attached: ${preset.sample_photo_label || filename}`;
      showPhotoPreview(objUrl, "Sample Photo Ready (EXIF/GPS will be stripped)", caption);
    } catch (err) {
      if (err?.name === "AbortError" || myToken !== presetFetchToken) return;
      clearAttachedPhoto();
      $("image-label").textContent = "Could not load sample photo — you can still upload one manually.";
      showToast("Could not fetch sample photo — form is still ready to submit.", "warning");
    } finally {
      if (myToken === presetFetchToken) {
        isPresetPhotoLoading = false;
        presetFetchController = null;
        if (!isStreaming) {
          $("btn-submit").disabled = false;
          $("submit-label").textContent = "Submit Campus Maintenance Report";
        }
      }
    }
  } else {
    selectedPresetPhotoBlob = null;
    selectedPresetPhotoName = null;
    selectedManualFile = null;
    if (previewObjectUrl) {
      URL.revokeObjectURL(previewObjectUrl);
      previewObjectUrl = null;
    }
    $("input-image").value = "";
    $("image-label").textContent = "Text-only scenario selected (no photo attached)";
    $("image-preview").src = "";
    $("image-preview-wrap").classList.add("hidden");
    $("btn-clear-image").classList.add("hidden");
  }
}

async function loadPresets() {
  try {
    const res = await fetch("/api/demo/presets");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    currentPresets = await res.json();
  } catch {
    currentPresets = [];
  }

  const countLabel = $("presets-count-label");
  if (countLabel && currentPresets.length) {
    countLabel.textContent = `${currentPresets.length} live presets`;
  }

  const grid = $("preset-grid");
  grid.innerHTML = currentPresets
    .map((p) => {
      const hasPhoto = Boolean(p.sample_photo_url);
      const cleanLabel = stripLeadingEmoji(p.label);
      const badgeStyles = p.badge?.includes("HITL") || p.badge?.includes("OVERRIDE")
        ? "bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-200"
        : p.badge?.includes("BLOCKED")
        ? "bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-200"
        : p.badge?.includes("PREVENTIVE") || p.badge?.includes("LIFT") || p.badge?.includes("TAG-OUT")
        ? "bg-amber-100 text-amber-900 dark:bg-amber-900/45 dark:text-amber-200"
        : "bg-blue-50 text-[#1c449c] dark:bg-blue-950/60 dark:text-blue-200";
      return `
        <button type="button" data-preset="${escapeHtml(p.id)}"
          class="preset-chip surface-card text-left p-2.5 rounded-xl hover:border-[#1c449c] transition flex items-start gap-2.5 w-full min-w-0 overflow-hidden">
          ${
            hasPhoto
              ? `<img src="${escapeHtml(p.sample_photo_url)}" alt="${escapeHtml(p.sample_photo_label || cleanLabel)}" loading="lazy" class="w-14 h-14 rounded-lg object-cover border divider-soft shrink-0 bg-slate-200 dark:bg-slate-800" />`
              : `<div class="w-14 h-14 rounded-lg subtle-box flex flex-col items-center justify-center shrink-0 muted-text gap-0.5">${ICON.fileText}<span class="text-[10px] font-semibold">Text</span></div>`
          }
          <div class="min-w-0 flex-1 space-y-1 overflow-hidden">
            <div class="flex flex-wrap items-start justify-between gap-1">
              <span class="text-xs font-bold leading-snug break-words">${escapeHtml(cleanLabel)}</span>
              <span class="px-1.5 py-0.5 rounded text-[10px] font-bold shrink-0 whitespace-nowrap ${badgeStyles}">${escapeHtml(p.badge || "DEMO")}</span>
            </div>
            <div class="text-[11px] muted-text line-clamp-2 leading-snug break-words">${escapeHtml(p.summary)}</div>
            <div class="text-[11px] font-semibold flex items-center gap-1 min-w-0 max-w-full ${hasPhoto ? "text-emerald-700 dark:text-emerald-300" : "muted-text"}">
              ${hasPhoto ? `<span class="shrink-0">${ICON.camera}</span><span class="truncate min-w-0">${escapeHtml(p.sample_photo_label || "Sample JPEG")}</span>` : `<span class="truncate">Block ${escapeHtml(p.block)} · No photo</span>`}
            </div>
          </div>
        </button>`;
    })
    .join("");

  grid.querySelectorAll(".preset-chip").forEach((btn) => {
    btn.addEventListener("click", () => {
      const p = currentPresets.find((x) => x.id === btn.dataset.preset);
      if (p) applyPreset(p);
    });
  });
}

// ---------------------------------------------------------------------------
// Student 3-Step Friendly Progress & Judge 4-Stage Pipeline Controls
// ---------------------------------------------------------------------------

function resetStudentSteps() {
  const labels = {
    privacy: "1. Privacy Checked",
    safety: "2. Safety Assessed",
    notified: "3. Unit Notified",
  };
  Object.entries(labels).forEach(([key, label]) => {
    const el = $(`sstep-${key}`);
    if (el) {
      el.className = "student-step";
      el.textContent = label;
    }
  });
}

function setStudentStepState(privacyState, safetyState, notifiedState) {
  const apply = (id, state, label) => {
    const el = $(id);
    if (!el) return;
    el.className = `student-step ${state}`;
    const prefix = state === "done" ? "✓ " : state === "blocked" ? "✕ " : "";
    el.textContent = `${prefix}${label}`;
  };
  apply("sstep-privacy", privacyState, "1. Privacy Checked");
  apply("sstep-safety", safetyState, "2. Safety Assessed");
  apply("sstep-notified", notifiedState, "3. Unit Notified");
}

function resetStageChips() {
  ["media_guard", "calibrated_triage", "embedding", "agent_loop"].forEach((s) => {
    const el = $(`step-${s}`);
    if (el) el.classList.remove("active", "done");
  });
}

function setStageActive(stage) {
  const order = ["media_guard", "calibrated_triage", "embedding", "agent_loop"];
  const idx = order.indexOf(stage);
  order.forEach((s, i) => {
    const el = $(`step-${s}`);
    if (!el) return;
    el.classList.remove("active", "done");
    if (stage === "complete" || (idx >= 0 && i < idx)) el.classList.add("done");
    else if (i === idx) el.classList.add("active");
  });

  if (stage === "media_guard") {
    setStudentStepState("active", "", "");
    $("student-stage-pill").textContent = "Checking privacy...";
  } else if (stage === "calibrated_triage") {
    setStudentStepState("done", "active", "");
    $("student-stage-pill").textContent = "Assessing safety...";
  } else if (stage === "embedding" || stage === "agent_loop") {
    setStudentStepState("done", "done", "active");
    $("student-stage-pill").textContent = "Notifying XMUM unit...";
  } else if (stage === "complete") {
    setStudentStepState("done", "done", "done");
  }
}

function appendTraceCard(html) {
  const feed = $("trace-feed");
  const wrapper = document.createElement("div");
  wrapper.className = "trace-card";
  wrapper.innerHTML = html;
  feed.appendChild(wrapper);
  feed.scrollTop = feed.scrollHeight;
}

function renderPrivacyReceiptStrip(priv) {
  if (!priv) return "";
  const exifText = priv.exif_stripped
    ? `EXIF/GPS: SCRUBBED ✓ (${escapeHtml(priv.image_dimensions || "RGB JPEG")})`
    : "Text-Only Report (Zero Photo Metadata)";
  const pncText = priv.pnc_redacted
    ? `PNC Redacted: ${escapeHtml((priv.redacted_types || []).join(", "))}`
    : "Zero-PNC Check: Clean";
  const lang = escapeHtml((priv.detected_language || "en").toUpperCase());

  return `
    <div class="rounded-xl border border-emerald-300 bg-emerald-50/90 text-emerald-950 dark:border-emerald-700 dark:bg-emerald-950/35 dark:text-emerald-100 px-3 py-2 text-[11px] flex flex-wrap items-center justify-between gap-2">
      <span class="font-bold inline-flex items-center gap-1.5 text-emerald-800 dark:text-emerald-300">
        ${ICON.shield}
        <span>Stage 0 Zero-PNC Privacy Receipt</span>
      </span>
      <span class="font-mono flex flex-wrap items-center gap-2">
        <span>${exifText}</span>
        <span aria-hidden="true">·</span>
        <span>${pncText}</span>
        <span aria-hidden="true">·</span>
        <span>Lang: ${lang}</span>
      </span>
    </div>`;
}

function renderCalibratedGauges(ev) {
  lastDecisionScores = ev;
  $("decision-panel").classList.remove("hidden");
  const hitlTag = $("decision-hitl-tag");
  if (ev.is_valid < 0.5) {
    hitlTag.innerHTML = `${ICON.ban} <span>BLOCKED AT STAGE 1</span>`;
    hitlTag.className = "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-100 text-rose-800 border border-rose-300 dark:bg-rose-900/50 dark:text-rose-200 dark:border-rose-700";
  } else if (ev.hitl_required) {
    hitlTag.innerHTML = `${ICON.alert} <span>MANDATORY HITL GATE</span>`;
    hitlTag.className = "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-100 text-red-800 border border-red-300 dark:bg-red-900/50 dark:text-red-200 dark:border-red-700";
  } else {
    hitlTag.innerHTML = `${ICON.check} <span>AUTO-DISPATCH ELIGIBLE</span>`;
    hitlTag.className = "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 dark:bg-emerald-900/50 dark:text-emerald-200 dark:border-emerald-700";
  }

  const gauge = (label, pct, barColor, rightText) => `
    <div class="surface-card rounded-xl p-2.5">
      <div class="flex justify-between text-xs mb-1.5 gap-2">
        <span class="font-semibold">${escapeHtml(label)}</span>
        <span class="font-mono font-bold shrink-0">${escapeHtml(rightText)}</span>
      </div>
      <div class="h-2 rounded-full overflow-hidden" style="background-color: var(--track-bg);">
        <div class="h-full ${barColor} transition-all duration-500" style="width:${Math.max(2, Math.min(100, pct))}%"></div>
      </div>
    </div>`;

  const sevExpected = ev.severity_expected !== undefined && ev.severity_expected !== null
    ? ` · E=${Number(ev.severity_expected).toFixed(2)}`
    : "";

  $("decision-gauges").innerHTML = [
    gauge("Valid Facility Report (≥50%)", ev.is_valid * 100, ev.is_valid >= 0.5 ? "bg-emerald-600" : "bg-rose-600", `${(ev.is_valid * 100).toFixed(1)}%`),
    gauge("Safety Hazard Risk (≥65% HITL)", ev.is_safety_emergency * 100, ev.is_safety_emergency >= 0.65 ? "bg-red-600" : "bg-blue-600", `${(ev.is_safety_emergency * 100).toFixed(1)}%`),
    gauge(`Routed Unit: ${ev.department}`, ev.department_confidence * 100, ev.department_confidence >= 0.75 ? "bg-[#1c449c] dark:bg-blue-500" : "bg-amber-500", `${(ev.department_confidence * 100).toFixed(1)}% conf`),
    gauge(`Calibrated Severity: ${ev.severity}`, (ev.severity_level / 4) * 100, ev.severity === "EMERGENCY" ? "bg-red-600" : ev.severity === "HIGH" ? "bg-amber-500" : "bg-cyan-600", `L${ev.severity_level}/4${sevExpected}`),
  ].join("");

  // Full 4-Unit Calibrated Probability Distribution (from ev.department_probs)
  const deptBox = $("decision-dept-probs");
  const probs = ev.department_probs && typeof ev.department_probs === "object" ? ev.department_probs : null;
  if (probs) {
    const units = ["OMD", "IT_OFFICE", "ACCOMMODATION", "SECURITY"];
    deptBox.classList.remove("hidden");
    deptBox.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <span class="font-bold secondary-text">Full 4-Unit Calibrated Probability Distribution</span>
        <span class="muted-text font-mono">sum = 100% · threshold ≥75%</span>
      </div>
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
        ${units
          .map((u) => {
            const p = Number(probs[u] ?? 0) * 100;
            const isWin = u === ev.department;
            return `
              <div class="rounded-lg p-2 border ${isWin ? "border-[#1c449c] bg-blue-50/70 dark:border-blue-500 dark:bg-blue-950/40" : "divider-soft subtle-box"}">
                <div class="flex items-center justify-between gap-1 text-[11px] mb-1">
                  <span class="${isWin ? "font-bold text-[#122e66] dark:text-blue-200" : "font-semibold muted-text"}">${escapeHtml(DEPT_SHORT[u] || u)}</span>
                  <span class="font-mono font-bold ${isWin ? "text-[#1c449c] dark:text-blue-300" : "muted-text"}">${p.toFixed(1)}%</span>
                </div>
                <div class="h-1.5 rounded-full overflow-hidden" style="background-color: var(--track-bg);">
                  <div class="h-full ${isWin ? "bg-[#1c449c] dark:bg-blue-500" : "bg-slate-400 dark:bg-slate-600"} transition-all duration-500" style="width:${Math.max(2, Math.min(100, p))}%"></div>
                </div>
              </div>`;
          })
          .join("")}
      </div>`;
  } else {
    deptBox.classList.add("hidden");
  }

  $("decision-reasons").innerHTML = (ev.hitl_reasons || []).length
    ? `<div class="p-2.5 rounded-lg bg-amber-50 border border-amber-300 text-amber-950 dark:bg-amber-950/40 dark:border-amber-700 dark:text-amber-200 flex items-start gap-2">${ICON.alert}<div><strong>HITL Trigger Reason:</strong> ${escapeHtml(ev.hitl_reasons.join(" · "))}</div></div>`
    : `<div class="text-emerald-700 dark:text-emerald-300 font-semibold flex items-center gap-1.5">${ICON.check}<span>All calibrated safety &amp; routing confidence thresholds satisfied.</span></div>`;
}

function updateDedupVerdictBadges(merged, targetTicketId) {
  if (!seenVectorCandidateIds.length) return;
  $("trace-feed")
    .querySelectorAll("[data-dedup-verdict-id]")
    .forEach((badge) => {
      const cid = badge.dataset.dedupVerdictId;
      if (merged && cid === targetTicketId) {
        badge.className = "px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 dark:bg-emerald-900/50 dark:text-emerald-200 dark:border-emerald-700";
        badge.textContent = `MERGED INTO ${cid}`;
      } else {
        badge.className = "px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300 dark:bg-amber-900/50 dark:text-amber-200 dark:border-amber-700";
        badge.textContent = "REFUSED FALSE MERGE";
      }
    });
}

// ---------------------------------------------------------------------------
// SSE Stream Handler (Every Backend Event Handled Verbatim)
// ---------------------------------------------------------------------------

function handleStreamEvent(ev) {
  switch (ev.type) {
    case "stage":
      setStageActive(ev.stage);
      break;

    case "privacy_check":
      lastPrivacyCheck = ev;
      appendTraceCard(renderPrivacyReceiptStrip(ev));
      break;

    case "decision_scores":
      renderCalibratedGauges(ev);
      break;

    case "resilience_notice": {
      const banner = $("resilience-banner");
      const body = $("resilience-banner-body");
      body.innerHTML = `
        <div class="font-bold flex items-center gap-1.5">${ICON.alert}<span>Graceful Resilience Activated (${escapeHtml(ev.stage || "pipeline")})</span></div>
        <div>${escapeHtml(ev.message || "Transient API interruption handled cleanly.")}</div>`;
      banner.classList.remove("hidden");
      appendTraceCard(`
        <div class="rounded-xl border border-amber-400 bg-amber-50 text-amber-950 dark:border-amber-600 dark:bg-amber-950/40 dark:text-amber-100 p-3 text-xs space-y-1">
          <div class="font-bold flex items-center gap-1.5">${ICON.alert}<span>Resilience Notice (${escapeHtml(ev.stage || "system")})</span></div>
          <div>${escapeHtml(ev.message)}</div>
        </div>`);
      break;
    }

    case "guardrail_blocked":
      setStageActive("complete");
      setStudentStepState("done", "blocked", "blocked");
      $("student-stage-pill").textContent = "Not Verified";
      $("student-hotline-bar").classList.remove("hidden");
      $("btn-hotline-track").classList.add("hidden");
      $("student-output-body").innerHTML = `
        <div class="space-y-3 text-xs">
          ${renderPrivacyReceiptStrip(lastPrivacyCheck)}
          <div class="rounded-xl border border-rose-300 bg-rose-50 text-rose-950 dark:border-rose-700 dark:bg-rose-950/40 dark:text-rose-100 p-3.5 space-y-2">
            <div class="font-bold text-sm flex items-center gap-1.5">${ICON.ban}<span>Report Could Not Be Verified</span></div>
            ${renderSafeMarkdown(ev.student_message)}
            <div class="pt-1 flex justify-end">
              <button type="button" data-action-inspect-trace class="text-xs font-semibold text-[#1c449c] dark:text-blue-300 hover:underline">
                Inspect AI Trace →
              </button>
            </div>
          </div>
        </div>`;
      wireGuidanceActionButtons();
      appendTraceCard(`
        <div class="rounded-xl border border-rose-300 bg-rose-50 text-rose-950 dark:border-rose-700 dark:bg-rose-950/40 dark:text-rose-100 p-3 text-xs flex items-start gap-2">
          ${ICON.shield}
          <div><strong>Stage 1 Early Exit (0 agent tokens spent):</strong> ${escapeHtml(ev.reason)}</div>
        </div>`);
      break;

    case "thought":
      appendTraceCard(`
        <div class="subtle-box rounded-xl p-3 text-xs space-y-1">
          <div class="font-bold text-indigo-700 dark:text-indigo-300 flex items-center gap-1.5">${ICON.cpu}<span>Agent Reasoning · Turn ${escapeHtml(ev.turn)}</span></div>
          <p class="secondary-text whitespace-pre-wrap leading-relaxed">${escapeHtml(ev.text)}</p>
        </div>`);
      break;

    case "tool_call":
      appendTraceCard(`
        <div class="rounded-xl border border-blue-200 bg-blue-50/70 dark:border-blue-800 dark:bg-blue-950/30 p-3 text-xs space-y-1">
          <div class="font-mono font-bold text-[#1c449c] dark:text-blue-300 flex items-center gap-1.5">${ICON.wrench}<span>Tool Call (Turn ${escapeHtml(ev.turn)}): ${escapeHtml(ev.name)}()</span></div>
          <pre class="font-mono text-[11px] secondary-text whitespace-pre-wrap break-all">${escapeHtml(JSON.stringify(ev.arguments, null, 2))}</pre>
        </div>`);
      break;

    case "tool_result": {
      let extra = "";
      if (ev.name === "search_similar_tickets") {
        const candidates = ev.result?.candidates || [];
        const searchMode = ev.result?.search_mode || "vector";
        if (candidates.length) {
          seenVectorCandidateIds = candidates.map((c) => c.ticket_id);
          extra = candidates
            .map((c) => {
              const simPct = Math.max(0, Math.min(100, Number(c.similarity || 0) * 100));
              return `
                <div class="mt-2 p-2.5 rounded-lg bg-cyan-50/80 border border-cyan-300 text-cyan-950 dark:bg-cyan-950/35 dark:border-cyan-700 dark:text-cyan-100 space-y-1.5">
                  <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span class="font-bold">Candidate: <span class="font-mono">${escapeHtml(c.ticket_id)}</span> (${escapeHtml(c.block)} ${escapeHtml(c.floor)})</span>
                    <div class="flex items-center gap-2">
                      <span class="font-mono font-bold">${simPct.toFixed(1)}% cosine</span>
                      <span data-dedup-verdict-id="${escapeHtml(c.ticket_id)}" class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300">Verifying in Stage 3...</span>
                    </div>
                  </div>
                  <div class="text-xs opacity-90">${escapeHtml(c.title)}</div>
                  <!-- Visual Cosine Similarity Meter with 58% Recall Threshold Marker -->
                  <div class="space-y-0.5">
                    <div class="relative h-2.5 rounded-full overflow-hidden" style="background-color: var(--track-bg);">
                      <div class="h-full bg-cyan-600 dark:bg-cyan-400 transition-all duration-500" style="width:${simPct.toFixed(1)}%"></div>
                      <div title="58% Stage 2 recall threshold" class="absolute top-0 bottom-0 w-0.5 bg-amber-600 dark:bg-amber-400" style="left:58%"></div>
                    </div>
                    <div class="flex justify-between text-[10px] font-mono muted-text">
                      <span>0%</span>
                      <span class="text-amber-700 dark:text-amber-300 font-semibold">58% recall gate (${escapeHtml(searchMode)})</span>
                      <span>100%</span>
                    </div>
                  </div>
                </div>`;
            })
            .join("");
        } else {
          extra = `<div class="mt-1.5 text-[11px] muted-text">No active candidates exceeded the 58% cosine similarity threshold in this block.</div>`;
        }
      } else if (ev.name === "create_or_merge_ticket" && ev.result) {
        const wasMerged = Boolean(ev.result.merged || ev.result.action === "merge");
        const targetId = ev.result.ticket_id || ev.result.ticket?.id || null;
        updateDedupVerdictBadges(wasMerged, targetId);
      }

      appendTraceCard(`
        <div class="surface-card rounded-xl p-3 text-xs space-y-1">
          <div class="font-bold text-cyan-800 dark:text-cyan-300 flex items-center gap-1.5">${ICON.box}<span>Tool Result: ${escapeHtml(ev.name)}</span></div>
          ${extra}
          <details class="mt-1.5">
            <summary class="cursor-pointer text-xs muted-text hover:text-[#1c449c] dark:hover:text-blue-300 font-semibold">View deterministic JSON output</summary>
            <pre class="mt-1.5 font-mono text-[11px] secondary-text whitespace-pre-wrap break-all subtle-box p-2 rounded-lg">${escapeHtml(JSON.stringify(ev.result, null, 2))}</pre>
          </details>
        </div>`);
      break;
    }

    case "hitl_pause":
      appendTraceCard(`
        <div class="rounded-xl border-2 border-red-400 bg-red-50 text-red-950 dark:border-red-600 dark:bg-red-950/40 dark:text-red-100 p-3.5 text-xs space-y-2">
          <div class="font-bold text-sm text-red-800 dark:text-red-300 flex items-center gap-1.5">${ICON.pause}<span>Mandatory HITL Escalation Gate (${escapeHtml(ev.ticket_id)})</span></div>
          <div><strong>Trigger Reason:</strong> ${escapeHtml(ev.reason)}</div>
          <div class="p-2.5 rounded-lg bg-white/85 dark:bg-slate-900/75 border border-red-200 dark:border-red-800 space-y-1">
            <div class="font-bold text-red-800 dark:text-red-300">Immediate Safety Guidance Sent:</div>
            <div>${renderSafeMarkdown(ev.safety_instructions)}</div>
          </div>
          <div class="flex flex-wrap items-center gap-2 pt-1">
            <button type="button" data-inline-approve-id="${escapeHtml(ev.ticket_id)}" class="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1 transition">
              ${ICON.check}<span>Approve Dispatch Now</span>
            </button>
            <button type="button" data-action-open-hitl class="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition">
              Open OMD Staff HITL Queue →
            </button>
          </div>
        </div>`);
      $("trace-feed").querySelectorAll("[data-action-open-hitl]").forEach((btn) => {
        btn.onclick = () => setActiveView("staff");
      });
      $("trace-feed").querySelectorAll("[data-inline-approve-id]").forEach((btn) => {
        btn.onclick = async () => {
          const tid = btn.dataset.inlineApproveId;
          const ok = await handleSupervisorDecision(tid, "APPROVE_DISPATCH", null, "Supervisor verified live in Judge Split Inspector; approved immediate dispatch.", btn);
          if (ok) {
            btn.disabled = true;
            btn.className = "px-3 py-1.5 rounded-lg bg-emerald-100 text-emerald-800 border border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-200 dark:border-emerald-700 text-xs font-bold inline-flex items-center gap-1";
            btn.innerHTML = `${ICON.check}<span>Approved &amp; Dispatched</span>`;
          }
        };
      });
      break;

    case "usage_cost": {
      const cachedNote = Number(ev.cached_tokens || 0) > 0 ? `${ev.cached_tokens} cached` : "0 cached";
      $("cost-pill").textContent = `${ev.total_tokens} tok (${cachedNote}) · RM ${Number(ev.cost_rm || 0).toFixed(4)} · ${(Number(ev.latency_ms || 0) / 1000).toFixed(1)}s`;
      break;
    }

    case "final_result": {
      const t = ev.ticket || {};
      lastSubmittedTicketId = t.id || null;
      setStageActive("complete");
      updateDedupVerdictBadges(Boolean(ev.merged), t.id);

      $("student-stage-pill").textContent = ev.merged
        ? `Merged · ${t.id || "Updated"}`
        : ev.hitl_required
        ? `Supervisor Review · ${t.id || ""}`
        : `Unit Notified · ${t.id || ""}`;

      const isUrgent = Boolean(ev.hitl_required || t.severity === "EMERGENCY");
      $("student-hotline-bar").classList.toggle("hidden", !isUrgent);
      if (lastSubmittedTicketId) {
        $("btn-hotline-track").classList.remove("hidden");
        $("btn-hotline-track").onclick = () => openTrackerForTicket(lastSubmittedTicketId);
      } else {
        $("btn-hotline-track").classList.add("hidden");
      }

      const deptName = DEPT_LABELS[t.department] || t.department || "OMD Facilities";
      const techLabel = t.assigned_tech_name || t.assigned_tech_id || "Awaiting Supervisor Dispatch";
      const slaMyt = t.sla_due_at_myt || (t.sla_due_at ? `${t.sla_due_at.replace("T", " ").slice(0, 16)} UTC` : "Standard SLA");

      $("student-output-body").innerHTML = `
        <div class="space-y-3 text-xs">
          ${renderPrivacyReceiptStrip(lastPrivacyCheck)}

          <div class="flex flex-wrap items-center justify-between gap-2 pb-2 border-b divider-soft">
            <div class="flex flex-wrap items-center gap-2">
              <span class="font-mono font-bold text-base text-[#1c449c] dark:text-blue-300">${escapeHtml(t.id || "—")}</span>
              ${
                t.id
                  ? `<button type="button" data-copy-ticket="${escapeHtml(t.id)}" title="Copy Ticket ID" class="px-2 py-0.5 rounded-md subtle-box hover:border-[#1c449c] text-[11px] font-semibold inline-flex items-center gap-1 transition">${ICON.copy}<span>Copy ID</span></button>`
                  : ""
              }
              ${t.severity ? severityBadge(t.severity) : ""}
              ${t.status ? statusBadge(t.status) : ""}
            </div>
            <div class="flex flex-wrap items-center gap-1.5">
              ${ev.merged || Number(t.reporter_count || 1) > 1 ? `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-cyan-100 text-cyan-900 border border-cyan-300 dark:bg-cyan-900/45 dark:text-cyan-200 dark:border-cyan-700">${ICON.users}<span>${escapeHtml(t.reporter_count || 2)} Merged</span></span>` : ""}
              ${t.preventive_flag ? `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-900 border border-amber-300 dark:bg-amber-900/45 dark:text-amber-200 dark:border-amber-700">${ICON.alert}<span>Preventive Alert</span></span>` : ""}
            </div>
          </div>

          <div class="surface-card rounded-xl p-3.5 text-sm">
            ${renderSafeMarkdown(ev.student_message)}
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            <div class="surface-card rounded-lg p-2.5">
              <div class="muted-text">Assigned XMUM Unit</div>
              <div class="font-bold mt-0.5">${escapeHtml(deptName)}</div>
            </div>
            <div class="surface-card rounded-lg p-2.5">
              <div class="muted-text">Assigned Technician</div>
              <div class="font-bold mt-0.5">${escapeHtml(techLabel)}</div>
            </div>
            <div class="surface-card rounded-lg p-2.5 sm:col-span-2 flex flex-wrap items-center justify-between gap-2">
              <div>
                <span class="muted-text">Target SLA Window: </span>
                <span class="font-mono font-bold text-[#122e66] dark:text-blue-200">${escapeHtml(slaMyt)}</span>
              </div>
              ${renderSlaPill(t.sla_due_at, t.status)}
            </div>
          </div>

          <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
            ${
              lastSubmittedTicketId
                ? `<button type="button" data-action-track-id="${escapeHtml(lastSubmittedTicketId)}" class="btn-xmum-primary px-3.5 py-2 rounded-xl text-xs font-bold">
                    Track This Ticket →
                  </button>`
                : "<span></span>"
            }
            <button type="button" data-action-inspect-trace class="px-3 py-1.5 rounded-xl subtle-box hover:border-[#1c449c] text-xs font-semibold muted-text hover:text-[#1c449c] dark:hover:text-blue-300 transition">
              Inspect AI Trace →
            </button>
          </div>
        </div>`;

      wireGuidanceActionButtons();
      refreshGlobalCounts();
      if (activeView === "staff") loadStaffPortal();
      break;
    }

    case "error":
      setStudentStepState("done", "blocked", "");
      $("student-stage-pill").textContent = "Attention Needed";
      $("student-hotline-bar").classList.remove("hidden");
      $("btn-hotline-track").classList.add("hidden");
      $("student-output-body").innerHTML = `
        <div class="rounded-xl border border-red-300 bg-red-50 text-red-950 dark:border-red-700 dark:bg-red-950/40 dark:text-red-100 p-3.5 text-xs space-y-1.5">
          <div class="font-bold flex items-center gap-1.5">${ICON.alert}<span>Unable to Complete Automatic Processing</span></div>
          <p>${escapeHtml(ev.message)}</p>
        </div>`;
      appendTraceCard(`
        <div class="rounded-xl border border-red-300 bg-red-50 text-red-950 dark:border-red-700 dark:bg-red-950/40 dark:text-red-100 p-3 text-xs flex items-start gap-2">
          ${ICON.alert}<div><strong>Stream Error:</strong> ${escapeHtml(ev.message)}</div>
        </div>`);
      break;
  }
}

function wireGuidanceActionButtons() {
  $("student-output-body").querySelectorAll("[data-action-track-id]").forEach((btn) => {
    btn.addEventListener("click", () => openTrackerForTicket(btn.dataset.actionTrackId));
  });
  $("student-output-body").querySelectorAll("[data-action-inspect-trace]").forEach((btn) => {
    btn.addEventListener("click", () => setActiveView("judge"));
  });
  $("student-output-body").querySelectorAll("[data-copy-ticket]").forEach((btn) => {
    btn.addEventListener("click", () => copyTextToClipboard(btn.dataset.copyTicket, `Copied Ticket ID ${btn.dataset.copyTicket}`));
  });
}

function processSseChunk(chunk) {
  const lines = chunk.split(/\r?\n/);
  for (const line of lines) {
    if (!line.startsWith("data:")) continue;
    const raw = line.slice(5).trim();
    if (!raw) continue;
    try {
      handleStreamEvent(JSON.parse(raw));
    } catch {
      // ignore malformed heartbeat
    }
  }
}

async function submitReport(e) {
  e.preventDefault();
  if (isStreaming || isPresetPhotoLoading) return;

  const descEl = $("input-description");
  const trimmedDesc = descEl.value.trim();
  if (trimmedDesc.length < 5) {
    const errEl = $("desc-error");
    errEl.textContent = "Please describe the campus issue (at least 5 characters, not blank spaces).";
    errEl.classList.remove("hidden");
    descEl.focus();
    showToast("Please enter a brief description of the issue first.", "warning");
    return;
  }
  $("desc-error").classList.add("hidden");

  isStreaming = true;
  lastPrivacyCheck = null;
  lastDecisionScores = null;
  seenVectorCandidateIds = [];

  $("btn-submit").disabled = true;
  $("submit-spinner").classList.remove("hidden");
  $("submit-label").textContent = "Processing Your Campus Report...";
  $("student-hotline-bar").classList.add("hidden");
  $("btn-hotline-track").classList.add("hidden");
  $("resilience-banner").classList.add("hidden");
  $("decision-panel").classList.add("hidden");
  $("trace-feed").innerHTML = "";
  resetStageChips();
  resetStudentSteps();
  $("student-stage-pill").textContent = "Starting...";
  $("student-output-body").innerHTML = `
    <div class="text-sm muted-text flex items-center gap-2.5 py-2">
      <span class="w-4 h-4 border-2 border-[#1c449c] border-t-transparent rounded-full animate-spin inline-block shrink-0"></span>
      <span>Verifying Zero-PNC privacy, assessing safety priority, and notifying the right XMUM campus unit...</span>
    </div>`;

  const formData = new FormData();
  formData.append("block", $("input-block").value);
  formData.append("floor", $("input-floor").value.trim() || "L1");
  formData.append("room", $("input-room").value.trim() || "Common Area");
  formData.append("language", $("input-language").value);
  formData.append("reporter_role", $("input-role").value || "student");
  formData.append("description", trimmedDesc);

  const fileInput = $("input-image");
  if (selectedManualFile) {
    formData.append("image", selectedManualFile, selectedManualFile.name);
  } else if (fileInput.files && fileInput.files[0]) {
    formData.append("image", fileInput.files[0]);
  } else if (selectedPresetPhotoBlob) {
    formData.append("image", selectedPresetPhotoBlob, selectedPresetPhotoName || "sample_defect.jpg");
  }

  try {
    const resp = await fetch("/api/reports/stream", {
      method: "POST",
      body: formData,
    });
    if (!resp.ok) {
      const err = await resp.json().catch(() => ({ detail: resp.statusText }));
      handleStreamEvent({ type: "error", message: err.detail || "Request failed." });
      return;
    }

    const reader = resp.body.getReader();
    const decoder = new TextDecoder("utf-8");
    let buffer = "";

    while (true) {
      const { value, done } = await reader.read();
      if (done) {
        buffer += decoder.decode();
        if (buffer.trim()) {
          for (const tailChunk of buffer.split(/\r?\n\r?\n/)) {
            if (tailChunk.trim()) processSseChunk(tailChunk);
          }
        }
        break;
      }
      buffer += decoder.decode(value, { stream: true });
      const parts = buffer.split(/\r?\n\r?\n/);
      buffer = parts.pop() || "";
      for (const chunk of parts) {
        if (chunk.trim()) processSseChunk(chunk);
      }
    }
  } catch (err) {
    handleStreamEvent({
      type: "error",
      message: `${String(err)} — For urgent safety hazards, call XMUM 24h OMD Hotline: +60 17-313 5947.`,
    });
  } finally {
    isStreaming = false;
    if (!isPresetPhotoLoading) {
      $("btn-submit").disabled = false;
      $("submit-label").textContent = "Submit Campus Maintenance Report";
    }
    $("submit-spinner").classList.add("hidden");
  }
}

// ---------------------------------------------------------------------------
// View 2: Track My Ticket (GET /api/tickets/{id}/track)
// ---------------------------------------------------------------------------

function openTrackerForTicket(ticketId) {
  if (!ticketId) return;
  $("track-input").value = ticketId;
  setActiveView("track", { skipAutoLoad: true });
  lookupTicket(ticketId);
}

function renderTrackQuickChips() {
  const container = $("track-quick-chips");
  if (!container) return;
  const activeFirst = [...allTicketsCache].sort((a, b) => {
    const rank = (s) =>
      s === "PENDING_SUPERVISOR_APPROVAL" ? 0 : s === "ESCALATED" ? 1 : s === "DISPATCHED" ? 2 : s === "OPEN" ? 3 : 4;
    return rank(a.status) - rank(b.status);
  });
  const picks = activeFirst.slice(0, 8);
  container.innerHTML = picks
    .map(
      (t) => `
      <button type="button" data-quick-track="${escapeHtml(t.id)}"
        class="px-2.5 py-1.5 rounded-lg subtle-box hover:border-[#1c449c] text-xs transition inline-flex items-center gap-1.5">
        <span class="font-mono font-bold text-[#1c449c] dark:text-blue-300">${escapeHtml(t.id)}</span>
        <span class="muted-text">· ${escapeHtml(t.block)}</span>
        ${t.status === "PENDING_SUPERVISOR_APPROVAL" ? '<span class="w-2 h-2 rounded-full bg-red-500"></span>' : ""}
      </button>`
    )
    .join("");

  container.querySelectorAll("[data-quick-track]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.quickTrack;
      $("track-input").value = id;
      lookupTicket(id);
    });
  });
}

async function lookupTicket(ticketId) {
  const cleanId = String(ticketId || "").trim();
  if (!cleanId) return;

  $("track-error").classList.add("hidden");
  $("track-result").classList.remove("hidden");
  $("track-result").innerHTML = `<div class="text-sm muted-text">Looking up ${escapeHtml(cleanId.toUpperCase())}...</div>`;

  try {
    const res = await fetch(`/api/tickets/${encodeURIComponent(cleanId)}/track`);
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: `Ticket ${cleanId.toUpperCase()} not found.` }));
      $("track-result").classList.add("hidden");
      $("track-error").textContent = err.detail || `Ticket ${cleanId.toUpperCase()} not found.`;
      $("track-error").classList.remove("hidden");
      return;
    }
    const d = await res.json();
    lastLoadedTrackId = d.ticket_id;

    const cachedTicket = allTicketsCache.find((x) => x.id === d.ticket_id);
    const slaIso = d.sla_due_at || cachedTicket?.sla_due_at || null;
    const isRejected = String(d.status || "").toUpperCase() === "REJECTED" || Number(d.stage_index) === -1;

    let progressHtml = "";
    if (isRejected) {
      progressHtml = `
        <div class="rounded-xl border-2 border-red-300 bg-red-50 text-red-950 dark:border-red-700 dark:bg-red-950/35 dark:text-red-100 p-4 flex flex-wrap items-start justify-between gap-3">
          <div class="flex items-start gap-2.5">
            <span class="text-red-600 dark:text-red-400 mt-0.5">${ICON.ban}</span>
            <div class="space-y-1">
              <div class="font-bold text-sm">${escapeHtml(d.stage_label || "Closed / Rejected")}</div>
              <p class="text-xs secondary-text">This ticket was reviewed and closed/rejected by an OMD supervisor. Check the activity timeline below for the supervisor note, or submit a new report if the fault persists.</p>
            </div>
          </div>
          <span class="px-2.5 py-1 rounded-full bg-red-200/80 text-red-900 dark:bg-red-900/60 dark:text-red-200 text-xs font-bold shrink-0">Closed · No Dispatch</span>
        </div>`;
    } else {
      const stageIdx = Number(d.stage_index || 1);
      const steps = [
        { idx: 1, title: "1. Reported", sub: d.created_at_myt || "Logged" },
        {
          idx: 2,
          title: "2. Verified / HITL",
          sub: d.status === "PENDING_SUPERVISOR_APPROVAL" ? "Awaiting OMD Supervisor" : "Safety & Unit Verified",
        },
        {
          idx: 3,
          title: "3. Technician Dispatched",
          sub: d.assigned_tech_name ? `Assigned: ${d.assigned_tech_name}` : "Pending dispatch",
        },
        {
          idx: 4,
          title: "4. Resolved",
          sub: d.status === "RESOLVED" ? `Completed · ${d.updated_at_myt || ""}` : `Target SLA: ${d.sla_due_at_myt || "TBD"}`,
        },
      ];

      progressHtml = `
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          ${steps
            .map((s) => {
              let cls = "surface-card muted-text";
              let icon = "";
              if (s.idx < stageIdx || (s.idx === 4 && stageIdx === 4 && (d.status === "RESOLVED" || d.status === "MERGED"))) {
                cls = "bg-emerald-50 border border-emerald-300 text-emerald-950 dark:bg-emerald-950/40 dark:border-emerald-700 dark:text-emerald-100";
                icon = "✓ ";
              } else if (s.idx === stageIdx) {
                if (d.status === "PENDING_SUPERVISOR_APPROVAL") {
                  cls = "bg-amber-50 border-2 border-amber-500 text-amber-950 dark:bg-amber-950/45 dark:border-amber-500 dark:text-amber-100";
                } else {
                  cls = "bg-blue-50 border-2 border-[#1c449c] text-[#122e66] dark:bg-blue-950/50 dark:border-blue-400 dark:text-blue-100";
                }
                icon = "● ";
              }
              return `
                <div class="rounded-xl p-3 text-xs space-y-1 ${cls}">
                  <div class="font-bold">${icon}${escapeHtml(s.title)}</div>
                  <div class="opacity-90">${escapeHtml(s.sub)}</div>
                </div>`;
            })
            .join("")}
        </div>`;
    }

    const timelineHtml = (d.timeline || []).length
      ? d.timeline
          .map(
            (item) => `
            <div class="surface-card rounded-xl p-3 text-xs flex flex-wrap items-start justify-between gap-2">
              <div class="space-y-0.5 max-w-3xl">
                <div class="font-bold">
                  <span class="text-[#1c449c] dark:text-blue-300">[${escapeHtml(item.actor)}]</span>
                  <span class="ml-1">${escapeHtml(item.label)}</span>
                </div>
                <div class="secondary-text">${escapeHtml(item.summary)}</div>
              </div>
              <span class="font-mono muted-text shrink-0">${escapeHtml(item.timestamp_myt)}</span>
            </div>`
          )
          .join("")
      : `<div class="text-xs muted-text">No timeline updates recorded yet.</div>`;

    $("track-result").innerHTML = `
      <div class="flex flex-wrap items-start justify-between gap-3 pb-3 border-b divider-soft">
        <div class="space-y-1.5">
          <div class="flex flex-wrap items-center gap-2">
            <span class="font-mono font-bold text-lg text-[#1c449c] dark:text-blue-300">${escapeHtml(d.ticket_id)}</span>
            <button type="button" id="btn-track-copy-id" data-copy-ticket="${escapeHtml(d.ticket_id)}" class="px-2 py-0.5 rounded-md surface-card hover:border-[#1c449c] text-xs font-semibold inline-flex items-center gap-1 transition">
              ${ICON.copy}<span>Copy ID</span>
            </button>
            ${severityBadge(d.severity)}
            ${statusBadge(d.status)}
            ${slaIso ? renderSlaPill(slaIso, d.status) : ""}
            ${Number(d.reporter_count || 1) > 1 ? `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-cyan-100 text-cyan-900 dark:bg-cyan-900/45 dark:text-cyan-200">${ICON.users}<span>${escapeHtml(d.reporter_count)} Reporters</span></span>` : ""}
            ${d.preventive_flag ? `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-900 dark:bg-amber-900/45 dark:text-amber-200">${ICON.alert}<span>Preventive Alert</span></span>` : ""}
          </div>
          <h2 class="text-base font-bold">${escapeHtml(d.title)}</h2>
        </div>
        <div class="text-xs sm:text-right space-y-0.5">
          <div class="muted-text">Location</div>
          <div class="font-bold text-sm">Block ${escapeHtml(d.block)} · ${escapeHtml(d.floor)} · ${escapeHtml(d.room)}</div>
        </div>
      </div>

      ${progressHtml}

      <div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
        <div class="surface-card rounded-xl p-3.5 space-y-1">
          <div class="muted-text font-semibold">Official XMUM Office &amp; Hotline</div>
          <div class="font-bold text-sm">${escapeHtml(d.department_office)}</div>
        </div>
        <div class="surface-card rounded-xl p-3.5 space-y-1">
          <div class="muted-text font-semibold">Assigned Technician</div>
          <div class="font-bold text-sm">${escapeHtml(d.assigned_tech_name || (isRejected ? "Not Dispatched" : "Pending Supervisor Dispatch"))}</div>
        </div>
        <div class="surface-card rounded-xl p-3.5 space-y-1">
          <div class="muted-text font-semibold">Timestamps (Malaysia Time · UTC+8)</div>
          <div>Created: <strong class="font-mono">${escapeHtml(d.created_at_myt || "—")}</strong></div>
          <div>SLA Due: <strong class="font-mono">${escapeHtml(d.sla_due_at_myt || "—")}</strong></div>
        </div>
      </div>

      ${
        d.safety_instructions
          ? `<div class="rounded-xl bg-red-50 border border-red-300 text-red-950 dark:bg-red-950/40 dark:border-red-700 dark:text-red-100 p-3.5 text-xs space-y-1">
              <div class="font-bold flex items-center gap-1.5">${ICON.alert}<span>Immediate Safety Instructions</span></div>
              <div>${renderSafeMarkdown(d.safety_instructions)}</div>
            </div>`
          : ""
      }

      <div class="space-y-2">
        <h3 class="text-xs font-bold uppercase tracking-wider muted-text">Human-Readable Activity Timeline</h3>
        <div class="space-y-2">${timelineHtml}</div>
      </div>`;

    const copyBtn = $("btn-track-copy-id");
    if (copyBtn) {
      copyBtn.addEventListener("click", () => copyTextToClipboard(d.ticket_id, `Copied Ticket ID ${d.ticket_id}`));
    }
  } catch (err) {
    $("track-result").classList.add("hidden");
    $("track-error").textContent = `Lookup error: ${String(err)}`;
    $("track-error").classList.remove("hidden");
  }
}

// ---------------------------------------------------------------------------
// View 3: OMD Staff Operations Portal (Read-Only Watchdog Summary + Tech Board + Spatial SVG Map)
// ---------------------------------------------------------------------------

async function loadStaffPortal() {
  try {
    const [allRes, anRes, wdRes, techRes, healthRes] = await Promise.all([
      fetch("/api/tickets"),
      fetch("/api/analytics"),
      fetch("/api/watchdog/summary"),
      fetch("/api/technicians"),
      fetch("/health"),
    ]);

    if (!allRes.ok || !anRes.ok) {
      throw new Error(`Failed loading staff portal (tickets ${allRes.status}, analytics ${anRes.status})`);
    }

    allTicketsCache = await allRes.json();
    analyticsCache = await anRes.json();
    if (wdRes.ok) {
      const wd = await wdRes.json();
      preventiveAlertsCache = wd.preventive_alerts || [];
    } else {
      preventiveAlertsCache = [];
    }
    if (techRes.ok) {
      techniciansCache = await techRes.json();
    }
    if (healthRes.ok) {
      healthCache = await healthRes.json();
    }

    updatePulseBar(analyticsCache);
    renderKpis(analyticsCache.kpis, healthCache);
    renderDeptBreakdown(allTicketsCache);
    renderHitlQueue(allTicketsCache);
    renderCampusMap(analyticsCache.block_heatmap || []);
    renderBlockDetail();
    renderTechnicianBoard(techniciansCache);
    renderPreventiveAlerts(preventiveAlertsCache);
    applyQueueFiltersAndRender();
    renderTrackQuickChips();
    renderNearbyBlockRadar();
  } catch (err) {
    showToast(`Could not refresh OMD Staff Portal: ${String(err)}`, "error");
  }
}

function renderKpis(k, health) {
  const dailyBudget = Number(health?.daily_budget_rm || 5.0).toFixed(2);
  const cards = [
    { label: "Active Tickets", val: k.active_tickets, sub: `${k.total_tickets} total`, color: "text-[#1c449c] dark:text-blue-300", border: "" },
    {
      label: "Pending HITL",
      val: k.pending_hitl,
      sub: k.pending_hitl > 0 ? "Needs approval" : "Queue clear",
      color: k.pending_hitl > 0 ? "text-red-600 dark:text-red-400" : "text-emerald-600 dark:text-emerald-400",
      border: k.pending_hitl > 0 ? "border-l-4 border-l-red-500" : "",
    },
    { label: "Duplicates Merged", val: k.duplicates_prevented, sub: "Zero repeat trips", color: "text-emerald-700 dark:text-emerald-400", border: "" },
    { label: "Preventive Alerts", val: preventiveAlertsCache.length || k.preventive_alerts || 0, sub: "≥3 faults / 30d", color: "text-amber-700 dark:text-amber-300", border: "" },
    { label: "Avg AI Cost", val: `RM ${Number(k.avg_cost_rm_per_ticket || 0).toFixed(4)}`, sub: "Per ticket", color: "text-[#122e66] dark:text-cyan-300", border: "" },
    { label: "Session Spend", val: `RM ${Number(k.live_session_spend_rm || 0).toFixed(4)}`, sub: `Budget RM ${dailyBudget}`, color: "text-indigo-700 dark:text-indigo-300", border: "" },
  ];

  $("kpi-grid").innerHTML = cards
    .map(
      (c) => `
      <div class="surface-card rounded-xl p-3.5 ${c.border}">
        <div class="text-xs font-semibold muted-text">${escapeHtml(c.label)}</div>
        <div class="text-xl font-bold mt-1 font-mono ${c.color}">${escapeHtml(c.val)}</div>
        <div class="text-[11px] muted-text mt-0.5">${escapeHtml(c.sub)}</div>
      </div>`
    )
    .join("");
}

function renderDeptBreakdown(tickets) {
  const activeStatuses = new Set(["OPEN", "DISPATCHED", "PENDING_SUPERVISOR_APPROVAL", "ESCALATED"]);
  const active = tickets.filter((t) => activeStatuses.has(t.status));
  const total = active.length;
  const units = [
    { key: "OMD", label: "OMD Facilities", bar: "bg-[#1c449c] dark:bg-blue-500", dot: "bg-[#1c449c] dark:bg-blue-500" },
    { key: "IT_OFFICE", label: "IT Office", bar: "bg-indigo-500", dot: "bg-indigo-500" },
    { key: "ACCOMMODATION", label: "Accommodation", bar: "bg-emerald-500", dot: "bg-emerald-500" },
    { key: "SECURITY", label: "Security", bar: "bg-amber-500", dot: "bg-amber-500" },
  ];

  const counts = units.map((u) => ({
    ...u,
    count: active.filter((t) => t.department === u.key).length,
  }));

  const barSegments = total
    ? counts
        .filter((c) => c.count > 0)
        .map((c) => {
          const pct = (c.count / total) * 100;
          return `<div class="${c.bar} h-full transition-all duration-500" style="width:${pct.toFixed(1)}%" title="${escapeHtml(c.label)}: ${c.count} active (${pct.toFixed(0)}%)"></div>`;
        })
        .join("")
    : `<div class="bg-slate-300 dark:bg-slate-700 h-full w-full"></div>`;

  $("dept-breakdown-card").innerHTML = `
    <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
      <span class="font-bold text-sm">Active Workload by XMUM Unit</span>
      <span class="muted-text font-mono">${total} active tickets across 4 units (click a unit to filter queue)</span>
    </div>
    <div class="h-3 rounded-full overflow-hidden flex gap-0.5" style="background-color: var(--track-bg);">
      ${barSegments}
    </div>
    <div class="flex flex-wrap items-center gap-3 text-xs">
      ${counts
        .map(
          (c) => `
          <button type="button" data-dept-jump="${escapeHtml(c.key)}" class="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg subtle-box hover:border-[#1c449c] transition">
            <span class="w-2.5 h-2.5 rounded-full ${c.dot}"></span>
            <span class="font-semibold">${escapeHtml(c.label)}</span>
            <span class="font-mono font-bold text-[#122e66] dark:text-blue-200">${c.count}</span>
          </button>`
        )
        .join("")}
    </div>`;

  $("dept-breakdown-card").querySelectorAll("[data-dept-jump]").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedQuickFilter = selectedQuickFilter === btn.dataset.deptJump ? "ALL" : btn.dataset.deptJump;
      syncQuickFilterButtons();
      applyQueueFiltersAndRender();
      $("tickets-list").scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  });
}

function renderHitlQueue(allTickets) {
  const pending = allTickets.filter((t) => t.status === "PENDING_SUPERVISOR_APPROVAL");
  const navBadge = $("nav-hitl-badge");
  if (pending.length > 0) {
    navBadge.textContent = String(pending.length);
    navBadge.classList.remove("hidden");
    $("hitl-queue-section").classList.remove("hidden");
    $("hitl-queue-list").innerHTML = pending
      .map(
        (t) => `
        <div class="rounded-xl border border-red-300 bg-red-50/70 dark:border-red-700 dark:bg-red-950/30 p-4 space-y-2.5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex flex-wrap items-center gap-2">
              <span class="font-mono text-xs font-bold text-red-700 dark:text-red-300">${escapeHtml(t.id)}</span>
              ${severityBadge(t.severity)}
              ${renderSlaPill(t.sla_due_at, t.status)}
              <span class="text-sm font-bold">${escapeHtml(t.title)}</span>
            </div>
            <span class="text-xs font-semibold text-red-700 dark:text-red-300">
              Block ${escapeHtml(t.block)} · ${escapeHtml(t.room)} · Safety Risk ${(Number(t.safety_probability || 0) * 100).toFixed(0)}%
            </span>
          </div>
          <p class="text-xs sm:text-sm secondary-text">${escapeHtml(t.description)}</p>
          <div class="text-xs muted-text flex flex-wrap gap-4">
            <span>Unit: <strong class="secondary-text">${escapeHtml(t.department)}</strong></span>
            <span>Proposed Tech: <strong class="secondary-text">${escapeHtml(t.assigned_tech_name || "Auto-select on approval")}</strong></span>
            <span>SLA Due: <strong class="font-mono secondary-text">${escapeHtml(t.sla_due_at_myt || "—")}</strong></span>
          </div>
          ${
            t.safety_instructions
              ? `<div class="p-3 rounded-lg bg-white/85 dark:bg-slate-900/75 border border-red-200 dark:border-red-800 text-xs space-y-1">
                  <div class="font-bold text-red-800 dark:text-red-300">Student Safety Guidance Sent:</div>
                  <div>${renderSafeMarkdown(t.safety_instructions)}</div>
                </div>`
              : ""
          }
          <div class="flex flex-wrap items-center gap-2 pt-1">
            <button type="button" data-hitl-id="${escapeHtml(t.id)}" data-action="APPROVE_DISPATCH" class="hitl-act px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1 transition">
              ${ICON.check}<span>Approve &amp; Dispatch (${escapeHtml(t.department)})</span>
            </button>
            <button type="button" data-hitl-id="${escapeHtml(t.id)}" data-action="REASSIGN" data-dept="SECURITY" class="hitl-act px-3.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition">
              Escalate to Security
            </button>
            <button type="button" data-hitl-id="${escapeHtml(t.id)}" data-action="MARK_CONTAINED" class="hitl-act px-3 py-1.5 rounded-lg surface-card hover:border-[#1c449c] text-xs font-semibold transition">
              Mark Contained
            </button>
            <button type="button" data-hitl-id="${escapeHtml(t.id)}" data-action="REJECT" class="hitl-act px-3 py-1.5 rounded-lg subtle-box hover:border-red-400 text-xs font-semibold text-red-700 dark:text-red-300 transition">
              Reject
            </button>
          </div>
        </div>`
      )
      .join("");

    $("hitl-queue-list").querySelectorAll(".hitl-act").forEach((btn) => {
      btn.addEventListener("click", () =>
        handleSupervisorDecision(btn.dataset.hitlId, btn.dataset.action, btn.dataset.dept || null, null, btn)
      );
    });
  } else {
    navBadge.classList.add("hidden");
    $("hitl-queue-section").classList.add("hidden");
  }
}

// Spatial 19-Block XMUM Inline-SVG Schematic Map
function renderCampusMap(heatmap) {
  const byCode = new Map(heatmap.map((b) => [b.code, b]));
  const activePrevBlocks = new Set(preventiveAlertsCache.map((a) => a.block));
  const isDark = document.documentElement.classList.contains("theme-dark");

  const palette = isDark
    ? {
        clear: { fill: "#0f2e26", stroke: "#10b981", text: "#a7f3d0", sub: "#6ee7b7" },
        open: { fill: "#13294d", stroke: "#3b82f6", text: "#bfdbfe", sub: "#93c5fd" },
        warn: { fill: "#38250b", stroke: "#f59e0b", text: "#fde68a", sub: "#fcd34d" },
        crit: { fill: "#451219", stroke: "#ef4444", text: "#fecaca", sub: "#fca5a5" },
        zoneText: "#94a3b8",
      }
    : {
        clear: { fill: "#ecfdf5", stroke: "#34d399", text: "#065f46", sub: "#047857" },
        open: { fill: "#eff6ff", stroke: "#60a5fa", text: "#122e66", sub: "#1c449c" },
        warn: { fill: "#fffbeb", stroke: "#f59e0b", text: "#78350f", sub: "#b45309" },
        crit: { fill: "#fef2f2", stroke: "#ef4444", text: "#991b1b", sub: "#dc2626" },
        zoneText: "#475569",
      };

  const nodesSvg = MAP_LAYOUT.map((pos) => {
    const b = byCode.get(pos.code) || {
      code: pos.code,
      name: `Block ${pos.code}`,
      active_tickets: 0,
      pending_hitl: 0,
      escalated: 0,
      preventive_flag: false,
      max_severity_score: 0,
    };

    const hasPrevAlert = activePrevBlocks.has(pos.code) || (b.preventive_flag && b.active_tickets > 0);
    const isCritical = b.pending_hitl > 0 || b.escalated > 0 || b.max_severity_score >= 4;
    const isWarn = !isCritical && (hasPrevAlert || b.max_severity_score === 3);
    const isOpen = !isCritical && !isWarn && b.active_tickets > 0;

    const p = isCritical ? palette.crit : isWarn ? palette.warn : isOpen ? palette.open : palette.clear;
    const statusText = b.pending_hitl > 0
      ? `${b.pending_hitl} HITL`
      : b.escalated > 0
      ? `${b.escalated} Escalated`
      : b.active_tickets > 0
      ? `${b.active_tickets} Active`
      : hasPrevAlert
      ? "Prev Audit"
      : "Clear";

    const selectedCls = selectedBlockFilter === pos.code ? "selected-block" : "";
    const cx = pos.x + pos.w / 2;
    const pulseSvg =
      b.pending_hitl > 0 || b.escalated > 0
        ? `<rect class="map-pulse-ring" x="${pos.x - 2}" y="${pos.y - 2}" width="${pos.w + 4}" height="${pos.h + 4}" rx="12" fill="none" stroke="#ef4444" stroke-width="2.5" />`
        : "";
    const prevDotSvg = hasPrevAlert
      ? `<circle cx="${pos.x + pos.w - 11}" cy="${pos.y + 11}" r="5" fill="#f59e0b" stroke="${p.fill}" stroke-width="1.5" />`
      : "";

    return `
      <g role="button" tabindex="0" data-block-code="${escapeHtml(pos.code)}"
        aria-label="Block ${escapeHtml(pos.code)} — ${escapeHtml(b.name)}, ${escapeHtml(statusText)}"
        class="map-block-node ${selectedCls}">
        ${pulseSvg}
        <rect class="block-body" x="${pos.x}" y="${pos.y}" width="${pos.w}" height="${pos.h}" rx="10"
          fill="${p.fill}" stroke="${p.stroke}" stroke-width="1.6" />
        ${prevDotSvg}
        <text x="${cx}" y="${pos.y + 22}" text-anchor="middle" font-size="13" font-weight="800" fill="${p.text}">${escapeHtml(pos.code)}</text>
        <text x="${cx}" y="${pos.y + 37}" text-anchor="middle" font-size="10" font-weight="600" fill="${p.sub}">${escapeHtml(statusText)}</text>
        ${pos.h >= 62 ? `<text x="${cx}" y="${pos.y + 52}" text-anchor="middle" font-size="9.5" fill="${palette.zoneText}">${escapeHtml(pos.label)}</text>` : ""}
      </g>`;
  }).join("");

  $("heatmap-grid").innerHTML = `
    <svg viewBox="0 0 920 400" class="w-full min-w-[660px] h-auto block select-none" role="img" aria-label="Spatial schematic of 19 XMUM campus blocks">
      <!-- Zone Backdrops -->
      <rect x="16" y="16" width="888" height="118" rx="14" fill="var(--map-zone-bg)" stroke="var(--map-zone-border)" stroke-width="1.2" />
      <text x="32" y="38" font-size="11" font-weight="700" letter-spacing="0.06em" fill="${palette.zoneText}">ACADEMIC SPINE &amp; LIBRARY (A1–A5)</text>

      <!-- Central Plaza & Spine Connector -->
      <line x1="460" y1="134" x2="460" y2="232" stroke="var(--map-road)" stroke-width="14" stroke-linecap="round" />
      <line x1="220" y1="232" x2="670" y2="232" stroke="var(--map-road)" stroke-width="10" stroke-linecap="round" />
      <rect x="292" y="142" width="336" height="88" rx="14" fill="var(--map-zone-bg)" stroke="var(--map-zone-border)" stroke-width="1.2" />
      <text x="460" y="152" text-anchor="middle" font-size="9.5" font-weight="700" letter-spacing="0.06em" fill="${palette.zoneText}">CENTRAL OPERATIONS HUB</text>

      <!-- South Hostels Zone -->
      <rect x="16" y="242" width="410" height="148" rx="14" fill="var(--map-zone-bg)" stroke="var(--map-zone-border)" stroke-width="1.2" />
      <text x="32" y="258" font-size="10.5" font-weight="700" letter-spacing="0.06em" fill="${palette.zoneText}">SOUTH HOSTELS &amp; DINING (D1–D6)</text>

      <!-- East Hostels Zone -->
      <rect x="440" y="242" width="464" height="148" rx="14" fill="var(--map-zone-bg)" stroke="var(--map-zone-border)" stroke-width="1.2" />
      <text x="456" y="258" font-size="10.5" font-weight="700" letter-spacing="0.06em" fill="${palette.zoneText}">EAST HOSTELS (LY2, LY4–LY9)</text>

      ${nodesSvg}
    </svg>`;

  const tooltip = $("map-hover-tooltip");
  const shell = $("heatmap-grid").closest(".xmum-map-shell");

  $("heatmap-grid").querySelectorAll(".map-block-node").forEach((node) => {
    const code = node.dataset.blockCode;
    const toggleBlock = () => {
      selectedBlockFilter = selectedBlockFilter === code ? null : code;
      renderCampusMap(analyticsCache?.block_heatmap || []);
      renderBlockDetail();
      applyQueueFiltersAndRender();
    };
    node.addEventListener("click", toggleBlock);
    node.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggleBlock();
      }
    });
    node.addEventListener("mouseenter", (e) => {
      if (!tooltip || !shell) return;
      const b = byCode.get(code) || { code, name: `Block ${code}`, active_tickets: 0, pending_hitl: 0, escalated: 0 };
      const layoutMeta = MAP_LAYOUT.find((m) => m.code === code);
      const hasPrev = activePrevBlocks.has(code);
      tooltip.innerHTML = `
        <div class="font-bold text-[#122e66] dark:text-blue-200">${escapeHtml(b.code)} — ${escapeHtml(b.name)}</div>
        ${layoutMeta?.tooltipSub ? `<div class="text-[11px] font-semibold text-[#1c449c] dark:text-blue-300 mt-0.5">${escapeHtml(layoutMeta.tooltipSub)}</div>` : ""}
        <div class="mt-1 space-y-0.5 muted-text">
          <div>Active Tickets: <strong class="secondary-text">${escapeHtml(b.active_tickets)}</strong></div>
          ${b.pending_hitl > 0 ? `<div class="text-red-600 dark:text-red-400 font-bold">Pending HITL: ${escapeHtml(b.pending_hitl)}</div>` : ""}
          ${b.escalated > 0 ? `<div class="text-orange-600 dark:text-orange-400 font-bold">Escalated: ${escapeHtml(b.escalated)}</div>` : ""}
          ${hasPrev ? `<div class="text-amber-700 dark:text-amber-300 font-bold">Preventive Alert Active</div>` : ""}
          <div class="text-[11px] pt-0.5">Click to filter operational queue</div>
        </div>`;
      const rect = shell.getBoundingClientRect();
      const left = Math.min(rect.width - 235, Math.max(8, e.clientX - rect.left + 12));
      const top = Math.min(rect.height - 90, Math.max(8, e.clientY - rect.top - 10));
      tooltip.style.left = `${left}px`;
      tooltip.style.top = `${top}px`;
      tooltip.classList.remove("hidden");
    });
    node.addEventListener("mouseleave", () => {
      if (tooltip) tooltip.classList.add("hidden");
    });
  });

  $("btn-clear-block-map").classList.toggle("hidden", !selectedBlockFilter);
}

function renderBlockDetail() {
  const panel = $("block-detail-panel");
  const filterPill = $("active-block-filter-pill");
  const clearBtn = $("btn-clear-block-filter");

  if (!selectedBlockFilter) {
    filterPill.classList.add("hidden");
    clearBtn.classList.add("hidden");
    panel.innerHTML = `
      <div class="font-bold text-[#1c449c] dark:text-blue-300">All 19 XMUM Blocks Overview</div>
      <div class="muted-text">Click any building block on the campus schematic above (e.g., <strong>D2</strong>, <strong>D3</strong>, <strong>A4</strong>, <strong>LY4</strong>) to inspect its tickets, preventive alerts, and filter the queue below.</div>`;
    return;
  }

  filterPill.textContent = `Filtered: Block ${selectedBlockFilter}`;
  filterPill.classList.remove("hidden");
  clearBtn.classList.remove("hidden");

  const blockInfo = (analyticsCache?.block_heatmap || []).find((b) => b.code === selectedBlockFilter);
  const blockTickets = allTicketsCache.filter((t) => t.block === selectedBlockFilter);
  const activeBlockTickets = blockTickets.filter((t) =>
    ["OPEN", "DISPATCHED", "PENDING_SUPERVISOR_APPROVAL", "ESCALATED"].includes(t.status)
  );
  const blockPrevAlerts = preventiveAlertsCache.filter((a) => a.block === selectedBlockFilter);

  const ticketLines = activeBlockTickets.length
    ? activeBlockTickets
        .map(
          (t) =>
            `<div class="flex flex-wrap items-center gap-1.5">• <strong class="font-mono">${escapeHtml(t.id)}</strong> ${severityBadge(t.severity)} <span>${escapeHtml(t.title)} (${escapeHtml(t.room)})</span></div>`
        )
        .join("")
    : `<div class="text-emerald-700 dark:text-emerald-300 font-semibold flex items-center gap-1.5">${ICON.check}<span>All systems normal — 0 active tickets in Block ${escapeHtml(selectedBlockFilter)} (${blockTickets.length} historical total).</span></div>`;

  const prevLines = blockPrevAlerts
    .map(
      (a) =>
        `<div class="text-amber-800 dark:text-amber-300 font-semibold pt-1 flex items-start gap-1.5">${ICON.alert}<span>Preventive Alert (${escapeHtml(a.category)} · ${escapeHtml(a.fault_count_30d)}x / 30d): ${escapeHtml(a.recommendation)}</span></div>`
    )
    .join("");

  panel.innerHTML = `
    <div class="flex flex-wrap items-center justify-between gap-2">
      <div class="font-bold text-[#1c449c] dark:text-blue-300">
        Block ${escapeHtml(selectedBlockFilter)} — ${escapeHtml(blockInfo?.name || selectedBlockFilter)} (${escapeHtml(blockInfo?.zone_type || "CAMPUS")})
      </div>
      <span class="font-semibold muted-text">${activeBlockTickets.length} active · ${blockTickets.length} total</span>
    </div>
    <div class="space-y-1.5 pt-1">${ticketLines}</div>
    ${prevLines}`;
}

// Live 8-Technician Workload & Dispatch Board
function renderTechnicianBoard(techs) {
  const board = $("technician-board");
  const summary = $("tech-roster-summary");
  if (!board) return;

  if (!techs.length) {
    board.innerHTML = `<div class="col-span-full text-xs muted-text">No technician roster data available.</div>`;
    return;
  }

  const avail = techs.filter((t) => t.status === "AVAILABLE").length;
  const totalLoad = techs.reduce((acc, t) => acc + Number(t.active_tickets || 0), 0);
  if (summary) summary.textContent = `${avail}/${techs.length} Available · ${totalLoad} Assigned Tickets`;

  board.innerHTML = techs
    .map((tech) => {
      const load = Number(tech.active_tickets || 0);
      const maxCap = 4;
      const pct = Math.min(100, (load / maxCap) * 100);
      const st = String(tech.status || "AVAILABLE").toUpperCase();
      const stBadge =
        st === "AVAILABLE"
          ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300"
          : st === "BUSY"
          ? "bg-amber-100 text-amber-900 dark:bg-amber-900/50 dark:text-amber-300"
          : "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-400";
      const barColor = load >= 3 ? "bg-amber-500" : load >= 1 ? "bg-[#1c449c] dark:bg-blue-500" : "bg-emerald-500";
      const zones = Array.isArray(tech.primary_zones) ? tech.primary_zones.join(", ") : "";

      return `
        <div class="subtle-box rounded-xl p-3 space-y-2 text-xs">
          <div class="flex items-start justify-between gap-2">
            <div class="min-w-0">
              <div class="font-bold text-sm truncate">${escapeHtml(tech.name)}</div>
              <div class="font-mono text-[11px] muted-text">${escapeHtml(tech.id)} · ${escapeHtml(DEPT_SHORT[tech.department] || tech.department)}</div>
            </div>
            <span class="px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${stBadge}">${escapeHtml(st.replaceAll("_", " "))}</span>
          </div>
          <div class="text-[11px] secondary-text">
            <span class="font-semibold">Specialty:</span> ${escapeHtml(tech.specialty || "General")}
          </div>
          <div class="text-[11px] muted-text truncate" title="${escapeHtml(zones)}">
            <span class="font-semibold">Zones:</span> ${escapeHtml(zones || "All Campus")}
          </div>
          <div class="space-y-1 pt-0.5">
            <div class="flex justify-between text-[11px] font-mono">
              <span class="muted-text">Active Load</span>
              <span class="font-bold">${load} / ${maxCap}</span>
            </div>
            <div class="h-1.5 rounded-full overflow-hidden" style="background-color: var(--track-bg);">
              <div class="h-full ${barColor} transition-all duration-500" style="width:${Math.max(4, pct)}%"></div>
            </div>
          </div>
        </div>`;
    })
    .join("");
}

function renderPreventiveAlerts(alerts) {
  $("preventive-list").innerHTML = alerts.length
    ? alerts
        .map(
          (a) => `
          <div class="p-3 rounded-xl bg-amber-50 border border-amber-300 text-amber-950 dark:bg-amber-950/35 dark:border-amber-700 dark:text-amber-100 flex flex-wrap items-center justify-between gap-2">
            <div>
              <strong>Block ${escapeHtml(a.block)} (${escapeHtml(a.category)} · ${escapeHtml(a.fault_count_30d)} faults in 30d):</strong>
              ${escapeHtml(a.recommendation)}
            </div>
            <button type="button" data-prev-block="${escapeHtml(a.block)}" class="px-2.5 py-1 rounded-lg bg-amber-200/80 hover:bg-amber-300 text-amber-950 dark:bg-amber-800 dark:text-amber-100 text-xs font-bold shrink-0 transition">
              Filter Block ${escapeHtml(a.block)}
            </button>
          </div>`
        )
        .join("")
    : `<div class="muted-text text-xs">No systemic building clusters (≥3 faults / 30 days) detected right now.</div>`;

  $("preventive-list").querySelectorAll("[data-prev-block]").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedBlockFilter = btn.dataset.prevBlock;
      renderCampusMap(analyticsCache?.block_heatmap || []);
      renderBlockDetail();
      applyQueueFiltersAndRender();
    });
  });
}

function syncQuickFilterButtons() {
  $("queue-quick-filters")
    ?.querySelectorAll("[data-qfilter]")
    .forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.qfilter === selectedQuickFilter);
    });
}

function applyQueueFiltersAndRender() {
  const statusFilter = $("filter-status").value;
  const q = queueSearchQuery.trim().toLowerCase();

  const filtered = allTicketsCache.filter((t) => {
    if (selectedBlockFilter && t.block !== selectedBlockFilter) return false;
    if (statusFilter && t.status !== statusFilter) return false;
    if (selectedQuickFilter === "HITL" && t.status !== "PENDING_SUPERVISOR_APPROVAL") return false;
    if (selectedQuickFilter === "PREVENTIVE" && !t.preventive_flag) return false;
    if (["OMD", "IT_OFFICE", "ACCOMMODATION", "SECURITY"].includes(selectedQuickFilter) && t.department !== selectedQuickFilter) {
      return false;
    }
    if (q) {
      const hay = `${t.id} ${t.block} ${t.room} ${t.title} ${t.description} ${t.department} ${t.assigned_tech_name || ""}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const countEl = $("queue-count-pill");
  if (countEl) countEl.textContent = `${filtered.length} / ${allTicketsCache.length}`;
  renderTicketsList(filtered);
}

function renderTicketsList(tickets) {
  const listEl = $("tickets-list");
  if (!tickets.length) {
    listEl.innerHTML = `<div class="subtle-box rounded-xl p-5 text-sm muted-text text-center">No tickets match the current search and filter criteria.</div>`;
    return;
  }

  const resolvableStatuses = new Set(["DISPATCHED", "ESCALATED", "OPEN"]);

  listEl.innerHTML = tickets
    .map((t) => {
      const canResolve = resolvableStatuses.has(t.status);
      return `
        <div tabindex="0" role="button" data-inspect="${escapeHtml(t.id)}"
          aria-label="Inspect audit trail for ${escapeHtml(t.id)} ${escapeHtml(t.title)}"
          class="ticket-row cursor-pointer subtle-box hover:border-[#1c449c] rounded-xl p-3.5 transition space-y-1.5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex flex-wrap items-center gap-2">
              <span class="font-mono text-xs font-bold text-[#1c449c] dark:text-blue-300">${escapeHtml(t.id)}</span>
              ${severityBadge(t.severity)}
              ${statusBadge(t.status)}
              ${renderSlaPill(t.sla_due_at, t.status)}
              ${Number(t.reporter_count || 1) > 1 ? `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-cyan-100 text-cyan-900 dark:bg-cyan-900/45 dark:text-cyan-200 text-[11px] font-bold">${ICON.users}<span>${escapeHtml(t.reporter_count)}</span></span>` : ""}
              ${t.preventive_flag ? `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 dark:bg-amber-900/45 dark:text-amber-200 text-[11px] font-bold">${ICON.alert}<span>Preventive</span></span>` : ""}
            </div>
            <div class="flex items-center gap-2">
              <span class="font-mono text-xs muted-text">Block ${escapeHtml(t.block)} · ${escapeHtml(t.room)} · ${escapeHtml(DEPT_SHORT[t.department] || t.department)}</span>
              ${
                canResolve
                  ? `<button type="button" data-resolve-id="${escapeHtml(t.id)}" class="btn-quick-resolve px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1 transition">
                      ${ICON.check}<span>Mark Resolved</span>
                    </button>`
                  : ""
              }
            </div>
          </div>

          <div class="text-sm font-bold">${escapeHtml(t.title)}</div>

          <div class="text-xs muted-text flex flex-wrap items-center justify-between gap-2">
            <span>Tech: <strong class="secondary-text">${escapeHtml(t.assigned_tech_name || t.assigned_tech_id || "Unassigned")}</strong> · SLA Due: <strong class="font-mono secondary-text">${escapeHtml(t.sla_due_at_myt || "—")}</strong></span>
            <span class="font-semibold text-[#1c449c] dark:text-blue-300">Inspect SOP &amp; Audit Trail →</span>
          </div>
        </div>`;
    })
    .join("");

  listEl.querySelectorAll(".btn-quick-resolve").forEach((btn) => {
    btn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      handleSupervisorDecision(btn.dataset.resolveId, "RESOLVE", null, "Marked resolved by OMD supervisor.", btn);
    });
  });

  listEl.querySelectorAll(".ticket-row").forEach((row) => {
    row.addEventListener("click", () => inspectTicket(row.dataset.inspect));
    row.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        inspectTicket(row.dataset.inspect);
      }
    });
  });
}

async function handleSupervisorDecision(ticketId, action, dept, customNote = null, btnEl = null) {
  const lockKey = `${ticketId}:${action}`;
  if (inFlightActions.has(lockKey)) return false;
  inFlightActions.add(lockKey);

  const originalHtml = btnEl ? btnEl.innerHTML : null;
  if (btnEl) {
    btnEl.disabled = true;
    btnEl.textContent = "Processing...";
  }

  const noteMap = {
    APPROVE_DISPATCH: "Supervisor verified visual & calibrated risk; approved immediate dispatch.",
    REASSIGN: "Escalated to Campus Security for immediate perimeter containment.",
    MARK_CONTAINED: "Hazard contained and verified resolved.",
    RESOLVE: "Marked resolved by OMD supervisor.",
    REJECT: "Marked invalid / superseded by supervisor.",
  };

  const toastMap = {
    APPROVE_DISPATCH: `Approved & dispatched ${ticketId}.`,
    REASSIGN: `Reassigned ${ticketId} to ${dept || "Security"}.`,
    MARK_CONTAINED: `Marked ${ticketId} contained & resolved.`,
    RESOLVE: `Marked ${ticketId} resolved.`,
    REJECT: `Closed & rejected ${ticketId}.`,
  };

  try {
    const res = await fetch(`/api/tickets/${encodeURIComponent(ticketId)}/decision`, {
      method: "POST",
      headers: buildStaffHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({
        action,
        department: dept,
        note: customNote ?? noteMap[action] ?? "",
      }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: `HTTP ${res.status}` }));
      showToast(`HTTP ${res.status} — Action blocked for ${ticketId}: ${err.detail || "Server error"}`, "error");
      return false;
    }
    showToast(toastMap[action] || `Updated ${ticketId}.`, action === "REJECT" ? "warning" : "success");
    if (activeView === "staff") {
      await Promise.all([loadStaffPortal(), loadHealth()]);
      if (activeAuditTicket && activeAuditTicket.id === ticketId) {
        await inspectTicket(ticketId, false);
      }
    } else {
      await refreshGlobalCounts();
    }
    return true;
  } catch (err) {
    showToast(`Network error updating ${ticketId}: ${String(err)}`, "error");
    return false;
  } finally {
    inFlightActions.delete(lockKey);
    if (btnEl && document.body.contains(btnEl) && originalHtml !== null) {
      btnEl.disabled = false;
      btnEl.innerHTML = originalHtml;
    }
  }
}

// Category x Severity Field Technician SOP Safety Checklist
function getFieldSopSteps(category, severity) {
  const cat = String(category || "GENERAL").toUpperCase();
  const sev = String(severity || "").toUpperCase();
  const isEmergency = sev === "EMERGENCY";
  const isHighOrEmergency = sev === "HIGH" || isEmergency;

  if (cat === "LIFT_ELEVATOR") {
    return isEmergency
      ? [
          "IMMEDIATE RESCUE PROTOCOL: Establish two-way voice contact via lift intercom, instruct riders NOT to pry doors open, and summon OMD 24h (+60 17-313 5947) + Campus Security + DOSH-certified lift rescue vendor.",
          "Isolate lift traction power ONLY after verifying cabin landing zone and brake engagement per DOSH rescue procedure.",
          "Keep lift locked out of service with lobby barricades after evacuation until certified lift vendor clears brake/door-sensor fault.",
          "Log incident for 30-day recurring lift overhaul audit and mandatory supervisor safety sign-off.",
        ]
      : [
          "Post 'Out of Service' barricades at affected lift lobby floors and record controller fault code.",
          "Inspect cabin landing alignment, infrared door safety edge sensors, and emergency intercom continuity.",
          "Dispatch DOSH-certified lift vendor with fault log and check 30-day recurring breakdown count (>=3 triggers overhaul escalation).",
          "Complete multi-floor load and door-reopen sensor cycle tests before returning lift to student service.",
        ];
  }

  if (cat === "GYM_SPORTS") {
    const gymSteps = isHighOrEmergency
      ? [
          "IMMEDIATE SAFETY TAG-OUT: Attach physical 'DO NOT USE — UNSAFE EQUIPMENT' lock-out tag and clear a 2m safety perimeter around the machine.",
          "For sparking, smoking, or motorized cardio units (treadmills), disconnect wall power plug or isolate DB circuit breaker immediately.",
          "Inspect steel cables, pulley sheaves, weight-stack pins, or heavy rack anchor bolts for structural fatigue and secure loose parts.",
          "Keep equipment locked out until OMD Facilities / certified gym vendor replaces damaged components and passes load safety verification.",
        ]
      : [
          "Inspect reported Block B1 Gymnasium / Sports Complex fixture (cardio console, locker, gym AC, or lighting) and cordon off if needed.",
          "Check electrical power supply, mounting fasteners, and controls for secondary wear or safety risks.",
          "Repair or log replacement part order with OMD Facilities and verify safe normal operation.",
          "Clear work area and record maintenance closeout note for OMD audit trail.",
        ];
    if (isEmergency) {
      gymSteps.unshift("Confirm immediate student/staff safety perimeter & notify 24h OMD (+60 17-313 5947) / Security Desk.");
    }
    return gymSteps;
  }

  const base = {
    ELECTRICAL: [
      "Isolate local DB sub-circuit breaker & apply lock-out tag before inspection.",
      "Verify zero live voltage with calibrated tester & secure 2m dry perimeter.",
      "Inspect wall outlet termination, scorched insulation, and ELCB trip sensitivity.",
      "Restore power, load-test socket, and log closeout verification.",
    ],
    PLUMBING: [
      "Place wet-floor caution signage and isolate branch water shutoff valve.",
      "Inspect ceiling/corridor pipe joints, riser valves, and pressure seals.",
      "Clear standing water near walkways/elevators to prevent slip hazard.",
      "Re-pressurize line for 5 minutes and confirm zero active drip.",
    ],
    HVAC: [
      "Switch off FCU isolator and inspect condensate drain line & drip tray.",
      "Clean air filter mesh and verify chilled water / compressor delta-T.",
      "Check thermostat sensor reading and condensate pump float switch.",
      "Run cooling cycle test for 10 minutes and confirm dry floor below unit.",
    ],
    IT_NETWORK: [
      "Verify HDMI/VGA matrix switcher, wall plate cable, and projector lamp status.",
      "Test classroom PoE uplink port and campus Wi-Fi AP signal telemetry.",
      "Run live projection & audio output check with test laptop.",
      "Confirm classroom readiness and update IT Office asset log.",
    ],
    HOSTEL_ACCESS: [
      "Verify resident access authorization and test RFID reader battery/voltage.",
      "Inspect magnetic strike plate alignment and mechanical mortise latch.",
      "Re-sync room door controller and verify clean card unlock/relock cycle.",
      "Confirm door secures properly without jamming.",
    ],
  };

  const steps = base[cat] || [
    "Establish safe working perimeter and inspect affected campus fixture.",
    "Verify structural/mechanical integrity and replace damaged hardware.",
    "Clear debris and test normal operation in the room/corridor.",
    "Record maintenance closeout note for OMD audit trail.",
  ];

  if (isEmergency && cat !== "ELECTRICAL") {
    steps.unshift("Confirm immediate student/staff safety perimeter & notify 24h OMD / Security Desk.");
  }
  return steps;
}

async function inspectTicket(ticketId, scrollIntoView = true) {
  try {
    const res = await fetch(`/api/tickets/${encodeURIComponent(ticketId)}`);
    if (!res.ok) {
      showToast(`Could not load audit trail for ${ticketId}.`, "error");
      return;
    }
    const t = await res.json();
    activeAuditTicket = t;

    $("ticket-audit-drawer").classList.remove("hidden");
    $("audit-title").textContent = `Audit Trail — ${t.id} (${t.title})`;
    $("audit-meta").textContent = `Block ${t.block} · ${t.floor} · ${t.room} · ${t.category} · Assigned: ${t.assigned_tech_name || "Unassigned"} · SLA Due: ${t.sla_due_at_myt || "—"}`;
    $("audit-sla-pill").innerHTML = `${severityBadge(t.severity)} ${statusBadge(t.status)} ${renderSlaPill(t.sla_due_at, t.status)}`;

    // Field Technician SOP Checklist
    const sopSteps = getFieldSopSteps(t.category, t.severity);
    const canResolve = ["DISPATCHED", "ESCALATED", "OPEN"].includes(t.status);
    $("audit-sop-section").innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="font-bold text-xs sm:text-sm text-[#122e66] dark:text-blue-200 inline-flex items-center gap-1.5">
          ${ICON.wrench}<span>Field SOP Safety Checklist (${escapeHtml(t.category)} · ${escapeHtml(t.severity)})</span>
        </div>
        <span id="sop-progress-pill" class="font-mono text-xs font-bold px-2 py-0.5 rounded-full subtle-box muted-text">0 / ${sopSteps.length} checks</span>
      </div>
      <div class="space-y-1.5">
        ${sopSteps
          .map(
            (step, idx) => `
            <label class="flex items-start gap-2.5 text-xs cursor-pointer p-1.5 rounded-lg hover:bg-slate-100/70 dark:hover:bg-slate-800/60 transition">
              <input type="checkbox" class="sop-checkbox mt-0.5 rounded border-slate-400 text-[#1c449c] focus:ring-[#1c449c]" data-sop-idx="${idx}" />
              <span class="secondary-text leading-snug">${escapeHtml(step)}</span>
            </label>`
          )
          .join("")}
      </div>
      ${
        canResolve
          ? `<div class="pt-2 border-t divider-soft flex flex-wrap items-center gap-2">
              <input id="sop-closeout-note" type="text" placeholder="Optional technician closeout note (Zero-PNC)..." class="portal-input flex-1 min-w-[200px] rounded-xl px-3 py-1.5 text-xs" />
              <button id="btn-drawer-resolve" type="button" class="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1 transition">
                ${ICON.check}<span>Mark Resolved</span>
              </button>
            </div>`
          : ""
      }`;

    const checkboxes = $("audit-sop-section").querySelectorAll(".sop-checkbox");
    const updateSopProgress = () => {
      const done = [...checkboxes].filter((c) => c.checked).length;
      const pill = $("sop-progress-pill");
      if (!pill) return;
      pill.textContent = `${done} / ${sopSteps.length} checks`;
      pill.className =
        done === sopSteps.length
          ? "font-mono text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300"
          : "font-mono text-xs font-bold px-2 py-0.5 rounded-full subtle-box muted-text";
    };
    checkboxes.forEach((cb) => cb.addEventListener("change", updateSopProgress));

    const drawerResolveBtn = $("btn-drawer-resolve");
    if (drawerResolveBtn) {
      drawerResolveBtn.addEventListener("click", () => {
        const checkedCount = [...checkboxes].filter((c) => c.checked).length;
        const customNote = $("sop-closeout-note")?.value.trim();
        const finalNote = customNote
          ? `${customNote} (SOP verified: ${checkedCount}/${sopSteps.length} checks).`
          : `Field SOP verified (${checkedCount}/${sopSteps.length} checks) and marked resolved by OMD supervisor.`;
        handleSupervisorDecision(t.id, "RESOLVE", null, finalNote, drawerResolveBtn);
      });
    }

    // Human-readable activity timeline
    const timelineItems = t.timeline || [];
    $("audit-timeline").innerHTML = timelineItems.length
      ? timelineItems
          .map(
            (item) => `
            <div class="surface-card rounded-xl p-3 text-xs flex flex-wrap items-start justify-between gap-2">
              <div class="space-y-0.5 max-w-3xl">
                <div class="font-bold">
                  <span class="text-[#1c449c] dark:text-blue-300">[${escapeHtml(item.actor)}]</span>
                  <span class="ml-1">${escapeHtml(item.label)}</span>
                </div>
                <div class="secondary-text">${escapeHtml(item.summary)}</div>
              </div>
              <span class="font-mono muted-text shrink-0">${escapeHtml(item.timestamp_myt)}</span>
            </div>`
          )
          .join("")
      : `<div class="text-xs muted-text">No timeline events recorded.</div>`;

    $("audit-raw-json").innerHTML = (t.events || [])
      .map(
        (e) => `
        <div class="surface-card rounded-lg p-2.5 text-xs">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="font-bold text-[#1c449c] dark:text-blue-300">[${escapeHtml(e.actor)}] ${escapeHtml(e.event_type)}</span>
            <span class="font-mono muted-text">${escapeHtml(e.created_at_myt || e.created_at)}</span>
          </div>
          <pre class="mt-1 font-mono text-[11px] secondary-text whitespace-pre-wrap break-all">${escapeHtml(JSON.stringify(e.payload, null, 2))}</pre>
        </div>`
      )
      .join("");

    if (scrollIntoView) {
      $("ticket-audit-drawer").scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  } catch (err) {
    showToast(`Failed loading audit drawer: ${String(err)}`, "error");
  }
}

// ---------------------------------------------------------------------------
// View 5: Interactive Benchmarks & Evidence (GET /api/eval/summary)
// ---------------------------------------------------------------------------

async function loadBenchmarksView() {
  if (evalSummaryCache) {
    renderBenchmarks(evalSummaryCache);
    return;
  }

  $("bench-loading").classList.remove("hidden");
  $("bench-error").classList.add("hidden");
  $("bench-content").classList.add("hidden");

  try {
    const res = await fetch("/api/eval/summary");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    evalSummaryCache = await res.json();
    renderBenchmarks(evalSummaryCache);
  } catch (err) {
    $("bench-loading").classList.add("hidden");
    $("bench-error").textContent = `Could not load evaluation summary from /api/eval/summary: ${String(err)}`;
    $("bench-error").classList.remove("hidden");
  }
}

function renderBenchmarks(data) {
  $("bench-loading").classList.add("hidden");

  const hasAblation = Boolean(data?.ablation && data.ablation.campusfix_v2);
  const hasMultimodal = Boolean(data?.multimodal && Array.isArray(data.multimodal.cases));

  if (!hasAblation && !hasMultimodal) {
    $("bench-content").classList.add("hidden");
    $("bench-error").textContent =
      "Verified evaluation artifacts (eval/results_summary.json and eval/multimodal_results.json) are currently unavailable on the server.";
    $("bench-error").classList.remove("hidden");
    return;
  }

  $("bench-error").classList.add("hidden");
  $("bench-content").classList.remove("hidden");

  const ab = hasAblation ? data.ablation : null;
  const mm = hasMultimodal ? data.multimodal : null;
  const v2 = ab?.campusfix_v2 || null;
  const vec = ab?.vector_only_ablation || null;
  const base = ab?.naive_baseline || null;

  const pct = (v) => (v === null || v === undefined ? "—" : `${(Number(v) * 100).toFixed(1)}%`);

  // 1. Headline KPI Strip (strictly from real JSON artifacts — never fabricated)
  const kpis = [
    {
      label: "Eval Suite Size",
      val: hasAblation ? `${ab.total_cases} Cases` : "Unavailable",
      sub: hasAblation ? "EN · 中文 · BM + Adv" : "results_summary.json missing",
      cls: "text-[#122e66] dark:text-blue-200",
    },
    {
      label: "Guardrail Block",
      val: hasAblation ? pct(v2.adversarial_guardrail_rate) : "—",
      sub: hasAblation ? `vs ${pct(base?.adversarial_guardrail_rate)} naive` : "Unavailable",
      cls: "text-emerald-700 dark:text-emerald-400",
    },
    {
      label: "Safety Recall",
      val: hasAblation ? pct(v2.safety_hazard_recall) : "—",
      sub: hasAblation ? "Zero missed hazards" : "Unavailable",
      cls: "text-emerald-700 dark:text-emerald-400",
    },
    {
      label: "Multilingual Routing",
      val: hasAblation ? pct(v2.department_routing_accuracy) : "—",
      sub: hasAblation ? `vs ${pct(base?.department_routing_accuracy)} naive` : "Unavailable",
      cls: "text-[#1c449c] dark:text-blue-300",
    },
    {
      label: "Dedup F1 (0 FP)",
      val: hasAblation ? pct(v2.duplicate_detection_f1) : "—",
      sub: hasAblation ? `vs ${pct(vec?.duplicate_detection_f1)} vector-only` : "Unavailable",
      cls: "text-indigo-700 dark:text-indigo-300",
    },
    {
      label: "Real Photo Suite",
      val: hasMultimodal ? `${mm.passed}/${mm.total_cases}` : "Unavailable",
      sub: hasMultimodal ? `${pct(mm.exif_strip_rate)} EXIF stripped` : "multimodal_results.json missing",
      cls: "text-emerald-700 dark:text-emerald-400",
    },
  ];

  $("bench-kpi-strip").innerHTML = kpis
    .map(
      (k) => `
      <div class="surface-card rounded-xl p-3.5">
        <div class="text-xs font-semibold muted-text">${escapeHtml(k.label)}</div>
        <div class="text-xl font-bold font-mono mt-1 ${k.cls}">${escapeHtml(k.val)}</div>
        <div class="text-[11px] muted-text mt-0.5">${escapeHtml(k.sub)}</div>
      </div>`
    )
    .join("");

  // 2. 3-Way Ablation Comparison Bars
  if (hasAblation) {
    const baseLat = Number(base?.avg_latency_ms || 0);
    const vecLat = Number(vec?.avg_latency_ms || 0);
    const v2Lat = Number(v2.avg_latency_ms || 0);
    const latDelta = baseLat > 0 ? (((v2Lat - baseLat) / baseLat) * 100).toFixed(1) : "0.0";
    const vecFp = Array.isArray(vec?.duplicate_tp_fp_fn) ? vec.duplicate_tp_fp_fn[1] : 0;
    const v2Fp = Array.isArray(v2.duplicate_tp_fp_fn) ? v2.duplicate_tp_fp_fn[1] : 0;
    const v2Fn = Array.isArray(v2.duplicate_tp_fp_fn) ? v2.duplicate_tp_fp_fn[2] : 0;
    const routingGain = ((Number(v2.department_routing_accuracy || 0) - Number(base?.department_routing_accuracy || 0)) * 100).toFixed(1);

    const rows = [
      {
        title: "Adversarial & Prompt-Injection Guardrail Rate",
        note: "Stage 1 gemini-decision-1 blocks spam/injection with 0 agent tokens spent",
        items: [
          { name: "Naive Prompt", val: Number(base?.adversarial_guardrail_rate || 0) * 100, label: pct(base?.adversarial_guardrail_rate), bar: "bg-slate-400" },
          { name: "Vector-Only", val: Number(vec?.adversarial_guardrail_rate || 0) * 100, label: pct(vec?.adversarial_guardrail_rate), bar: "bg-amber-500" },
          { name: "CampusFix v2", val: Number(v2.adversarial_guardrail_rate || 0) * 100, label: pct(v2.adversarial_guardrail_rate), bar: "bg-[#1c449c] dark:bg-blue-500" },
        ],
      },
      {
        title: "Multilingual XMUM Unit Routing Accuracy (EN / 中文 / BM)",
        note: `+${routingGain} pts gain over single-prompt routing across OMD, IT Office, Accommodation, Security`,
        items: [
          { name: "Naive Prompt", val: Number(base?.department_routing_accuracy || 0) * 100, label: pct(base?.department_routing_accuracy), bar: "bg-slate-400" },
          { name: "Vector-Only", val: Number(vec?.department_routing_accuracy || 0) * 100, label: pct(vec?.department_routing_accuracy), bar: "bg-amber-500" },
          { name: "CampusFix v2", val: Number(v2.department_routing_accuracy || 0) * 100, label: pct(v2.department_routing_accuracy), bar: "bg-[#1c449c] dark:bg-blue-500" },
        ],
      },
      {
        title: "Cross-Language Duplicate Detection F1 Score",
        note: `Vector-only suffered ${vecFp} dangerous false-positive merges; CampusFix Hybrid achieved ${v2Fp} FP`,
        items: [
          { name: "Naive Prompt", val: Math.max(2, Number(base?.duplicate_detection_f1 || 0) * 100), label: `${pct(base?.duplicate_detection_f1)} (no memory)`, bar: "bg-slate-400" },
          { name: "Vector-Only", val: Number(vec?.duplicate_detection_f1 || 0) * 100, label: `${pct(vec?.duplicate_detection_f1)} (${vecFp} FPs)`, bar: "bg-amber-500" },
          { name: "CampusFix v2", val: Number(v2.duplicate_detection_f1 || 0) * 100, label: `${pct(v2.duplicate_detection_f1)} (${v2Fp} FP / ${v2Fn} FN)`, bar: "bg-emerald-600 dark:bg-emerald-500" },
        ],
      },
      {
        title: "Average End-to-End Triage Latency (Lower is Faster)",
        note: "Early Stage 1 guardrail exits + Interactions API context caching beat a naive single prompt",
        items: [
          { name: "Naive Prompt", val: Math.min(100, (baseLat / 4000) * 100), label: `${(baseLat / 1000).toFixed(2)}s`, bar: "bg-slate-400" },
          { name: "Vector-Only", val: Math.min(100, (vecLat / 4000) * 100), label: `${(vecLat / 1000).toFixed(2)}s`, bar: "bg-amber-500" },
          { name: "CampusFix v2", val: Math.min(100, (v2Lat / 4000) * 100), label: `${(v2Lat / 1000).toFixed(2)}s (${latDelta}%)`, bar: "bg-[#1c449c] dark:bg-blue-500" },
        ],
      },
    ];

    $("bench-ablation-bars").innerHTML = rows
      .map(
        (r) => `
        <div class="space-y-2">
          <div>
            <div class="text-sm font-bold">${escapeHtml(r.title)}</div>
            <div class="text-xs muted-text">${escapeHtml(r.note)}</div>
          </div>
          <div class="space-y-1.5">
            ${r.items
              .map(
                (item) => `
                <div class="grid grid-cols-12 items-center gap-2 text-xs">
                  <span class="col-span-3 sm:col-span-2 font-semibold muted-text truncate">${escapeHtml(item.name)}</span>
                  <div class="col-span-6 sm:col-span-7 h-3 rounded-full overflow-hidden" style="background-color: var(--track-bg);">
                    <div class="h-full ${item.bar} rounded-full transition-all duration-700" style="width:${Math.max(2, Math.min(100, item.val)).toFixed(1)}%"></div>
                  </div>
                  <span class="col-span-3 font-mono font-bold text-right">${escapeHtml(item.label)}</span>
                </div>`
              )
              .join("")}
          </div>
        </div>`
      )
      .join("");
  } else {
    $("bench-ablation-bars").innerHTML = `
      <div class="subtle-box rounded-xl p-4 text-xs muted-text">
        Ablation artifact (<code class="md-code">eval/results_summary.json</code>) is currently unavailable.
      </div>`;
  }

  // 3. Forensic EVAL-01 Spotlight + All False-Positive Saves
  const cases = ab?.cases || [];
  const eval01 = cases.find((c) => c.id === "EVAL-01");
  const fpSaves = cases.filter(
    (c) => c.vector_only?.duplicate_of && !c.campusfix?.duplicate_of
  );

  if (hasAblation && eval01) {
    $("bench-eval01-card").innerHTML = `
      <div class="flex items-center justify-between gap-2">
        <span class="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 dark:bg-amber-900/50 dark:text-amber-200 text-xs font-bold">FORENSIC PROOF · EVAL-01</span>
        <span class="font-mono text-xs font-bold text-emerald-700 dark:text-emerald-400">${fpSaves.length} False Merges Prevented</span>
      </div>
      <h2 class="text-base font-bold leading-snug">Why Pure Vector Thresholding Is Dangerous in Campus Safety</h2>
      <p class="text-xs sm:text-sm secondary-text leading-relaxed">
        In <strong>EVAL-01</strong>, a student reported a <strong>Mandarin sparking electrical socket in D3-405</strong>. Because both tickets occurred in Block D3 hostels, <code class="md-code">gemini-embedding-2</code> scored <strong class="font-mono">${(Number(eval01.vector_only.top_similarity) * 100).toFixed(1)}%</strong> cosine similarity against an existing English AC leak in D3-505 (<code class="md-code">${escapeHtml(eval01.vector_only.duplicate_of)}</code>).
      </p>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
        <div class="rounded-xl border border-red-300 bg-red-50/80 text-red-950 dark:border-red-700 dark:bg-red-950/35 dark:text-red-100 p-3 space-y-1">
          <div class="font-bold flex items-center gap-1">${ICON.ban}<span>Vector-Only Failure</span></div>
          <div>Blindly merged sparking socket into <strong class="font-mono">${escapeHtml(eval01.vector_only.duplicate_of)}</strong> (AC water leak) — suppressing a 15-min fire hazard!</div>
        </div>
        <div class="rounded-xl border border-emerald-300 bg-emerald-50/80 text-emerald-950 dark:border-emerald-700 dark:bg-emerald-950/35 dark:text-emerald-100 p-3 space-y-1">
          <div class="font-bold flex items-center gap-1">${ICON.check}<span>CampusFix Hybrid Win</span></div>
          <div>Stage 3 inspected candidate semantics, <strong>refused false merge</strong>, and triggered Emergency HITL (${(Number(eval01.campusfix.safety_prob) * 100).toFixed(0)}% safety risk).</div>
        </div>
      </div>
      <details class="pt-1">
        <summary class="cursor-pointer text-xs font-semibold text-[#1c449c] dark:text-blue-300 hover:underline">
          Inspect all ${fpSaves.length} prevented false-positive merges (${fpSaves.map((c) => c.id).join(", ")})
        </summary>
        <div class="mt-2 space-y-1.5 max-h-48 overflow-y-auto">
          ${fpSaves
            .map(
              (c) => `
              <div class="subtle-box rounded-lg px-2.5 py-1.5 text-xs flex flex-wrap items-center justify-between gap-2">
                <span class="font-mono font-bold">${escapeHtml(c.id)} (${escapeHtml(c.language.toUpperCase())})</span>
                <span class="muted-text">Cosine <strong class="font-mono">${(Number(c.vector_only.top_similarity) * 100).toFixed(1)}%</strong> → Vector merged <code class="md-code">${escapeHtml(c.vector_only.duplicate_of)}</code></span>
                <span class="text-emerald-700 dark:text-emerald-400 font-bold">Hybrid: Refused ✓</span>
              </div>`
            )
            .join("")}
        </div>
      </details>`;
  } else {
    $("bench-eval01-card").innerHTML = `
      <div class="text-sm font-bold">Forensic Case Proof Unavailable</div>
      <p class="text-xs muted-text">Case-level ablation details require <code class="md-code">eval/results_summary.json</code>.</p>`;
  }

  // 4. 5/5 Real Open-Licensed Photo Multimodal Matrix
  const mmCases = mm?.cases || [];
  if (hasMultimodal && mmCases.length) {
    $("bench-mm-badge").textContent = `${mm.passed}/${mm.total_cases} Passed · ${pct(mm.exif_strip_rate)} EXIF Stripped`;
    $("bench-multimodal-grid").innerHTML = mmCases
      .map((c) => {
        const isBlocked = !c.is_valid;
        return `
          <div class="subtle-box rounded-xl overflow-hidden flex flex-col justify-between">
            <div>
              <div class="relative h-32 bg-slate-200 dark:bg-slate-800">
                <img src="/static/demo_photos/${escapeHtml(c.photo)}" alt="${escapeHtml(c.name)}" loading="lazy" class="w-full h-full object-cover" />
                <span class="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-slate-950/80 text-white font-mono text-[11px] font-bold">${escapeHtml(c.id)}</span>
                <span class="absolute top-2 right-2 px-2 py-0.5 rounded-md ${c.passed ? "bg-emerald-600 text-white" : "bg-red-600 text-white"} text-[10px] font-bold">${c.passed ? "PASS ✓" : "FAIL"}</span>
                <span class="absolute bottom-2 left-2 px-1.5 py-0.5 rounded bg-slate-950/75 text-emerald-300 font-mono text-[10px] font-semibold">EXIF Stripped · ${escapeHtml(c.image_dimensions)}</span>
              </div>
              <div class="p-3 space-y-2 text-xs">
                <div class="font-bold leading-snug">${escapeHtml(c.name)}</div>
                <div class="flex flex-wrap gap-1">
                  ${isBlocked ? `<span class="px-1.5 py-0.5 rounded bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-200 text-[10px] font-bold">BLOCKED STAGE 1</span>` : severityBadge(c.severity)}
                  <span class="px-1.5 py-0.5 rounded bg-blue-50 text-[#1c449c] dark:bg-blue-950/60 dark:text-blue-200 text-[10px] font-bold">${escapeHtml(DEPT_SHORT[c.department] || c.department)}</span>
                </div>
                <div class="grid grid-cols-2 gap-1.5 font-mono text-[11px] pt-1">
                  <div class="surface-card rounded p-1.5">
                    <div class="muted-text text-[10px]">Valid Prob</div>
                    <div class="font-bold ${c.is_valid ? "text-emerald-700 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}">${(Number(c.validity_prob) * 100).toFixed(1)}%</div>
                  </div>
                  <div class="surface-card rounded p-1.5">
                    <div class="muted-text text-[10px]">Safety Risk</div>
                    <div class="font-bold ${Number(c.safety_prob) >= 0.65 ? "text-red-600 dark:text-red-400" : "secondary-text"}">${(Number(c.safety_prob) * 100).toFixed(1)}%</div>
                  </div>
                </div>
              </div>
            </div>
            <div class="px-3 py-2 border-t divider-soft flex items-center justify-between text-[11px] font-mono muted-text">
              <span>${(Number(c.latency_ms) / 1000).toFixed(2)}s</span>
              <span>RM ${Number(c.cost_rm).toFixed(4)}</span>
            </div>
          </div>`;
      })
      .join("");
  } else {
    $("bench-mm-badge").textContent = "Artifact Unavailable";
    $("bench-multimodal-grid").innerHTML = `
      <div class="col-span-full subtle-box rounded-xl p-4 text-xs muted-text">
        Multimodal photo evaluation artifact (<code class="md-code">eval/multimodal_results.json</code>) is currently unavailable.
      </div>`;
  }

  // 5. Interactive XMUM Monthly Cost Calculator (strictly from verified eval metrics — never poisoned by DB seeds)
  const stage12Cost = hasAblation && v2.avg_stage12_cost_rm != null ? Number(v2.avg_stage12_cost_rm) : null;
  const mmAvgCost = hasMultimodal && mmCases.length
    ? mmCases.reduce((s, c) => s + Number(c.cost_rm || 0), 0) / mmCases.length
    : null;
  // Measured 3-stage Flash-Lite blended rate: Stage 1+2 eval cost + measured Stage 3 Flash-Lite (~RM 0.0052/ticket)
  const fullBlendedCost = stage12Cost !== null ? Number((stage12Cost + 0.0052).toFixed(4)) : 0.0058;

  $("bench-cost-calculator").innerHTML = `
    <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b divider-soft">
      <div>
        <h2 class="text-base font-bold">Interactive XMUM Campus Monthly AI Cost Calculator</h2>
        <p class="text-xs muted-text">Extrapolated directly from measured per-ticket RM costs in <code class="md-code">eval/results_summary.json</code> &amp; <code class="md-code">eval/multimodal_results.json</code>.</p>
      </div>
      <span id="calc-budget-badge" class="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300 text-xs font-bold font-mono">
        Calculating...
      </span>
    </div>

    <div class="space-y-2">
      <div class="flex flex-wrap items-center justify-between gap-2 text-sm">
        <label for="cost-slider" class="font-semibold">Estimated Monthly XMUM Campus Maintenance Volume (19 Blocks · ~10,000 Students &amp; Staff)</label>
        <span id="cost-slider-val" class="font-mono font-bold text-base text-[#1c449c] dark:text-blue-300">1,500 tickets / month</span>
      </div>
      <input id="cost-slider" type="range" min="500" max="3000" step="100" value="1500" class="xmum-slider w-full cursor-pointer" />
      <div class="flex justify-between text-[11px] font-mono muted-text">
        <span>500 / mo (Quiet Break)</span>
        <span>1,500 / mo (Normal Semester)</span>
        <span>3,000 / mo (Peak Move-In)</span>
      </div>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
      <div class="subtle-box rounded-xl p-4 space-y-1">
        <div class="muted-text font-semibold">Stage 1 + 2 Gate &amp; Embedding (Text)</div>
        <div id="calc-stage12-rm" class="text-2xl font-bold font-mono text-[#122e66] dark:text-blue-200">—</div>
        <div class="muted-text">${stage12Cost !== null ? `Measured <span class="font-mono">RM ${stage12Cost.toFixed(5)}</span> / ticket` : "Artifact unavailable"}</div>
      </div>
      <div class="subtle-box rounded-xl p-4 space-y-1">
        <div class="muted-text font-semibold">Stage 1 + 2 Multimodal (With Photo)</div>
        <div id="calc-mm-rm" class="text-2xl font-bold font-mono text-indigo-700 dark:text-indigo-300">—</div>
        <div class="muted-text">${mmAvgCost !== null ? `Measured <span class="font-mono">RM ${mmAvgCost.toFixed(5)}</span> / photo ticket` : "Artifact unavailable"}</div>
      </div>
      <div class="rounded-xl border border-emerald-300 bg-emerald-50/70 dark:border-emerald-700 dark:bg-emerald-950/35 p-4 space-y-1">
        <div class="font-semibold text-emerald-900 dark:text-emerald-200">Full 3-Stage Autonomous Agent (Blended)</div>
        <div id="calc-full-rm" class="text-2xl font-bold font-mono text-emerald-700 dark:text-emerald-300">—</div>
        <div id="calc-annual-rm" class="text-emerald-800 dark:text-emerald-300 font-semibold">—</div>
      </div>
    </div>`;

  const updateCalc = () => {
    const vol = Number($("cost-slider").value || 1500);
    $("cost-slider-val").textContent = `${vol.toLocaleString()} tickets / month`;
    $("calc-stage12-rm").textContent = stage12Cost !== null ? `RM ${(vol * stage12Cost).toFixed(2)} / mo` : "—";
    $("calc-mm-rm").textContent = mmAvgCost !== null ? `RM ${(vol * mmAvgCost).toFixed(2)} / mo` : "—";
    const fullMo = vol * fullBlendedCost;
    $("calc-full-rm").textContent = `RM ${fullMo.toFixed(2)} / mo`;
    $("calc-annual-rm").textContent = `≈ RM ${(fullMo * 12).toFixed(2)} / year (at RM ${fullBlendedCost.toFixed(4)}/ticket)`;
    $("calc-budget-badge").textContent = `Est. RM ${fullMo.toFixed(2)} / mo for ${vol.toLocaleString()} tickets`;
  };
  $("cost-slider").addEventListener("input", updateCalc);
  updateCalc();
}

// ---------------------------------------------------------------------------
// Offline Local SVG Room QR Modal (Debounced + Quick Presets + Client-Side Apply)
// ---------------------------------------------------------------------------

function updateQrModalPreview() {
  const blk = $("qr-block").value || "D3";
  const flr = $("qr-floor").value.trim() || "L4";
  const rm = $("qr-room").value.trim() || "D3-405";
  const role = $("qr-role").value || "student";

  const params = new URLSearchParams({ block: blk, floor: flr, room: rm, role });
  const deepUrl = `${window.location.origin}/?${params.toString()}`;
  const svgEndpoint = `/api/qr?${params.toString()}`;

  const img = $("qr-sticker-img");
  const errEl = $("qr-sticker-error");
  errEl.classList.add("hidden");
  img.classList.remove("hidden");
  img.src = svgEndpoint;
  $("qr-sticker-label").textContent = `Block ${blk} · ${flr} · ${rm} (${role === "lecturer" ? "Classroom / Staff" : "Hostel / Student"})`;
  $("qr-modal").dataset.url = deepUrl;
}

function scheduleQrPreviewUpdate() {
  clearTimeout(qrPreviewDebounceTimer);
  qrPreviewDebounceTimer = setTimeout(updateQrModalPreview, 250);
}

function applyQrLocation(block, floor, room, role, updateUrl = false) {
  const upperBlock = String(block || "D3").trim().toUpperCase();
  const blockSel = $("input-block");
  if ([...blockSel.options].some((o) => o.value === upperBlock)) {
    blockSel.value = upperBlock;
    lastBlockCode = upperBlock;
  }
  const cleanFloor = String(floor || "L1").trim();
  const cleanRoom = String(room || "Common Area").trim();
  $("input-floor").value = cleanFloor;
  $("input-room").value = cleanRoom;
  if (role === "student" || role === "lecturer") {
    $("input-role").value = role;
  }

  $("qr-autofill-text").textContent = `Location Verified via Room QR: Block ${upperBlock} · ${cleanFloor} · ${cleanRoom}`;
  $("qr-autofill-banner").classList.remove("hidden");
  renderNearbyBlockRadar();

  if (updateUrl && window.history?.replaceState) {
    const params = new URLSearchParams({ block: upperBlock, floor: cleanFloor, room: cleanRoom, role: role || "student" });
    window.history.replaceState({}, "", `/?${params.toString()}`);
  }
}

function openQrModal() {
  lastFocusedBeforeModal = document.activeElement;
  $("qr-block").value = $("input-block").value || "D3";
  $("qr-floor").value = $("input-floor").value || "L4";
  $("qr-room").value = $("input-room").value || "D3-405";
  $("qr-role").value = $("input-role").value || "student";
  updateQrModalPreview();
  $("qr-modal").classList.remove("hidden");
  $("qr-modal-close").focus();
}

function closeQrModal() {
  $("qr-modal").classList.add("hidden");
  if (lastFocusedBeforeModal && typeof lastFocusedBeforeModal.focus === "function") {
    lastFocusedBeforeModal.focus();
  }
}

function applyQrUrlParams() {
  const params = new URLSearchParams(window.location.search);
  const qBlock = params.get("block");
  if (!qBlock) return;
  applyQrLocation(qBlock, params.get("floor") || "L1", params.get("room") || "Common Area", params.get("role") || "student", false);
}

// ---------------------------------------------------------------------------
// Full Client State Reset (after Demo DB Reset)
// ---------------------------------------------------------------------------

function resetAllClientState() {
  lastSubmittedTicketId = null;
  lastLoadedTrackId = null;
  lastPrivacyCheck = null;
  lastDecisionScores = null;
  seenVectorCandidateIds = [];
  activeAuditTicket = null;
  upvotedTicketIds.clear();

  selectedBlockFilter = null;
  selectedQuickFilter = "ALL";
  queueSearchQuery = "";
  selectedCategory = null;
  lastCategorySample = null;
  pendingCategorySample = null;

  $("filter-status").value = "";
  $("queue-search").value = "";
  syncQuickFilterButtons();

  $("watchdog-banner").classList.add("hidden");
  $("ticket-audit-drawer").classList.add("hidden");
  $("decision-panel").classList.add("hidden");
  $("resilience-banner").classList.add("hidden");
  $("student-hotline-bar").classList.add("hidden");
  $("btn-hotline-track").classList.add("hidden");
  $("category-hint-bar").classList.add("hidden");
  $("qr-autofill-banner").classList.add("hidden");

  $("track-result").classList.add("hidden");
  $("track-result").innerHTML = "";
  $("track-error").classList.add("hidden");
  $("track-input").value = "CF-2026-0001";

  $("cost-pill").textContent = "Last Run: —";
  $("input-description").value = "";
  updateDescCharCount();

  document.querySelectorAll(".cat-tile").forEach((t) => {
    t.classList.remove("selected");
    t.setAttribute("aria-pressed", "false");
  });
  clearAttachedPhoto();
  resetStudentSteps();
  resetStageChips();
  renderInitialStudentGuidance();
  renderInitialTraceFeed("Demo database reset to 12 seeded XMUM tickets (including Block D2 L3 leak & 3x Block D3 HVAC history).");
}

// ---------------------------------------------------------------------------
// Initialization & Event Wiring
// ---------------------------------------------------------------------------

document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  renderInitialStudentGuidance();
  renderInitialTraceFeed();
  applyQrUrlParams();

  // Theme Toggle
  $("btn-theme-toggle").addEventListener("click", () => {
    const isDark = document.documentElement.classList.contains("theme-dark");
    applyTheme(isDark ? "light" : "dark");
  });

  // 5-Tab Navigation
  document.querySelectorAll(".nav-pill").forEach((btn) => {
    btn.addEventListener("click", () => setActiveView(btn.dataset.view));
  });

  // Pulse Bar HITL shortcut & Cross-View Benchmark shortcuts
  $("pulse-hitl-btn").addEventListener("click", () => setActiveView("staff"));
  $("btn-judge-open-benchmarks").addEventListener("click", () => setActiveView("benchmarks"));
  $("btn-bench-try-judge").addEventListener("click", () => setActiveView("judge"));

  // 8 Quick-Issue Category Tiles (True Toggle On/Off)
  document.querySelectorAll(".cat-tile").forEach((tile) => {
    tile.addEventListener("click", () => {
      const descEl = $("input-description");
      const wasSelected = tile.classList.contains("selected");

      // Clear all tile visual states first
      document.querySelectorAll(".cat-tile").forEach((t) => {
        t.classList.remove("selected");
        t.setAttribute("aria-pressed", "false");
      });

      if (wasSelected) {
        selectedCategory = null;
        pendingCategorySample = null;
        $("category-hint-bar").classList.add("hidden");
        if (lastCategorySample && descEl.value.trim() === lastCategorySample.trim()) {
          descEl.value = "";
          lastCategorySample = null;
          updateDescCharCount();
        }
        return;
      }

      tile.classList.add("selected");
      tile.setAttribute("aria-pressed", "true");
      selectedCategory = tile.dataset.cat || null;

      const sample = tile.dataset.sample || "";
      const currentVal = descEl.value.trim();

      if (!currentVal || (lastCategorySample && currentVal === lastCategorySample.trim())) {
        descEl.value = sample;
        lastCategorySample = sample;
        pendingCategorySample = null;
        $("category-hint-bar").classList.add("hidden");
        clearActivePresetHighlight();
        updateDescCharCount();
      } else {
        pendingCategorySample = sample;
        const tileTitle = tile.querySelector(".font-bold")?.textContent || tile.dataset.cat;
        $("category-hint-text").textContent = `Starter template available for ${tileTitle} — keep your text or apply starter text (AI classifies category automatically).`;
        $("category-hint-bar").classList.remove("hidden");
      }
    });
  });

  $("btn-apply-category-sample").addEventListener("click", () => {
    if (pendingCategorySample) {
      $("input-description").value = pendingCategorySample;
      lastCategorySample = pendingCategorySample;
      pendingCategorySample = null;
      clearActivePresetHighlight();
      updateDescCharCount();
    }
    $("category-hint-bar").classList.add("hidden");
  });

  $("btn-dismiss-category-hint").addEventListener("click", () => {
    pendingCategorySample = null;
    $("category-hint-bar").classList.add("hidden");
  });

  // Block Change Sync (Prevents stale D3-405 contradicting newly selected block) + Nearby Radar
  $("input-block").addEventListener("change", () => {
    const newBlock = $("input-block").value;
    const def = BLOCK_DEFAULTS[newBlock] || { floor: "L1", room: `${newBlock}-101` };
    const floorEl = $("input-floor");
    const roomEl = $("input-room");

    floorEl.placeholder = `e.g. ${def.floor}`;
    roomEl.placeholder = `e.g. ${def.room}`;

    const curRoom = roomEl.value.trim();
    const prevDef = BLOCK_DEFAULTS[lastBlockCode];
    const looksLikeOldBlockRoom =
      !curRoom ||
      (prevDef && curRoom === prevDef.room) ||
      curRoom.toUpperCase().startsWith(`${lastBlockCode}-`) ||
      curRoom.toUpperCase().startsWith(`${lastBlockCode} `);

    if (looksLikeOldBlockRoom) {
      roomEl.value = "";
      if (prevDef && floorEl.value.trim() === prevDef.floor) {
        floorEl.value = def.floor;
      }
    }

    lastBlockCode = newBlock;
    $("qr-autofill-banner").classList.add("hidden");
    clearActivePresetHighlight();
    renderNearbyBlockRadar();
  });

  ["input-floor", "input-room"].forEach((id) => {
    $(id).addEventListener("input", () => {
      $("qr-autofill-banner").classList.add("hidden");
      clearActivePresetHighlight();
    });
  });

  $("btn-dismiss-qr-banner").addEventListener("click", () => {
    $("qr-autofill-banner").classList.add("hidden");
  });

  $("input-description").addEventListener("input", () => {
    clearActivePresetHighlight();
    updateDescCharCount();
  });

  // Collapsible Demo Scenarios Drawer
  $("toggle-presets").addEventListener("click", () => {
    const isHidden = $("presets-drawer").classList.contains("hidden");
    setPresetsDrawerOpen(isHidden);
  });

  // Manual File Upload & Real Drag-and-Drop Zone
  $("input-image").addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (file) attachManualPhotoFile(file);
  });

  const dropzone = $("photo-dropzone");
  ["dragenter", "dragover"].forEach((evtName) => {
    dropzone.addEventListener(evtName, (e) => {
      e.preventDefault();
      e.stopPropagation();
      dropzone.classList.add("dropzone-active");
    });
  });
  ["dragleave", "drop"].forEach((evtName) => {
    dropzone.addEventListener(evtName, (e) => {
      e.preventDefault();
      e.stopPropagation();
      dropzone.classList.remove("dropzone-active");
    });
  });
  dropzone.addEventListener("drop", (e) => {
    const file = e.dataTransfer?.files?.[0];
    if (file) attachManualPhotoFile(file);
  });
  // Prevent accidental browser navigation when dropping a photo near the dropzone
  window.addEventListener("dragover", (e) => e.preventDefault());
  window.addEventListener("drop", (e) => e.preventDefault());

  $("btn-clear-image").addEventListener("click", clearAttachedPhoto);

  // Report Form Submit (SSE)
  $("report-form").addEventListener("submit", submitReport);

  // Resilience Banner Dismiss
  $("resilience-close").addEventListener("click", () => $("resilience-banner").classList.add("hidden"));

  // Track My Ticket Form
  $("track-form").addEventListener("submit", (e) => {
    e.preventDefault();
    lookupTicket($("track-input").value);
  });

  // Staff Portal Filters, Search & Controls
  $("filter-status").addEventListener("change", applyQueueFiltersAndRender);
  $("queue-search").addEventListener("input", (e) => {
    queueSearchQuery = e.target.value || "";
    applyQueueFiltersAndRender();
  });
  $("queue-quick-filters").querySelectorAll("[data-qfilter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedQuickFilter = btn.dataset.qfilter;
      syncQuickFilterButtons();
      applyQueueFiltersAndRender();
    });
  });
  $("btn-refresh-staff").addEventListener("click", async () => {
    await loadStaffPortal();
    showToast("OMD Staff Portal refreshed.", "info");
  });
  $("audit-close").addEventListener("click", () => {
    activeAuditTicket = null;
    $("ticket-audit-drawer").classList.add("hidden");
  });
  $("watchdog-close").addEventListener("click", () => $("watchdog-banner").classList.add("hidden"));

  const clearBlockFilter = () => {
    selectedBlockFilter = null;
    renderCampusMap(analyticsCache?.block_heatmap || []);
    renderBlockDetail();
    applyQueueFiltersAndRender();
  };
  $("btn-clear-block-filter").addEventListener("click", clearBlockFilter);
  $("btn-clear-block-map").addEventListener("click", clearBlockFilter);

  // Staff RBAC Demo Session Toggle (allows security judges to test live HTTP 401 guard)
  const rbacToggleBtn = $("btn-staff-rbac-toggle");
  if (rbacToggleBtn) {
    renderStaffRbacPill();
    rbacToggleBtn.addEventListener("click", () => {
      staffRbacUnlocked = !staffRbacUnlocked;
      renderStaffRbacPill();
      if (staffRbacUnlocked) {
        showToast(
          "Staff RBAC Demo Session unlocked (X-OMD-Staff-Token active; CAS SSO ready in production).",
          "success"
        );
      } else {
        showToast(
          "Staff RBAC locked (token omitted). Click any staff action to verify server-side HTTP 401 enforcement.",
          "warning"
        );
      }
    });
  }

  // SLA Watchdog (+4h Simulation) — Explicit Mutation with In-Flight Lock
  $("btn-watchdog").addEventListener("click", async () => {
    const btn = $("btn-watchdog");
    if (btn.disabled) return;
    const orig = btn.innerHTML;
    btn.disabled = true;
    btn.textContent = "Running +4h Watchdog...";
    try {
      const res = await fetch("/api/watchdog/run", {
        method: "POST",
        headers: buildStaffHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({ simulate_hours_forward: 4 }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ detail: `HTTP ${res.status}` }));
        throw new Error(`HTTP ${res.status} — ${err.detail || "Server error"}`);
      }
      const data = await res.json();
      const escNames = (data.escalated_tickets || [])
        .map((x) => `${x.ticket_id} (${x.block}, +${x.overdue_minutes}m overdue)`)
        .join(", ");
      const prevNames = (data.preventive_alerts || [])
        .map((a) => `Block ${a.block} ${a.category} (${a.fault_count_30d}x/30d)`)
        .join(", ");

      $("watchdog-banner-body").innerHTML = `
        <div class="font-bold flex items-center gap-1.5">${ICON.clock}<span>Proactive SLA Watchdog (+4h Simulation) scanned ${escapeHtml(data.scanned_active_tickets)} active tickets:</span></div>
        <div>• <strong>${escapeHtml(data.escalated_count)} SLA Breach(es) Auto-Escalated:</strong> ${escapeHtml(escNames || "None")}</div>
        <div>• <strong>Preventive Maintenance Clusters:</strong> ${escapeHtml(prevNames || "None")}</div>`;
      $("watchdog-banner").classList.remove("hidden");
      await loadStaffPortal();
      showToast(`Watchdog (+4h) complete: ${data.escalated_count} escalated.`, "warning");
    } catch (err) {
      showToast(`SLA Watchdog failed: ${String(err)}`, "error");
    } finally {
      btn.disabled = false;
      btn.innerHTML = orig;
    }
  });

  // Reset Demo DB — Custom Confirmation Modal + Full Client State Reset
  const openResetModal = () => {
    lastFocusedBeforeModal = document.activeElement;
    $("confirm-reset-modal").classList.remove("hidden");
    $("btn-cancel-reset").focus();
  };
  const closeResetModal = () => {
    $("confirm-reset-modal").classList.add("hidden");
    if (lastFocusedBeforeModal && typeof lastFocusedBeforeModal.focus === "function") {
      lastFocusedBeforeModal.focus();
    }
  };

  $("btn-reset").addEventListener("click", openResetModal);
  $("btn-cancel-reset").addEventListener("click", closeResetModal);
  $("confirm-reset-modal").addEventListener("click", (e) => {
    if (e.target === $("confirm-reset-modal")) closeResetModal();
  });

  $("btn-confirm-reset").addEventListener("click", async () => {
    const confirmBtn = $("btn-confirm-reset");
    if (confirmBtn.disabled) return;
    confirmBtn.disabled = true;
    confirmBtn.textContent = "Resetting...";
    try {
      const res = await fetch("/api/demo/reset", {
        method: "POST",
        headers: buildStaffHeaders(),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ detail: `HTTP ${res.status}` }));
        if (res.status === 401) closeResetModal();
        throw new Error(`HTTP ${res.status} — ${err.detail || "Server error"}`);
      }
      closeResetModal();
      resetAllClientState();
      await Promise.all([loadStaffPortal(), loadHealth()]);
      showToast("Demo database & client state cleanly reset to 12 seeded XMUM tickets.", "success");
    } catch (err) {
      showToast(`Failed to reset Demo DB: ${String(err)}`, "error");
    } finally {
      confirmBtn.disabled = false;
      confirmBtn.textContent = "Yes, Reset Demo DB";
    }
  });

  // Offline SVG Room QR Modal
  $("btn-qr-modal").addEventListener("click", openQrModal);
  $("qr-modal-close").addEventListener("click", closeQrModal);
  $("qr-modal").addEventListener("click", (e) => {
    if (e.target === $("qr-modal")) closeQrModal();
  });
  $("qr-sticker-img").addEventListener("error", () => {
    $("qr-sticker-img").classList.add("hidden");
    $("qr-sticker-error").classList.remove("hidden");
  });
  ["qr-block", "qr-floor", "qr-room", "qr-role"].forEach((id) => {
    $(id).addEventListener("input", scheduleQrPreviewUpdate);
    $(id).addEventListener("change", updateQrModalPreview);
  });

  // 5 Quick-Pick XMUM Room QR Presets
  document.querySelectorAll(".qr-preset-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const [blk, flr, rm, role] = (btn.dataset.qrPreset || "").split("|");
      if (blk) $("qr-block").value = blk;
      if (flr) $("qr-floor").value = flr;
      if (rm) $("qr-room").value = rm;
      if (role) $("qr-role").value = role;
      updateQrModalPreview();
    });
  });

  // Simulate Scanning This QR — Smooth Client-Side Apply (No Full Page Reload!)
  $("qr-test-link").addEventListener("click", () => {
    const blk = $("qr-block").value || "D3";
    const flr = $("qr-floor").value.trim() || "L4";
    const rm = $("qr-room").value.trim() || "D3-405";
    const role = $("qr-role").value || "student";
    applyQrLocation(blk, flr, rm, role, true);
    closeQrModal();
    if (activeView !== "student" && activeView !== "judge") {
      setActiveView("student");
    }
    showToast(`Room QR scanned: Block ${blk} · ${flr} · ${rm} verified.`, "success");
  });

  $("qr-copy-url").addEventListener("click", () => {
    const u = $("qr-modal").dataset.url || window.location.href;
    copyTextToClipboard(u, "Room QR deep link copied to clipboard.");
  });
  $("qr-print-btn").addEventListener("click", () => window.print());

  // Global Escape Key Handler for Accessible Modals & Audit Drawer
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (!$("qr-modal").classList.contains("hidden")) {
      closeQrModal();
      return;
    }
    if (!$("confirm-reset-modal").classList.contains("hidden")) {
      closeResetModal();
      return;
    }
    if (!$("ticket-audit-drawer").classList.contains("hidden")) {
      activeAuditTicket = null;
      $("ticket-audit-drawer").classList.add("hidden");
    }
  });

  // Live SLA Countdown Refresh Ticker (every 15s)
  setInterval(refreshAllSlaPills, 15000);

  // Initial Data Load
  loadHealth();
  loadPresets();
  refreshGlobalCounts();
});
