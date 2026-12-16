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
let nearbyRadarExpanded = false;
let hasActiveStudentReceipt = false;
let activeStaffSideTab = "units";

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
      "px-3.5 py-1.5 rounded-full bento-sage text-s font-bold transition-[background-color,border-color] inline-flex items-center gap-1.5";
    dot.className = "w-2 h-2 rounded-full bg-emerald-600 shrink-0";
    label.textContent = "RBAC On";
  } else {
    btn.className =
      "px-3.5 py-1.5 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-900 border border-rose-300 dark:bg-rose-950/50 dark:hover:bg-rose-900/60 dark:text-rose-200 dark:border-rose-700 text-s font-bold transition-[background-color,border-color] inline-flex items-center gap-1.5";
    dot.className = "w-2 h-2 rounded-full bg-rose-500 shrink-0";
    label.textContent = "RBAC Off";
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
    success: "border-l-4 border-l-emerald-600 surface-card",
    info: "border-l-4 border-l-[#f96316] surface-card",
    warning: "border-l-4 border-l-amber-500 surface-card",
    error: "border-l-4 border-l-red-600 bg-white dark:bg-[#18181b] border border-red-200 dark:border-red-800 text-red-900 dark:text-red-100",
  };
  const iconColors = {
    success: "text-emerald-600 dark:text-emerald-400",
    info: "text-[#f96316]",
    warning: "text-amber-600 dark:text-amber-400",
    error: "text-red-600 dark:text-red-400",
  };
  const iconSvg = variant === "success" ? ICON.check : variant === "error" || variant === "warning" ? ICON.alert : ICON.shield;

  const toast = document.createElement("div");
  toast.className = `toast-item pointer-events-auto rounded-2xl px-4 py-3 text-xs flex items-start gap-2.5 ${styles[variant] || styles.info}`;
  toast.innerHTML = `
    <span class="${iconColors[variant] || iconColors.info} mt-0.5">${iconSvg}</span>
    <span class="flex-1 font-medium leading-snug">${escapeHtml(message)}</span>
    <button type="button" aria-label="Dismiss notification" class="muted-text hover:text-[#f96316] font-bold px-1">✕</button>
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
    showToast("Clipboard unavailable. Copy manually.", "warning");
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
    MEDIUM: "bento-apricot",
    LOW: "subtle-box secondary-text",
  };
  return `<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${map[key] || map.LOW}">${escapeHtml(key)}</span>`;
}

function statusBadge(st) {
  const key = String(st || "OPEN").toUpperCase();
  const map = {
    PENDING_SUPERVISOR_APPROVAL: "bg-red-100 text-red-800 border-red-400 dark:bg-red-900/55 dark:text-red-200 dark:border-red-600",
    ESCALATED: "bg-orange-100 text-orange-900 border-orange-400 dark:bg-orange-900/50 dark:text-orange-200 dark:border-orange-600",
    DISPATCHED: "status-badge-dispatched bg-[#18181b] text-white border-[#18181b] dark:bg-[#f96316] dark:text-white dark:border-[#f96316]",
    OPEN: "bento-apricot",
    RESOLVED: "bento-sage text-emerald-900 dark:text-emerald-200",
    REJECTED: "subtle-box muted-text",
    MERGED: "bg-indigo-100 text-indigo-800 border-indigo-300 dark:bg-indigo-900/45 dark:text-indigo-200 dark:border-indigo-700",
  };
  const label = key === "PENDING_SUPERVISOR_APPROVAL" ? "Pending HITL" : key.replaceAll("_", " ");
  return `<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${map[key] || map.OPEN}">${escapeHtml(label)}</span>`;
}

function computeSlaDisplay(slaDueIso, status) {
  const st = String(status || "").toUpperCase();
  if (st === "RESOLVED") {
    return { text: "SLA Closed", cls: "bento-sage text-emerald-800 dark:text-emerald-300" };
  }
  if (st === "REJECTED" || st === "MERGED") {
    return { text: st === "REJECTED" ? "Closed / Rejected" : "Merged", cls: "subtle-box muted-text" };
  }
  if (!slaDueIso) {
    return { text: "SLA Standard", cls: "subtle-box secondary-text" };
  }

  const dueMs = Date.parse(slaDueIso);
  if (Number.isNaN(dueMs)) {
    return { text: "SLA Scheduled", cls: "subtle-box secondary-text" };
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
  return { text, cls: "surface-card secondary-text" };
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

function setStudentReceiptVisible(visible) {
  hasActiveStudentReceipt = Boolean(visible);
  const isJudge = activeView === "judge";
  $("student-idle-stage")?.classList.toggle("hidden", isJudge || hasActiveStudentReceipt);
  $("student-guidance-card")?.classList.toggle("hidden", !hasActiveStudentReceipt);
}

function syncLocationVisuals() {
  const block = $("input-block")?.value || "D3";
  const monumentPri = $("monument-primary");
  const monumentSec = $("monument-secondary");
  if (monumentPri) monumentPri.textContent = `Block ${block}`;
  if (monumentSec) {
    const zoneLabel = block === "A3"
      ? "Library"
      : block === "A4"
      ? "Labs"
      : block.startsWith("A")
      ? "Academic"
      : block === "B1"
      ? "Gym & OMD"
      : block === "D6"
      ? "Dining"
      : "Hostel";
    monumentSec.textContent = zoneLabel;
  }
}

function renderInitialStudentGuidance() {
  const pill = $("student-stage-pill");
  if (pill) pill.textContent = "Ready";
  const body = $("student-output-body");
  if (body) body.innerHTML = "";
  setStudentReceiptVisible(false);
}

function renderInitialTraceFeed(customMessage = null) {
  const feed = $("trace-feed");
  if (!feed) return;
  if (customMessage) {
    feed.innerHTML = `
      <div class="bento-sage rounded-2xl p-3.5 text-center text-s text-emerald-800 dark:text-emerald-300 font-semibold flex items-center justify-center gap-2">
        ${ICON.check}<span>${escapeHtml(customMessage)}</span>
      </div>`;
    return;
  }
  feed.innerHTML = `
    <div class="subtle-box rounded-2xl p-5 text-center text-s muted-text">
      Submit a report or pick a demo to stream the 3-stage pipeline live.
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

  $("app-header")?.classList.toggle("is-solid", viewName === "staff" || viewName === "benchmarks");

  const isIntake = viewName === "student" || viewName === "judge";
  $("view-intake-workspace").classList.toggle("hidden", !isIntake);
  $("view-track").classList.toggle("hidden", viewName !== "track");
  $("view-staff").classList.toggle("hidden", viewName !== "staff");
  $("view-benchmarks").classList.toggle("hidden", viewName !== "benchmarks");

  if (isIntake) {
    const isJudge = viewName === "judge";
    $("view-intake-workspace").setAttribute("data-intake-mode", isJudge ? "judge" : "student");
    $("student-idle-stage")?.classList.toggle("hidden", isJudge || hasActiveStudentReceipt);
    $("student-guidance-card")?.classList.toggle("hidden", !hasActiveStudentReceipt);
    $("judge-inspector-column")?.classList.toggle("hidden", !isJudge);

    const presetGrid = $("preset-grid");
    if (presetGrid) presetGrid.className = "grid grid-cols-1 gap-1.5";
    if (isJudge && !judgeAutoOpenedPresets) {
      judgeAutoOpenedPresets = true;
      setPresetsDrawerOpen(true);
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
// Live Campus Operations Health & Global Counts
// ---------------------------------------------------------------------------

function updatePulseBar() {
  // Compact intake view omits telemetry strip to keep student focus clear.
}

function applyHealthIndicator(data) {
  const pill = $("health-pill");
  const dot = $("health-dot");
  const txt = $("health-text");
  if (!dot || !txt) return;
  if (data.mode === "live") {
    const label = `Live · RM ${Number(data.today_spend_rm || 0).toFixed(3)} today`;
    dot.className = "w-2.5 h-2.5 rounded-full bg-emerald-500";
    txt.textContent = label;
    if (pill) pill.title = label;
  } else {
    dot.className = "w-2.5 h-2.5 rounded-full bg-amber-500";
    txt.textContent = "API Key Needed";
    if (pill) pill.title = "API Key Needed";
  }
}

async function loadHealth() {
  try {
    const res = await fetch("/health");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    healthCache = data;
    applyHealthIndicator(data);
  } catch {
    const dot = $("health-dot");
    const txt = $("health-text");
    const pill = $("health-pill");
    if (dot) dot.className = "w-2.5 h-2.5 rounded-full bg-red-500";
    if (txt) txt.textContent = "Offline";
    if (pill) pill.title = "Offline";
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
      applyHealthIndicator(h);
    }
  } catch {
    // non-fatal background refresh
  }
}

// ---------------------------------------------------------------------------
// Live "Already Reported in Block X — Me Too (+1)" Pre-Submit Radar (Collapsed)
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
    <div class="bento-obsidian rounded-2xl px-4 py-2.5 space-y-2.5">
      <button type="button" id="btn-toggle-radar" aria-expanded="${nearbyRadarExpanded ? "true" : "false"}"
        class="w-full flex items-center justify-between gap-2 text-s text-[#f4efea] font-semibold">
        <span class="num">${nearby.length} open in Block ${escapeHtml(block)}</span>
        <span class="text-[#fdba74] inline-flex items-center gap-1">
          <span>Me too (+1)</span>
          <svg class="w-3.5 h-3.5 transition-transform ${nearbyRadarExpanded ? "rotate-180" : ""}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="m6 9 6 6 6-6"/></svg>
        </span>
      </button>
      ${
        nearbyRadarExpanded
          ? `<div class="space-y-1.5 pt-2 border-t border-white/10">
              ${nearby
                .map((t) => {
                  const alreadyUpvoted = upvotedTicketIds.has(t.id);
                  return `
                    <div class="flex items-center justify-between gap-2 text-s py-1">
                      <div class="min-w-0 flex-1 truncate text-[#f4efea]">
                        <span class="num font-bold text-[#fdba74]">${escapeHtml(t.room)}</span>
                        <span class="text-[#a19b93] mx-1">·</span>
                        <span>${escapeHtml(t.title)}</span>
                      </div>
                      <div class="flex items-center gap-1.5 shrink-0">
                        <button type="button" data-upvote-id="${escapeHtml(t.id)}" ${alreadyUpvoted ? "disabled" : ""}
                          class="btn-radar-upvote px-2.5 py-1 rounded-full text-s font-bold transition-[background-color] ${
                            alreadyUpvoted
                              ? "bg-emerald-500/20 text-emerald-300 cursor-default"
                              : "bg-[#f96316] hover:bg-[#d84e08] text-white"
                          }">
                          ${alreadyUpvoted ? `✓ ${escapeHtml(t.reporter_count)}` : `+1 (${escapeHtml(t.reporter_count)})`}
                        </button>
                        <button type="button" data-radar-track="${escapeHtml(t.id)}"
                          class="px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-white text-s font-semibold transition-[background-color]">
                          Track
                        </button>
                      </div>
                    </div>`;
                })
                .join("")}
            </div>`
          : ""
      }
    </div>`;

  $("btn-toggle-radar")?.addEventListener("click", () => {
    nearbyRadarExpanded = !nearbyRadarExpanded;
    renderNearbyBlockRadar();
  });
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
    $("submit-label").textContent = "Send report";
  }

  selectedPresetPhotoBlob = null;
  selectedPresetPhotoName = null;
  selectedManualFile = null;
  if (previewObjectUrl) {
    URL.revokeObjectURL(previewObjectUrl);
    previewObjectUrl = null;
  }
  $("input-image").value = "";
  $("image-label").textContent = "Add photo";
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
    showToast("Photo exceeds the 10 MB limit.", "error");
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
  $("image-label").textContent = "Change photo";
  showPhotoPreview(objUrl, "Ready", `${file.name} (${kb} KB)`);
}

function updateDescCharCount() {
  const val = $("input-description").value;
  const trimmedLen = val.trim().length;
  const el = $("desc-char-count");
  if (!el) return;
  el.textContent = `${trimmedLen}`;
  el.classList.toggle("hidden", trimmedLen === 0);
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
  syncLocationVisuals();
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
    $("image-label").textContent = "Loading photo...";
    if (!isStreaming) {
      $("btn-submit").disabled = true;
      $("submit-label").textContent = "Loading photo...";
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
      $("image-label").textContent = "Change photo";
      showPhotoPreview(objUrl, "Ready", caption);
    } catch (err) {
      if (err?.name === "AbortError" || myToken !== presetFetchToken) return;
      clearAttachedPhoto();
      $("image-label").textContent = "Add photo";
      showToast("Sample photo unavailable. Attach one manually.", "warning");
    } finally {
      if (myToken === presetFetchToken) {
        isPresetPhotoLoading = false;
        presetFetchController = null;
        if (!isStreaming) {
          $("btn-submit").disabled = false;
          $("submit-label").textContent = "Send report";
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
    $("image-label").textContent = "Add photo";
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
    countLabel.textContent = `${currentPresets.length} presets`;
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
        : "bento-apricot";
      const shortTag = p.badge?.includes("HITL")
        ? "HITL"
        : p.badge?.includes("OVERRIDE")
        ? "Override"
        : p.badge?.includes("BLOCKED")
        ? "Blocked"
        : p.badge?.includes("DEDUP") || p.badge?.includes("MERGE")
        ? "Dedup"
        : p.badge?.includes("LIFT")
        ? "Lift"
        : p.badge?.includes("GYM") || p.badge?.includes("TAG-OUT")
        ? "Gym"
        : "Demo";
      return `
        <button type="button" data-preset="${escapeHtml(p.id)}"
          class="preset-chip surface-card text-left p-2 rounded-xl hover:border-[#f96316] transition-[border-color] flex items-center gap-2.5 w-full min-w-0">
          ${
            hasPhoto
              ? `<img src="${escapeHtml(p.sample_photo_url)}" alt="${escapeHtml(cleanLabel)}" loading="lazy" class="w-10 h-10 rounded-lg object-cover border divider-soft shrink-0 bg-[#eae3da]" />`
              : `<div class="w-10 h-10 rounded-lg subtle-box flex items-center justify-center shrink-0 muted-text">${ICON.fileText}</div>`
          }
          <span class="text-s font-semibold truncate flex-1 min-w-0">${escapeHtml(cleanLabel)}</span>
          <span class="px-2 py-0.5 rounded-full text-[11px] font-bold shrink-0 ${badgeStyles}">${escapeHtml(shortTag)}</span>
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
    privacy: "Privacy",
    safety: "Safety",
    notified: "Dispatch",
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
  apply("sstep-privacy", privacyState, "Privacy");
  apply("sstep-safety", safetyState, "Safety");
  apply("sstep-notified", notifiedState, "Dispatch");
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
    $("student-stage-pill").textContent = "Checking";
  } else if (stage === "calibrated_triage") {
    setStudentStepState("done", "active", "");
    $("student-stage-pill").textContent = "Assessing";
  } else if (stage === "embedding" || stage === "agent_loop") {
    setStudentStepState("done", "done", "active");
    $("student-stage-pill").textContent = "Dispatching";
  } else if (stage === "complete") {
    setStudentStepState("done", "done", "done");
  }
}

function appendTraceCard(html) {
  const feed = $("trace-feed");
  if (!feed) return;
  const wrapper = document.createElement("div");
  wrapper.className = "trace-card";
  wrapper.innerHTML = html;
  feed.appendChild(wrapper);
  feed.scrollTop = feed.scrollHeight;
}

function renderPrivacyReceiptStrip(priv) {
  if (!priv) return "";
  const exifText = priv.exif_stripped
    ? `EXIF stripped (${escapeHtml(priv.image_dimensions || "RGB")})`
    : "Text only";
  const pncText = priv.pnc_redacted
    ? `Redacted: ${escapeHtml((priv.redacted_types || []).join(", "))}`
    : "Zero-PNC clean";
  const lang = escapeHtml((priv.detected_language || "en").toUpperCase());

  return `
    <div class="rounded-xl border border-emerald-300 bg-emerald-50/90 text-emerald-950 dark:border-emerald-700 dark:bg-emerald-950/35 dark:text-emerald-100 px-3 py-2 text-s flex flex-wrap items-center justify-between gap-2">
      <span class="font-bold inline-flex items-center gap-1.5 text-emerald-800 dark:text-emerald-300">
        ${ICON.shield}
        <span>Privacy</span>
      </span>
      <span class="num flex flex-wrap items-center gap-2">
        <span>${exifText}</span>
        <span aria-hidden="true">·</span>
        <span>${pncText}</span>
        <span aria-hidden="true">·</span>
        <span>${lang}</span>
      </span>
    </div>`;
}

function renderCalibratedGauges(ev) {
  lastDecisionScores = ev;
  $("decision-panel").classList.remove("hidden");
  const hitlTag = $("decision-hitl-tag");
  if (ev.is_valid < 0.5) {
    hitlTag.innerHTML = `${ICON.ban} <span>Blocked</span>`;
    hitlTag.className = "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-s font-bold bg-rose-100 text-rose-800 border border-rose-300 dark:bg-rose-900/50 dark:text-rose-200 dark:border-rose-700";
  } else if (ev.hitl_required) {
    hitlTag.innerHTML = `${ICON.alert} <span>HITL Gate</span>`;
    hitlTag.className = "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-s font-bold bg-red-100 text-red-800 border border-red-300 dark:bg-red-900/50 dark:text-red-200 dark:border-red-700";
  } else {
    hitlTag.innerHTML = `${ICON.check} <span>Auto-Dispatch</span>`;
    hitlTag.className = "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-s font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 dark:bg-emerald-900/50 dark:text-emerald-200 dark:border-emerald-700";
  }

  const gauge = (label, pct, barColor, rightText) => `
    <div class="surface-card rounded-xl p-2.5">
      <div class="flex justify-between text-s mb-1.5 gap-2">
        <span class="font-semibold">${escapeHtml(label)}</span>
        <span class="num font-bold shrink-0">${escapeHtml(rightText)}</span>
      </div>
      <div class="h-2 rounded-full overflow-hidden" style="background-color: var(--track-bg);">
        <div class="h-full ${barColor} bar-fill" style="width:${Math.max(2, Math.min(100, pct))}%"></div>
      </div>
    </div>`;

  const sevExpected = ev.severity_expected !== undefined && ev.severity_expected !== null
    ? ` · E=${Number(ev.severity_expected).toFixed(2)}`
    : "";

  $("decision-gauges").innerHTML = [
    gauge("Valid", ev.is_valid * 100, ev.is_valid >= 0.5 ? "bg-emerald-600" : "bg-rose-600", `${(ev.is_valid * 100).toFixed(1)}%`),
    gauge("Safety", ev.is_safety_emergency * 100, ev.is_safety_emergency >= 0.65 ? "bg-red-600" : "bg-[#f96316]", `${(ev.is_safety_emergency * 100).toFixed(1)}%`),
    gauge(`Unit: ${DEPT_SHORT[ev.department] || ev.department}`, ev.department_confidence * 100, ev.department_confidence >= 0.75 ? "bg-[#f96316]" : "bg-amber-500", `${(ev.department_confidence * 100).toFixed(1)}%`),
    gauge(`Severity: ${ev.severity}`, (ev.severity_level / 4) * 100, ev.severity === "EMERGENCY" ? "bg-red-600" : ev.severity === "HIGH" ? "bg-amber-500" : "bg-[#18181b] dark:bg-[#f96316]", `L${ev.severity_level}/4${sevExpected}`),
  ].join("");

  const deptBox = $("decision-dept-probs");
  const probs = ev.department_probs && typeof ev.department_probs === "object" ? ev.department_probs : null;
  if (probs) {
    const units = ["OMD", "IT_OFFICE", "ACCOMMODATION", "SECURITY"];
    const compactUnit = { OMD: "OMD", IT_OFFICE: "IT", ACCOMMODATION: "Hostel", SECURITY: "Security" };
    deptBox.classList.remove("hidden");
    deptBox.innerHTML = `
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
        ${units
          .map((u) => {
            const p = Number(probs[u] ?? 0) * 100;
            const isWin = u === ev.department;
            return `
              <div class="rounded-xl p-2 border min-w-0 ${isWin ? "border-[#f96316] bento-apricot" : "divider-soft surface-card"}">
                <div class="flex items-center justify-between gap-1 text-s mb-1 min-w-0">
                  <span class="truncate ${isWin ? "font-bold" : "font-semibold muted-text"}">${escapeHtml(compactUnit[u] || u)}</span>
                  <span class="num font-bold shrink-0 ${isWin ? "" : "muted-text"}">${p.toFixed(0)}%</span>
                </div>
                <div class="h-1.5 rounded-full overflow-hidden" style="background-color: var(--track-bg);">
                  <div class="h-full ${isWin ? "bg-[#f96316]" : "bg-[#9f9488] dark:bg-neutral-600"} bar-fill" style="width:${Math.max(2, Math.min(100, p))}%"></div>
                </div>
              </div>`;
          })
          .join("")}
      </div>`;
  } else {
    deptBox.classList.add("hidden");
  }

  $("decision-reasons").innerHTML = (ev.hitl_reasons || []).length
    ? `<div class="p-2.5 rounded-xl bg-amber-50 border border-amber-300 text-amber-950 dark:bg-amber-950/40 dark:border-amber-700 dark:text-amber-200 flex items-start gap-2">${ICON.alert}<div>${escapeHtml(ev.hitl_reasons.join(" · "))}</div></div>`
    : `<div class="text-emerald-700 dark:text-emerald-300 font-semibold flex items-center gap-1.5">${ICON.check}<span>Thresholds satisfied</span></div>`;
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
      setStudentReceiptVisible(true);
      setStageActive("complete");
      setStudentStepState("done", "blocked", "blocked");
      $("student-stage-pill").textContent = "Not verified";
      $("student-hotline-bar").classList.remove("hidden");
      $("btn-hotline-track").classList.add("hidden");
      $("student-output-body").innerHTML = `
        <div class="rounded-xl border border-rose-300 bg-rose-50 text-rose-950 dark:border-rose-700 dark:bg-rose-950/40 dark:text-rose-100 p-4 space-y-2 text-s">
          <div class="font-bold text-b flex items-center gap-1.5">${ICON.ban}<span>Not verified</span></div>
          ${renderSafeMarkdown(ev.student_message)}
          <div class="pt-1 flex justify-end">
            <button type="button" data-action-inspect-trace class="text-s font-semibold text-[#f96316] hover:underline">
              AI trace ›
            </button>
          </div>
        </div>`;
      wireGuidanceActionButtons();
      appendTraceCard(`
        <div class="rounded-xl border border-rose-300 bg-rose-50 text-rose-950 dark:border-rose-700 dark:bg-rose-950/40 dark:text-rose-100 p-3 text-s flex items-start gap-2">
          ${ICON.shield}
          <div><strong>Stage 1 Exit (0 tokens):</strong> ${escapeHtml(ev.reason)}</div>
        </div>`);
      break;

    case "thought":
      appendTraceCard(`
        <div class="subtle-box rounded-2xl p-3 text-s space-y-1">
          <div class="font-bold flex items-center gap-1.5">${ICON.cpu}<span>Reasoning · Turn ${escapeHtml(ev.turn)}</span></div>
          <p class="secondary-text whitespace-pre-wrap leading-relaxed">${escapeHtml(ev.text)}</p>
        </div>`);
      break;

    case "tool_call":
      appendTraceCard(`
        <div class="rounded-2xl bento-apricot p-3 text-s space-y-1">
          <div class="num font-bold flex items-center gap-1.5">${ICON.wrench}<span>Tool · ${escapeHtml(ev.name)}()</span></div>
          <pre class="num text-[12px] opacity-90 whitespace-pre-wrap break-all">${escapeHtml(JSON.stringify(ev.arguments, null, 2))}</pre>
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
                  <div class="flex flex-wrap items-center justify-between gap-2 text-s">
                    <span class="font-bold num">${escapeHtml(c.ticket_id)} (${escapeHtml(c.block)} ${escapeHtml(c.floor)})</span>
                    <div class="flex items-center gap-2">
                      <span class="num font-bold">${simPct.toFixed(1)}%</span>
                      <span data-dedup-verdict-id="${escapeHtml(c.ticket_id)}" class="px-2 py-0.5 rounded-full text-[11px] font-bold bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300">Verifying</span>
                    </div>
                  </div>
                  <div class="text-s opacity-90">${escapeHtml(c.title)}</div>
                  <div class="space-y-0.5">
                    <div class="relative h-2 rounded-full overflow-hidden" style="background-color: var(--track-bg);">
                      <div class="h-full bg-cyan-600 dark:bg-cyan-400 bar-fill" style="width:${simPct.toFixed(1)}%"></div>
                      <div title="58% Stage 2 recall threshold" class="absolute top-0 bottom-0 w-0.5 bg-amber-600 dark:bg-amber-400" style="left:58%"></div>
                    </div>
                    <div class="flex justify-between text-[11px] num muted-text">
                      <span>0%</span>
                      <span class="text-amber-700 dark:text-amber-300 font-semibold">58% gate (${escapeHtml(searchMode)})</span>
                      <span>100%</span>
                    </div>
                  </div>
                </div>`;
            })
            .join("");
        } else {
          extra = `<div class="mt-1.5 text-s muted-text">No match above 58% similarity.</div>`;
        }
      } else if (ev.name === "create_or_merge_ticket" && ev.result) {
        const wasMerged = Boolean(ev.result.merged || ev.result.action === "merge");
        const targetId = ev.result.ticket_id || ev.result.ticket?.id || null;
        updateDedupVerdictBadges(wasMerged, targetId);
      }

      appendTraceCard(`
        <div class="surface-card rounded-xl p-3 text-s space-y-1">
          <div class="font-bold text-cyan-800 dark:text-cyan-300 flex items-center gap-1.5">${ICON.box}<span>Result · ${escapeHtml(ev.name)}</span></div>
          ${extra}
          <details class="mt-1">
            <summary class="cursor-pointer text-s muted-text hover:text-[#f96316] font-semibold">JSON</summary>
            <pre class="mt-1.5 num text-[12px] secondary-text whitespace-pre-wrap break-all subtle-box p-2 rounded-lg">${escapeHtml(JSON.stringify(ev.result, null, 2))}</pre>
          </details>
        </div>`);
      break;
    }

    case "hitl_pause":
      appendTraceCard(`
        <div class="rounded-xl border-2 border-red-400 bg-red-50 text-red-950 dark:border-red-600 dark:bg-red-950/40 dark:text-red-100 p-3.5 text-s space-y-2">
          <div class="font-bold text-b text-red-800 dark:text-red-300 flex items-center gap-1.5">${ICON.pause}<span>HITL Gate (${escapeHtml(ev.ticket_id)})</span></div>
          <div>${escapeHtml(ev.reason)}</div>
          <div class="p-2.5 rounded-xl bg-white/85 dark:bg-[#18181b]/85 border border-red-200 dark:border-red-800 space-y-1">
            ${renderSafeMarkdown(ev.safety_instructions)}
          </div>
          <div class="flex flex-wrap items-center gap-2 pt-1">
            <button type="button" data-inline-approve-id="${escapeHtml(ev.ticket_id)}" class="px-3 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-s font-bold inline-flex items-center gap-1 transition-[background-color]">
              ${ICON.check}<span>Approve</span>
            </button>
            <button type="button" data-action-open-hitl class="px-3 py-1.5 rounded-full bg-red-600 hover:bg-red-700 text-white text-s font-bold transition-[background-color]">
              OMD Queue ›
            </button>
          </div>
        </div>`);
      $("trace-feed").querySelectorAll("[data-action-open-hitl]").forEach((btn) => {
        btn.onclick = () => setActiveView("staff");
      });
      $("trace-feed").querySelectorAll("[data-inline-approve-id]").forEach((btn) => {
        btn.onclick = async () => {
          const tid = btn.dataset.inlineApproveId;
          const ok = await handleSupervisorDecision(tid, "APPROVE_DISPATCH", null, "Supervisor verified live; approved dispatch.", btn);
          if (ok) {
            btn.disabled = true;
            btn.className = "px-3 py-1.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-200 dark:border-emerald-700 text-s font-bold inline-flex items-center gap-1";
            btn.innerHTML = `${ICON.check}<span>Approved</span>`;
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
      setStudentReceiptVisible(true);
      const t = ev.ticket || {};
      lastSubmittedTicketId = t.id || null;
      setStageActive("complete");
      updateDedupVerdictBadges(Boolean(ev.merged), t.id);

      $("student-stage-pill").textContent = ev.merged
        ? `Merged · ${t.id || ""}`
        : ev.hitl_required
        ? `Review · ${t.id || ""}`
        : `Dispatched · ${t.id || ""}`;

      const isUrgent = Boolean(ev.hitl_required || t.severity === "EMERGENCY");
      $("student-hotline-bar").classList.toggle("hidden", !isUrgent);
      if (lastSubmittedTicketId) {
        $("btn-hotline-track").classList.remove("hidden");
        $("btn-hotline-track").onclick = () => openTrackerForTicket(lastSubmittedTicketId);
      } else {
        $("btn-hotline-track").classList.add("hidden");
      }

      const deptName = DEPT_SHORT[t.department] || t.department || "OMD";
      const techLabel = t.assigned_tech_name || t.assigned_tech_id || "Pending dispatch";
      const slaMyt = t.sla_due_at_myt || (t.sla_due_at ? `${t.sla_due_at.replace("T", " ").slice(0, 16)} UTC` : "Standard");

      $("student-output-body").innerHTML = `
        <div class="space-y-3 text-s">
          <div class="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b divider-soft">
            <div class="flex flex-wrap items-center gap-2">
              <span class="num font-bold text-h" style="color: var(--accent);">${escapeHtml(t.id || "-")}</span>
              ${
                t.id
                  ? `<button type="button" data-copy-ticket="${escapeHtml(t.id)}" title="Copy ID" class="px-2.5 py-0.5 rounded-full subtle-box hover:border-[#f96316] text-s font-semibold inline-flex items-center gap-1 transition-[border-color]">${ICON.copy}<span>Copy</span></button>`
                  : ""
              }
              ${t.severity ? severityBadge(t.severity) : ""}
              ${t.status ? statusBadge(t.status) : ""}
            </div>
            <div class="flex flex-wrap items-center gap-1.5">
              ${ev.merged || Number(t.reporter_count || 1) > 1 ? `<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-s font-bold bento-sage text-emerald-900 dark:text-emerald-200">${ICON.users}<span>${escapeHtml(t.reporter_count || 2)} Merged</span></span>` : ""}
              ${t.preventive_flag ? `<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-s font-bold bg-amber-100 text-amber-900 dark:bg-amber-900/45 dark:text-amber-200">${ICON.alert}<span>Preventive</span></span>` : ""}
            </div>
          </div>

          <div class="text-b secondary-text leading-relaxed">
            ${renderSafeMarkdown(ev.student_message)}
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 border-t border-b divider-soft divide-y sm:divide-y-0 sm:divide-x divider-soft py-2.5 text-s">
            <div class="sm:pr-3 py-1 sm:py-0">
              <div class="muted-text">Unit</div>
              <div class="font-bold mt-0.5">${escapeHtml(deptName)}</div>
            </div>
            <div class="sm:px-3 py-1 sm:py-0">
              <div class="muted-text">Crew</div>
              <div class="font-bold mt-0.5">${escapeHtml(techLabel)}</div>
            </div>
            <div class="sm:pl-3 py-1 sm:py-0">
              <div class="muted-text">SLA due</div>
              <div class="num font-bold mt-0.5">${escapeHtml(slaMyt)}</div>
            </div>
          </div>

          <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
            ${
              lastSubmittedTicketId
                ? `<button type="button" data-action-track-id="${escapeHtml(lastSubmittedTicketId)}" class="btn-xmum-primary px-4 py-2 rounded-full text-s font-bold">
                    Track ›
                  </button>`
                : "<span></span>"
            }
            <button type="button" data-action-inspect-trace class="text-s font-semibold muted-text hover:text-[#f96316] transition-[color]">
              AI trace ›
            </button>
          </div>
        </div>`;

      wireGuidanceActionButtons();
      refreshGlobalCounts();
      if (activeView === "staff") loadStaffPortal();
      break;
    }

    case "error":
      setStudentReceiptVisible(true);
      setStudentStepState("done", "blocked", "");
      $("student-stage-pill").textContent = "Error";
      $("student-hotline-bar").classList.remove("hidden");
      $("btn-hotline-track").classList.add("hidden");
      $("student-output-body").innerHTML = `
        <div class="rounded-xl border border-red-300 bg-red-50 text-red-950 dark:border-red-700 dark:bg-red-950/40 dark:text-red-100 p-3.5 text-s space-y-1">
          <div class="font-bold flex items-center gap-1.5">${ICON.alert}<span>Processing error</span></div>
          <p>${escapeHtml(ev.message)}</p>
        </div>`;
      appendTraceCard(`
        <div class="rounded-xl border border-red-300 bg-red-50 text-red-950 dark:border-red-700 dark:bg-red-950/40 dark:text-red-100 p-3 text-s flex items-start gap-2">
          ${ICON.alert}<div>${escapeHtml(ev.message)}</div>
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
  $("submit-label").textContent = "Sending...";
  $("student-hotline-bar").classList.add("hidden");
  $("btn-hotline-track").classList.add("hidden");
  $("resilience-banner").classList.add("hidden");
  $("decision-panel").classList.add("hidden");
  $("trace-feed").innerHTML = "";
  resetStageChips();
  resetStudentSteps();
  setStudentReceiptVisible(true);
  $("student-stage-pill").textContent = "Starting";
  $("student-output-body").innerHTML = `
    <div class="text-s muted-text flex items-center gap-2.5 py-2">
      <span class="w-4 h-4 border-2 border-[#f96316] border-t-transparent rounded-full animate-spin inline-block shrink-0"></span>
      <span>Checking privacy and routing...</span>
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
      message: `${String(err)} · 24h OMD Hotline: +60 17-313 5947.`,
    });
  } finally {
    isStreaming = false;
    if (!isPresetPhotoLoading) {
      $("btn-submit").disabled = false;
      $("submit-label").textContent = "Send report";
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
  const picks = activeFirst.slice(0, 5);
  container.innerHTML = picks
    .map(
      (t) => `
      <button type="button" data-quick-track="${escapeHtml(t.id)}"
        class="px-3 py-1.5 rounded-full surface-card hover:border-[#f96316] text-s transition-[border-color] inline-flex items-center gap-1.5">
        <span class="num font-bold" style="color: var(--accent);">${escapeHtml(t.id)}</span>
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
        <div class="rounded-xl border border-red-300 bg-red-50 text-red-950 dark:border-red-700 dark:bg-red-950/35 dark:text-red-100 p-4 flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-2.5 text-s">
            <span class="text-red-600 dark:text-red-400">${ICON.ban}</span>
            <span class="font-bold">${escapeHtml(d.stage_label || "Closed / Rejected")}</span>
          </div>
          <span class="px-2.5 py-1 rounded-full bg-red-200/80 text-red-900 dark:bg-red-900/60 dark:text-red-200 text-s font-bold">Closed</span>
        </div>`;
    } else {
      const stageIdx = Number(d.stage_index || 1);
      const steps = [
        { idx: 1, title: "Logged", sub: d.created_at_myt || "Logged" },
        {
          idx: 2,
          title: "Verified",
          sub: d.status === "PENDING_SUPERVISOR_APPROVAL" ? "HITL pending" : "Cleared",
        },
        {
          idx: 3,
          title: "Dispatched",
          sub: d.assigned_tech_name ? d.assigned_tech_name : "Pending",
        },
        {
          idx: 4,
          title: "Resolved",
          sub: d.status === "RESOLVED" ? (d.updated_at_myt || "Done") : (d.sla_due_at_myt || "TBD"),
        },
      ];

      progressHtml = `
        <div class="step-track">
          ${steps
            .map((s) => {
              let cls = "muted-text";
              let icon = "";
              if (s.idx < stageIdx || (s.idx === 4 && stageIdx === 4 && (d.status === "RESOLVED" || d.status === "MERGED"))) {
                cls = "text-emerald-700 dark:text-emerald-300";
                icon = "✓ ";
              } else if (s.idx === stageIdx) {
                cls = d.status === "PENDING_SUPERVISOR_APPROVAL" ? "text-amber-700 dark:text-amber-300" : "text-[#f96316]";
                icon = "● ";
              }
              return `
                <div class="step-node text-s space-y-0.5 ${cls}">
                  <div class="font-bold">${icon}${escapeHtml(s.title)}</div>
                  <div class="opacity-85 num truncate">${escapeHtml(s.sub)}</div>
                </div>`;
            })
            .join("")}
        </div>`;
    }

    const timelineItems = d.timeline || [];
    const timelineHtml = timelineItems.length
      ? `<div class="timeline-rail">
          ${timelineItems
            .map((item, idx) => {
              const isLatest = idx === timelineItems.length - 1;
              return `
                <div class="timeline-item ${isLatest ? "is-latest" : ""} text-s flex flex-wrap items-start justify-between gap-2">
                  <div class="space-y-0.5 max-w-2xl">
                    <div class="font-semibold">${escapeHtml(item.label)}</div>
                    <div class="secondary-text">${escapeHtml(item.summary)}</div>
                  </div>
                  <span class="num muted-text shrink-0">${escapeHtml(item.timestamp_myt)}</span>
                </div>`;
            })
            .join("")}
        </div>`
      : `<div class="text-s muted-text">No timeline updates yet.</div>`;

    $("track-result").innerHTML = `
      <div class="bento-obsidian rounded-2xl p-5 flex flex-wrap items-start justify-between gap-3">
        <div class="space-y-2">
          <div class="flex flex-wrap items-center gap-2">
            <span class="num font-display font-bold text-h text-[#fdba74]">${escapeHtml(d.ticket_id)}</span>
            <button type="button" id="btn-track-copy-id" data-copy-ticket="${escapeHtml(d.ticket_id)}" class="px-2.5 py-0.5 rounded-full bg-white/10 hover:bg-white/20 text-white text-s font-semibold inline-flex items-center gap-1 transition-[background-color]">
              ${ICON.copy}<span>Copy</span>
            </button>
            ${severityBadge(d.severity)}
            ${statusBadge(d.status)}
            ${slaIso ? renderSlaPill(slaIso, d.status) : ""}
            ${Number(d.reporter_count || 1) > 1 ? `<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-s font-bold bg-emerald-500/20 text-emerald-300">${ICON.users}<span>${escapeHtml(d.reporter_count)}</span></span>` : ""}
          </div>
          <h2 class="font-display text-h font-bold text-white">${escapeHtml(d.title)}</h2>
        </div>
        <div class="text-s sm:text-right text-[#d6cfc7] font-semibold">
          Block ${escapeHtml(d.block)} · ${escapeHtml(d.floor)} · ${escapeHtml(d.room)}
        </div>
      </div>

      ${progressHtml}

      <div class="grid grid-cols-1 md:grid-cols-3 border-b divider-soft divide-y md:divide-y-0 md:divide-x divider-soft pb-4 text-s">
        <div class="md:pr-4 py-1 md:py-0">
          <div class="muted-text">Unit</div>
          <div class="font-bold mt-0.5">${escapeHtml(DEPT_SHORT[d.department] || d.department_office)}</div>
        </div>
        <div class="md:px-4 py-1 md:py-0">
          <div class="muted-text">Technician</div>
          <div class="font-bold mt-0.5">${escapeHtml(d.assigned_tech_name || (isRejected ? "Not dispatched" : "Pending dispatch"))}</div>
        </div>
        <div class="md:pl-4 py-1 md:py-0">
          <div class="muted-text">SLA due</div>
          <div class="num font-bold mt-0.5">${escapeHtml(d.sla_due_at_myt || "-")}</div>
        </div>
      </div>

      ${
        d.safety_instructions
          ? `<div class="rounded-xl bg-red-50 border border-red-300 text-red-950 dark:bg-red-950/40 dark:border-red-700 dark:text-red-100 p-3.5 text-s space-y-1">
              <div class="font-bold flex items-center gap-1.5">${ICON.alert}<span>Safety Instructions</span></div>
              <div>${renderSafeMarkdown(d.safety_instructions)}</div>
            </div>`
          : ""
      }

      <div class="space-y-3">
        <h3 class="text-s font-bold muted-text">Timeline</h3>
        ${timelineHtml}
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

function renderKpis(k) {
  const cards = [
    { label: "Active", val: k.active_tickets, color: "text-[#f96316]", alert: false },
    {
      label: "Pending HITL",
      val: k.pending_hitl,
      color: k.pending_hitl > 0 ? "text-[#f87171]" : "text-emerald-700 dark:text-emerald-400",
      alert: k.pending_hitl > 0,
    },
    { label: "Merged", val: k.duplicates_prevented, color: "text-emerald-700 dark:text-emerald-400", alert: false },
    { label: "Preventive", val: preventiveAlertsCache.length || k.preventive_alerts || 0, color: "text-amber-700 dark:text-amber-300", alert: false },
    { label: "Avg Cost", val: `RM ${Number(k.avg_cost_rm_per_ticket || 0).toFixed(4)}`, color: "text-[var(--text-main)]", alert: false },
    { label: "Session", val: `RM ${Number(k.live_session_spend_rm || 0).toFixed(4)}`, color: "text-[var(--text-main)]", alert: false },
  ];

  $("kpi-grid").innerHTML = cards
    .map(
      (c) => `
      <div class="metric-cell ${c.alert ? "metric-cell-alert" : ""}">
        <div class="text-s font-semibold ${c.alert ? "text-[#a19b93]" : "muted-text"}">${escapeHtml(c.label)}</div>
        <div class="font-display text-2xl font-bold mt-1 num ${c.color}">${escapeHtml(c.val)}</div>
      </div>`
    )
    .join("");
}

function renderDeptBreakdown(tickets) {
  const activeStatuses = new Set(["OPEN", "DISPATCHED", "PENDING_SUPERVISOR_APPROVAL", "ESCALATED"]);
  const active = tickets.filter((t) => activeStatuses.has(t.status));
  const total = active.length;
  const units = [
    { key: "OMD", label: "OMD", bar: "bg-[#f96316]", dot: "bg-[#f96316]" },
    { key: "IT_OFFICE", label: "IT", bar: "bg-[#18181b] dark:bg-neutral-300", dot: "bg-[#18181b] dark:bg-neutral-300" },
    { key: "ACCOMMODATION", label: "Hostel", bar: "bg-emerald-600", dot: "bg-emerald-600" },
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
          return `<div class="${c.bar} h-full bar-fill" style="width:${pct.toFixed(1)}%" title="${escapeHtml(c.label)}: ${c.count}"></div>`;
        })
        .join("")
    : `<div class="bg-[#dcd3c8] dark:bg-neutral-700 h-full w-full"></div>`;

  $("dept-breakdown-card").innerHTML = `
    <div class="flex items-center justify-between gap-2 text-s">
      <span class="font-display font-bold text-b">Units</span>
      <span class="muted-text num">${total} active</span>
    </div>
    <div class="h-2.5 rounded-full overflow-hidden flex gap-0.5" style="background-color: var(--track-bg);">
      ${barSegments}
    </div>
    <div class="flex flex-wrap items-center gap-1.5 text-s">
      ${counts
        .map(
          (c) => `
          <button type="button" data-dept-jump="${escapeHtml(c.key)}" class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full subtle-box hover:border-[#f96316] transition-[border-color]">
            <span class="w-2 h-2 rounded-full ${c.dot}"></span>
            <span class="font-semibold">${escapeHtml(c.label)}</span>
            <span class="num font-bold">${c.count}</span>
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
              <span class="num text-s font-bold text-red-700 dark:text-red-300">${escapeHtml(t.id)}</span>
              ${severityBadge(t.severity)}
              ${renderSlaPill(t.sla_due_at, t.status)}
              <span class="text-b font-bold">${escapeHtml(t.title)}</span>
            </div>
            <span class="text-s font-semibold text-red-700 dark:text-red-300 num">
              ${escapeHtml(t.block)} · ${escapeHtml(t.room)} · ${(Number(t.safety_probability || 0) * 100).toFixed(0)}% risk
            </span>
          </div>
          <p class="text-s secondary-text">${escapeHtml(t.description)}</p>
          <div class="text-s muted-text flex flex-wrap gap-4">
            <span>Unit: <strong class="secondary-text">${escapeHtml(DEPT_SHORT[t.department] || t.department)}</strong></span>
            <span>Crew: <strong class="secondary-text">${escapeHtml(t.assigned_tech_name || "Auto-select")}</strong></span>
            <span>SLA: <strong class="num secondary-text">${escapeHtml(t.sla_due_at_myt || "-")}</strong></span>
          </div>
          <div class="flex flex-wrap items-center gap-2 pt-1">
            <button type="button" data-hitl-id="${escapeHtml(t.id)}" data-action="APPROVE_DISPATCH" class="hitl-act px-3.5 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-s font-bold inline-flex items-center gap-1 transition-[background-color]">
              ${ICON.check}<span>Approve</span>
            </button>
            <button type="button" data-hitl-id="${escapeHtml(t.id)}" data-action="REASSIGN" data-dept="SECURITY" class="hitl-act px-3.5 py-1.5 rounded-full bg-[#f96316] hover:bg-[#d84e08] text-white text-s font-bold transition-[background-color]">
              Security
            </button>
            <button type="button" data-hitl-id="${escapeHtml(t.id)}" data-action="MARK_CONTAINED" class="hitl-act px-3.5 py-1.5 rounded-full surface-card hover:border-[#f96316] text-s font-semibold transition-[border-color]">
              Contained
            </button>
            <button type="button" data-hitl-id="${escapeHtml(t.id)}" data-action="REJECT" class="hitl-act px-3.5 py-1.5 rounded-full subtle-box hover:border-red-400 text-s font-semibold text-red-700 dark:text-red-300 transition-[border-color]">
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
        clear: { fill: "#13291d", stroke: "#15803d", text: "#bbf7d0", sub: "#86efac" },
        open: { fill: "#2e1a0f", stroke: "#f96316", text: "#fed7aa", sub: "#fb923c" },
        warn: { fill: "#33220a", stroke: "#f59e0b", text: "#fde68a", sub: "#fcd34d" },
        crit: { fill: "#3b1116", stroke: "#dc2626", text: "#fecaca", sub: "#fca5a5" },
        zoneText: "#a19b93",
      }
    : {
        clear: { fill: "#e5eae0", stroke: "#15803d", text: "#14532d", sub: "#15803d" },
        open: { fill: "#fff3eb", stroke: "#f96316", text: "#9a3412", sub: "#ea580c" },
        warn: { fill: "#fffbeb", stroke: "#d97706", text: "#78350f", sub: "#b45309" },
        crit: { fill: "#fef2f2", stroke: "#dc2626", text: "#991b1b", sub: "#dc2626" },
        zoneText: "#706b65",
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
        aria-label="Block ${escapeHtml(pos.code)} · ${escapeHtml(b.name)}, ${escapeHtml(statusText)}"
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
        <div class="font-display font-bold">${escapeHtml(b.code)} · ${escapeHtml(b.name)}</div>
        ${layoutMeta?.tooltipSub ? `<div class="text-[11px] font-semibold mt-0.5" style="color: var(--accent);">${escapeHtml(layoutMeta.tooltipSub)}</div>` : ""}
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
    panel.classList.add("hidden");
    panel.innerHTML = "";
    return;
  }

  panel.classList.remove("hidden");
  filterPill.textContent = `Block ${selectedBlockFilter}`;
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
            `<div class="flex flex-wrap items-center gap-1.5"><strong class="num">${escapeHtml(t.id)}</strong> ${severityBadge(t.severity)} <span>${escapeHtml(t.title)} (${escapeHtml(t.room)})</span></div>`
        )
        .join("")
    : `<div class="text-emerald-700 dark:text-emerald-300 font-semibold">${ICON.check} All clear in Block ${escapeHtml(selectedBlockFilter)}</div>`;

  const prevLines = blockPrevAlerts
    .map(
      (a) =>
        `<div class="text-amber-800 dark:text-amber-300 font-semibold pt-1">${ICON.alert} ${escapeHtml(a.category)} · ${escapeHtml(a.fault_count_30d)}x / 30d</div>`
    )
    .join("");

  panel.innerHTML = `
    <div class="flex flex-wrap items-center justify-between gap-2">
      <div class="font-display font-bold" style="color: var(--accent);">
        Block ${escapeHtml(selectedBlockFilter)} · ${escapeHtml(blockInfo?.name || selectedBlockFilter)}
      </div>
      <span class="num font-semibold muted-text">${activeBlockTickets.length} active</span>
    </div>
    <div class="space-y-1 pt-1">${ticketLines}</div>
    ${prevLines}`;
}

// Live 8-Technician Compact Load List
function renderTechnicianBoard(techs) {
  const board = $("technician-board");
  const summary = $("tech-roster-summary");
  if (!board) return;

  if (!techs.length) {
    board.innerHTML = `<div class="text-s muted-text">No crew data.</div>`;
    return;
  }

  const avail = techs.filter((t) => t.status === "AVAILABLE").length;
  const totalLoad = techs.reduce((acc, t) => acc + Number(t.active_tickets || 0), 0);
  if (summary) summary.textContent = `${avail}/${techs.length} available · ${totalLoad} active`;

  board.innerHTML = techs
    .map((tech) => {
      const load = Number(tech.active_tickets || 0);
      const maxCap = 4;
      const pct = Math.min(100, (load / maxCap) * 100);
      const st = String(tech.status || "AVAILABLE").toUpperCase();
      const dotColor = st === "AVAILABLE" ? "bg-emerald-500" : st === "BUSY" ? "bg-amber-500" : "bg-neutral-400";
      const barColor = load >= 3 ? "bg-amber-500" : load >= 1 ? "bg-[#f96316]" : "bg-emerald-600";

      return `
        <div class="py-2 border-b divider-soft last:border-b-0 text-s space-y-1">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2 min-w-0">
              <span class="w-2 h-2 rounded-full shrink-0 ${dotColor}"></span>
              <span class="font-semibold truncate">${escapeHtml(tech.name)}</span>
              <span class="muted-text shrink-0">${escapeHtml(DEPT_SHORT[tech.department] || tech.department)}</span>
            </div>
            <span class="num font-bold shrink-0">${load}/${maxCap}</span>
          </div>
          <div class="h-1.5 rounded-full overflow-hidden" style="background-color: var(--track-bg);">
            <div class="h-full ${barColor} bar-fill" style="width:${Math.max(4, pct)}%"></div>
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
          <div class="py-2 border-b divider-soft last:border-b-0 flex items-center justify-between gap-2">
            <div class="min-w-0">
              <div class="font-semibold truncate">Block ${escapeHtml(a.block)} · ${escapeHtml(a.category)}</div>
              <div class="muted-text num">${escapeHtml(a.fault_count_30d)} faults / 30d</div>
            </div>
            <button type="button" data-prev-block="${escapeHtml(a.block)}" class="px-2.5 py-1 rounded-full subtle-box hover:border-[#f96316] text-s font-semibold shrink-0 transition-[border-color]">
              Filter
            </button>
          </div>`
        )
        .join("")
    : `<div class="muted-text text-s">No clusters ≥3 faults / 30d.</div>`;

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
    listEl.innerHTML = `<div class="py-8 text-b muted-text text-center">No matching tickets.</div>`;
    return;
  }

  const resolvableStatuses = new Set(["DISPATCHED", "ESCALATED", "OPEN"]);

  listEl.innerHTML = tickets
    .map((t) => {
      const canResolve = resolvableStatuses.has(t.status);
      return `
        <div tabindex="0" role="button" data-inspect="${escapeHtml(t.id)}"
          aria-label="Inspect ${escapeHtml(t.id)} ${escapeHtml(t.title)}"
          class="ticket-row cursor-pointer py-3.5 px-2 -mx-2 rounded-xl hover:bg-[var(--bg-hover)] transition-[background-color] space-y-1">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex flex-wrap items-center gap-2 min-w-0">
              <span class="num text-s font-bold" style="color: var(--accent);">${escapeHtml(t.id)}</span>
              ${severityBadge(t.severity)}
              ${statusBadge(t.status)}
              ${renderSlaPill(t.sla_due_at, t.status)}
              ${Number(t.reporter_count || 1) > 1 ? `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bento-sage text-[11px] font-bold">${ICON.users}<span>${escapeHtml(t.reporter_count)}</span></span>` : ""}
              ${t.preventive_flag ? `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 dark:bg-amber-900/45 dark:text-amber-200 text-[11px] font-bold">Prev</span>` : ""}
            </div>
            <div class="flex items-center gap-2">
              <span class="num text-s muted-text">${escapeHtml(t.block)} · ${escapeHtml(t.room)} · ${escapeHtml(DEPT_SHORT[t.department] || t.department)}</span>
              ${
                canResolve
                  ? `<button type="button" data-resolve-id="${escapeHtml(t.id)}" class="btn-quick-resolve px-3 py-1 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-s font-bold inline-flex items-center gap-1 transition-[background-color]">
                      ${ICON.check}<span>Resolve</span>
                    </button>`
                  : ""
              }
            </div>
          </div>

          <div class="flex flex-wrap items-baseline justify-between gap-2">
            <span class="font-display text-b font-bold">${escapeHtml(t.title)}</span>
            <span class="text-s muted-text num">${escapeHtml(t.assigned_tech_name || t.assigned_tech_id || "Unassigned")} · ${escapeHtml(t.sla_due_at_myt || "-")}</span>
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
      showToast(`HTTP ${res.status}: Action blocked for ${ticketId}: ${err.detail || "Server error"}`, "error");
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
    $("audit-title").textContent = `${t.id} · ${t.title}`;
    $("audit-meta").textContent = `${t.block} · ${t.floor} · ${t.room} · ${t.assigned_tech_name || "Unassigned"} · SLA ${t.sla_due_at_myt || "-"}`;
    $("audit-sla-pill").innerHTML = `${severityBadge(t.severity)} ${statusBadge(t.status)} ${renderSlaPill(t.sla_due_at, t.status)}`;

    // Field Technician SOP Checklist
    const sopSteps = getFieldSopSteps(t.category, t.severity);
    const canResolve = ["DISPATCHED", "ESCALATED", "OPEN"].includes(t.status);
    $("audit-sop-section").innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="font-display font-bold text-b inline-flex items-center gap-1.5">
          ${ICON.wrench}<span>Field SOP (${escapeHtml(t.category)})</span>
        </div>
        <span id="sop-progress-pill" class="num text-s font-bold px-2.5 py-0.5 rounded-full subtle-box muted-text">0 / ${sopSteps.length}</span>
      </div>
      <div class="space-y-1">
        ${sopSteps
          .map(
            (step, idx) => `
            <label class="flex items-start gap-2.5 text-s cursor-pointer p-1.5 rounded-lg hover:bg-[var(--bg-hover)] transition-[background-color]">
              <input type="checkbox" class="sop-checkbox mt-0.5 rounded border-[#c7bcb0] text-[#f96316] focus:ring-[#f96316]" data-sop-idx="${idx}" />
              <span class="secondary-text leading-snug">${escapeHtml(step)}</span>
            </label>`
          )
          .join("")}
      </div>
      ${
        canResolve
          ? `<div class="pt-2 border-t divider-soft flex flex-wrap items-center gap-2">
              <input id="sop-closeout-note" type="text" placeholder="Closeout note (optional)" class="portal-input flex-1 min-w-[200px] rounded-xl px-3 py-1.5 text-s" />
              <button id="btn-drawer-resolve" type="button" class="px-3.5 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-s font-bold inline-flex items-center gap-1 transition-[background-color]">
                ${ICON.check}<span>Resolve</span>
              </button>
            </div>`
          : ""
      }`;

    const checkboxes = $("audit-sop-section").querySelectorAll(".sop-checkbox");
    const updateSopProgress = () => {
      const done = [...checkboxes].filter((c) => c.checked).length;
      const pill = $("sop-progress-pill");
      if (!pill) return;
      pill.textContent = `${done} / ${sopSteps.length}`;
      pill.className =
        done === sopSteps.length
          ? "num text-s font-bold px-2.5 py-0.5 rounded-full bento-sage text-emerald-800 dark:text-emerald-300"
          : "num text-s font-bold px-2.5 py-0.5 rounded-full subtle-box muted-text";
    };
    checkboxes.forEach((cb) => cb.addEventListener("change", updateSopProgress));

    const drawerResolveBtn = $("btn-drawer-resolve");
    if (drawerResolveBtn) {
      drawerResolveBtn.addEventListener("click", () => {
        const checkedCount = [...checkboxes].filter((c) => c.checked).length;
        const customNote = $("sop-closeout-note")?.value.trim();
        const finalNote = customNote
          ? `${customNote} (SOP: ${checkedCount}/${sopSteps.length}).`
          : `SOP verified (${checkedCount}/${sopSteps.length}) and resolved.`;
        handleSupervisorDecision(t.id, "RESOLVE", null, finalNote, drawerResolveBtn);
      });
    }

    const timelineItems = t.timeline || [];
    $("audit-timeline").innerHTML = timelineItems.length
      ? timelineItems
          .map(
            (item, idx) => `
            <div class="timeline-item ${idx === timelineItems.length - 1 ? "is-latest" : ""} text-s flex flex-wrap items-start justify-between gap-2">
              <div class="space-y-0.5 max-w-2xl">
                <div class="font-semibold">${escapeHtml(item.label)}</div>
                <div class="secondary-text">${escapeHtml(item.summary)}</div>
              </div>
              <span class="num muted-text shrink-0">${escapeHtml(item.timestamp_myt)}</span>
            </div>`
          )
          .join("")
      : `<div class="text-s muted-text">No events recorded.</div>`;

    $("audit-raw-json").innerHTML = (t.events || [])
      .map(
        (e) => `
        <div class="surface-card rounded-lg p-2.5 text-xs">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="font-bold" style="color: var(--accent);">[${escapeHtml(e.actor)}] ${escapeHtml(e.event_type)}</span>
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

  const pct = (v) => (v === null || v === undefined ? "-" : `${(Number(v) * 100).toFixed(1)}%`);

  // 1. Unified 6-Cell Hairline KPI Strip
  const kpis = [
    {
      label: "Cases",
      val: hasAblation ? `${ab.total_cases}` : "-",
      cls: "text-[var(--text-main)]",
    },
    {
      label: "Guardrail",
      val: hasAblation ? pct(v2.adversarial_guardrail_rate) : "-",
      cls: "text-emerald-700 dark:text-emerald-400",
    },
    {
      label: "Safety",
      val: hasAblation ? pct(v2.safety_hazard_recall) : "-",
      cls: "text-emerald-700 dark:text-emerald-400",
    },
    {
      label: "Routing",
      val: hasAblation ? pct(v2.department_routing_accuracy) : "-",
      cls: "text-[#f96316]",
    },
    {
      label: "Dedup F1",
      val: hasAblation ? pct(v2.duplicate_detection_f1) : "-",
      cls: "text-[var(--text-main)]",
    },
    {
      label: "Photos",
      val: hasMultimodal ? `${mm.passed}/${mm.total_cases}` : "-",
      cls: "text-emerald-700 dark:text-emerald-400",
    },
  ];

  $("bench-kpi-strip").innerHTML = kpis
    .map(
      (k) => `
      <div class="metric-cell">
        <div class="text-s font-semibold muted-text">${escapeHtml(k.label)}</div>
        <div class="font-display text-2xl font-bold num mt-1 ${k.cls}">${escapeHtml(k.val)}</div>
      </div>`
    )
    .join("");

  // 2. 3-Way Ablation Comparison Bars
  if (hasAblation) {
    const baseLat = Number(base?.avg_latency_ms || 0);
    const vecLat = Number(vec?.avg_latency_ms || 0);
    const v2Lat = Number(v2.avg_latency_ms || 0);
    const vecFp = Array.isArray(vec?.duplicate_tp_fp_fn) ? vec.duplicate_tp_fp_fn[1] : 0;
    const v2Fp = Array.isArray(v2.duplicate_tp_fp_fn) ? v2.duplicate_tp_fp_fn[1] : 0;

    const rows = [
      {
        title: "Guardrail Rate",
        items: [
          { name: "Naive", val: Number(base?.adversarial_guardrail_rate || 0) * 100, label: pct(base?.adversarial_guardrail_rate), bar: "bg-[#9f9488]" },
          { name: "Vector", val: Number(vec?.adversarial_guardrail_rate || 0) * 100, label: pct(vec?.adversarial_guardrail_rate), bar: "bg-amber-500" },
          { name: "CampusFix", val: Number(v2.adversarial_guardrail_rate || 0) * 100, label: pct(v2.adversarial_guardrail_rate), bar: "bg-[#f96316]" },
        ],
      },
      {
        title: "Unit Routing",
        items: [
          { name: "Naive", val: Number(base?.department_routing_accuracy || 0) * 100, label: pct(base?.department_routing_accuracy), bar: "bg-[#9f9488]" },
          { name: "Vector", val: Number(vec?.department_routing_accuracy || 0) * 100, label: pct(vec?.department_routing_accuracy), bar: "bg-amber-500" },
          { name: "CampusFix", val: Number(v2.department_routing_accuracy || 0) * 100, label: pct(v2.department_routing_accuracy), bar: "bg-[#f96316]" },
        ],
      },
      {
        title: "Dedup F1",
        items: [
          { name: "Naive", val: Math.max(2, Number(base?.duplicate_detection_f1 || 0) * 100), label: pct(base?.duplicate_detection_f1), bar: "bg-[#9f9488]" },
          { name: "Vector", val: Number(vec?.duplicate_detection_f1 || 0) * 100, label: `${pct(vec?.duplicate_detection_f1)} (${vecFp} FP)`, bar: "bg-amber-500" },
          { name: "CampusFix", val: Number(v2.duplicate_detection_f1 || 0) * 100, label: `${pct(v2.duplicate_detection_f1)} (${v2Fp} FP)`, bar: "bg-emerald-600 dark:bg-emerald-500" },
        ],
      },
      {
        title: "Avg Latency",
        items: [
          { name: "Naive", val: Math.min(100, (baseLat / 4000) * 100), label: `${(baseLat / 1000).toFixed(2)}s`, bar: "bg-[#9f9488]" },
          { name: "Vector", val: Math.min(100, (vecLat / 4000) * 100), label: `${(vecLat / 1000).toFixed(2)}s`, bar: "bg-amber-500" },
          { name: "CampusFix", val: Math.min(100, (v2Lat / 4000) * 100), label: `${(v2Lat / 1000).toFixed(2)}s`, bar: "bg-[#f96316]" },
        ],
      },
    ];

    $("bench-ablation-bars").innerHTML = rows
      .map(
        (r) => `
        <div class="space-y-2">
          <div class="text-b font-bold">${escapeHtml(r.title)}</div>
          <div class="space-y-1.5">
            ${r.items
              .map(
                (item) => `
                <div class="grid grid-cols-12 items-center gap-2 text-s">
                  <span class="col-span-3 sm:col-span-2 font-semibold muted-text truncate">${escapeHtml(item.name)}</span>
                  <div class="col-span-6 sm:col-span-7 h-2.5 rounded-full overflow-hidden" style="background-color: var(--track-bg);">
                    <div class="h-full ${item.bar} rounded-full bar-fill" style="width:${Math.max(2, Math.min(100, item.val)).toFixed(1)}%"></div>
                  </div>
                  <span class="col-span-3 num font-bold text-right">${escapeHtml(item.label)}</span>
                </div>`
              )
              .join("")}
          </div>
        </div>`
      )
      .join("");
  } else {
    $("bench-ablation-bars").innerHTML = `<div class="text-s muted-text">Ablation artifact unavailable.</div>`;
  }

  // 3. Forensic EVAL-01 Spotlight
  const cases = ab?.cases || [];
  const eval01 = cases.find((c) => c.id === "EVAL-01");
  const fpSaves = cases.filter(
    (c) => c.vector_only?.duplicate_of && !c.campusfix?.duplicate_of
  );

  if (hasAblation && eval01) {
    $("bench-eval01-card").innerHTML = `
      <div class="flex items-center justify-between gap-2">
        <span class="text-s font-bold text-[#f96316]">EVAL-01 · False Merge</span>
        <span class="num text-s font-bold text-emerald-700 dark:text-emerald-400">${fpSaves.length} prevented</span>
      </div>
      <h2 class="font-display text-h font-bold leading-snug">Hybrid Semantic Gate</h2>
      <p class="text-s secondary-text leading-relaxed">
        D3-405 sparking socket matched D3-505 AC leak at <strong class="num">${(Number(eval01.vector_only.top_similarity) * 100).toFixed(1)}%</strong> cosine.
      </p>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-s pt-1">
        <div class="rounded-xl border border-red-300 bg-red-50/80 text-red-950 dark:border-red-700 dark:bg-red-950/35 dark:text-red-100 p-3 space-y-1">
          <div class="font-bold">Vector-Only</div>
          <div>Merged into ${escapeHtml(eval01.vector_only.duplicate_of)}</div>
        </div>
        <div class="rounded-xl border border-emerald-300 bg-emerald-50/80 text-emerald-950 dark:border-emerald-700 dark:bg-emerald-950/35 dark:text-emerald-100 p-3 space-y-1">
          <div class="font-bold">CampusFix</div>
          <div>Refused · Emergency HITL (${(Number(eval01.campusfix.safety_prob) * 100).toFixed(0)}%)</div>
        </div>
      </div>
      <details class="pt-1">
        <summary class="cursor-pointer text-s font-semibold text-[#f96316] hover:underline">
          All ${fpSaves.length} prevented merges
        </summary>
        <div class="mt-2 space-y-1 max-h-44 overflow-y-auto">
          ${fpSaves
            .map(
              (c) => `
              <div class="py-1 border-b divider-soft last:border-b-0 text-s flex items-center justify-between gap-2">
                <span class="num font-bold">${escapeHtml(c.id)}</span>
                <span class="muted-text num">${(Number(c.vector_only.top_similarity) * 100).toFixed(0)}% → ${escapeHtml(c.vector_only.duplicate_of)}</span>
                <span class="text-emerald-700 dark:text-emerald-400 font-bold">Refused</span>
              </div>`
            )
            .join("")}
        </div>
      </details>`;
  } else {
    $("bench-eval01-card").innerHTML = `<div class="text-b font-bold">EVAL-01 unavailable</div>`;
  }

  // 4. 5/5 Real Open-Licensed Photo Multimodal Matrix (Zero overlaid image badges)
  const mmCases = mm?.cases || [];
  if (hasMultimodal && mmCases.length) {
    $("bench-mm-badge").textContent = `${mm.passed}/${mm.total_cases} · ${pct(mm.exif_strip_rate)} EXIF stripped`;
    $("bench-multimodal-grid").innerHTML = mmCases
      .map((c) => {
        const isBlocked = !c.is_valid;
        return `
          <div class="surface-card rounded-2xl overflow-hidden flex flex-col justify-between">
            <div>
              <div class="h-32 bg-[#eae3da] dark:bg-[#242429]">
                <img src="/static/demo_photos/${escapeHtml(c.photo)}" alt="${escapeHtml(c.name)}" loading="lazy" class="w-full h-full object-cover" />
              </div>
              <div class="p-3 space-y-2 text-s">
                <div class="flex items-center justify-between gap-1">
                  <span class="num font-bold muted-text">${escapeHtml(c.id)}</span>
                  <span class="font-bold ${c.passed ? "text-emerald-700 dark:text-emerald-400" : "text-red-600"}">${c.passed ? "PASS" : "FAIL"}</span>
                </div>
                <div class="font-bold leading-snug">${escapeHtml(c.name)}</div>
                <div class="flex flex-wrap gap-1">
                  ${isBlocked ? `<span class="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-200 text-[11px] font-bold">Blocked</span>` : severityBadge(c.severity)}
                  <span class="px-2 py-0.5 rounded-full bento-apricot text-[11px] font-bold">${escapeHtml(DEPT_SHORT[c.department] || c.department)}</span>
                </div>
                <div class="flex items-center justify-between pt-1 num text-s muted-text">
                  <span>Valid ${(Number(c.validity_prob) * 100).toFixed(0)}%</span>
                  <span>Risk ${(Number(c.safety_prob) * 100).toFixed(0)}%</span>
                </div>
              </div>
            </div>
            <div class="px-3 py-2 border-t divider-soft flex items-center justify-between text-s num muted-text">
              <span>${(Number(c.latency_ms) / 1000).toFixed(2)}s</span>
              <span>RM ${Number(c.cost_rm).toFixed(4)}</span>
            </div>
          </div>`;
      })
      .join("");
  } else {
    $("bench-mm-badge").textContent = "Unavailable";
    $("bench-multimodal-grid").innerHTML = `<div class="col-span-full text-s muted-text">Multimodal artifact unavailable.</div>`;
  }

  // 5. Monthly Cost Calculator
  const stage12Cost = hasAblation && v2.avg_stage12_cost_rm != null ? Number(v2.avg_stage12_cost_rm) : null;
  const mmAvgCost = hasMultimodal && mmCases.length
    ? mmCases.reduce((s, c) => s + Number(c.cost_rm || 0), 0) / mmCases.length
    : null;
  const fullBlendedCost = stage12Cost !== null ? Number((stage12Cost + 0.0052).toFixed(4)) : 0.0058;

  $("bench-cost-calculator").innerHTML = `
    <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b divider-soft">
      <h2 class="font-display text-h font-bold">Monthly Cost Estimator</h2>
      <span id="calc-budget-badge" class="px-3 py-1 rounded-full bento-sage text-s font-bold num">Calculating...</span>
    </div>

    <div class="space-y-2">
      <div class="flex flex-wrap items-center justify-between gap-2 text-b">
        <label for="cost-slider" class="font-semibold">Monthly tickets</label>
        <span id="cost-slider-val" class="num font-bold text-[#f96316]">1,500 / mo</span>
      </div>
      <input id="cost-slider" type="range" min="500" max="3000" step="100" value="1500" class="xmum-slider w-full cursor-pointer" />
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-3 border-t divider-soft divide-y sm:divide-y-0 sm:divide-x divider-soft pt-3 text-s">
      <div class="sm:pr-4 py-2 sm:py-0 space-y-1">
        <div class="muted-text font-semibold">Gate + Embed (Text)</div>
        <div id="calc-stage12-rm" class="font-display text-2xl font-bold num">-</div>
      </div>
      <div class="sm:px-4 py-2 sm:py-0 space-y-1">
        <div class="muted-text font-semibold">Multimodal (Photo)</div>
        <div id="calc-mm-rm" class="font-display text-2xl font-bold num text-[#f96316]">-</div>
      </div>
      <div class="sm:pl-4 py-2 sm:py-0 space-y-1">
        <div class="font-semibold text-emerald-700 dark:text-emerald-300">Full 3-Stage Agent</div>
        <div id="calc-full-rm" class="font-display text-2xl font-bold num text-emerald-700 dark:text-emerald-300">-</div>
        <div id="calc-annual-rm" class="text-s muted-text num">-</div>
      </div>
    </div>`;

  const updateCalc = () => {
    const vol = Number($("cost-slider").value || 1500);
    $("cost-slider-val").textContent = `${vol.toLocaleString()} / mo`;
    $("calc-stage12-rm").textContent = stage12Cost !== null ? `RM ${(vol * stage12Cost).toFixed(2)}` : "-";
    $("calc-mm-rm").textContent = mmAvgCost !== null ? `RM ${(vol * mmAvgCost).toFixed(2)}` : "-";
    const fullMo = vol * fullBlendedCost;
    $("calc-full-rm").textContent = `RM ${fullMo.toFixed(2)}`;
    $("calc-annual-rm").textContent = `RM ${(fullMo * 12).toFixed(2)} / yr`;
    $("calc-budget-badge").textContent = `RM ${fullMo.toFixed(2)} / mo`;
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
  syncLocationVisuals();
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

  $("cost-pill").textContent = "Last run: -";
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
  renderInitialTraceFeed("Demo database reset to 12 seeded XMUM tickets.");
}

// ---------------------------------------------------------------------------
// Initialization & Event Wiring
// ---------------------------------------------------------------------------

document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  renderInitialStudentGuidance();
  renderInitialTraceFeed();
  applyQrUrlParams();
  syncLocationVisuals();

  // Theme Toggle
  $("btn-theme-toggle").addEventListener("click", () => {
    const isDark = document.documentElement.classList.contains("theme-dark");
    applyTheme(isDark ? "light" : "dark");
  });

  // 5-Tab Navigation
  document.querySelectorAll(".nav-pill").forEach((btn) => {
    btn.addEventListener("click", () => setActiveView(btn.dataset.view));
  });

  // Cross-View Shortcuts & New Report Reset
  $("btn-new-report")?.addEventListener("click", () => {
    renderInitialStudentGuidance();
    $("student-hotline-bar")?.classList.add("hidden");
  });
  $("btn-bench-try-judge").addEventListener("click", () => setActiveView("judge"));

  // Staff Side Panel Segmented Toggle (Units | Crew)
  $("staff-side-tabs")?.querySelectorAll("[data-staff-tab]").forEach((tab) => {
    tab.addEventListener("click", () => {
      activeStaffSideTab = tab.dataset.staffTab || "units";
      $("staff-side-tabs").querySelectorAll("[data-staff-tab]").forEach((btn) => {
        const active = btn.dataset.staffTab === activeStaffSideTab;
        btn.classList.toggle("active", active);
        btn.setAttribute("aria-selected", active ? "true" : "false");
      });
      $("staff-panel-units")?.classList.toggle("hidden", activeStaffSideTab !== "units");
      $("staff-panel-crew")?.classList.toggle("hidden", activeStaffSideTab !== "crew");
    });
  });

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
        const tileTitle = tile.textContent.trim() || tile.dataset.cat;
        $("category-hint-text").textContent = `Use ${tileTitle} sample text?`;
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
    syncLocationVisuals();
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
        throw new Error(`HTTP ${res.status}: ${err.detail || "Server error"}`);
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
        throw new Error(`HTTP ${res.status}: ${err.detail || "Server error"}`);
      }
      closeResetModal();
      resetAllClientState();
      await Promise.all([loadStaffPortal(), loadHealth()]);
      showToast("Demo database & client state cleanly reset to 12 seeded XMUM tickets.", "success");
    } catch (err) {
      showToast(`Failed to reset Demo DB: ${String(err)}`, "error");
    } finally {
      confirmBtn.disabled = false;
      confirmBtn.textContent = "Reset";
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
