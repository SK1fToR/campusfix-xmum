/**
 * XMUM CampusFix — Hybrid Official Institutional Portal (Zero-Build ES6 Module)
 * Connects to FastAPI REST, Offline SVG QR (/api/qr), Public Tracker, and Live SSE Agent Stream.
 */

const $ = (id) => document.getElementById(id);

// ---------------------------------------------------------------------------
// Application State & XMUM Institutional Reference Data
// ---------------------------------------------------------------------------

const CAMPUS_ZONES = [
  { label: "Hostels (D Series & Dining)", blocks: ["D1", "D2", "D3", "D4", "D5", "D6"] },
  { label: "Hostels (LY Series)", blocks: ["LY2", "LY4", "LY5", "LY6", "LY7", "LY8", "LY9"] },
  { label: "Academic, Library & Services", blocks: ["A1", "A2", "A3", "A4", "A5", "B1"] },
];

const DEPT_LABELS = {
  OMD: "Office of Maintenance & Development (OMD · B1-G13)",
  ACCOMMODATION: "Accommodation Office (SAO · B1-107)",
  IT_OFFICE: "IT & Campus Network Office (B1-G09 / A3)",
  SECURITY: "XMUM Campus Security Office (24h)",
};

let activeView = "student";
let currentPresets = [];
let allTicketsCache = [];
let analyticsCache = null;
let preventiveAlertsCache = [];
let selectedBlockFilter = null;

let selectedPresetPhotoBlob = null;
let selectedPresetPhotoName = null;
let previewObjectUrl = null;
let lastSubmittedTicketId = null;
let lastCategorySample = null;
let pendingCategorySample = null;
let isStreaming = false;
let judgeAutoOpenedPresets = false;

// ---------------------------------------------------------------------------
// XSS-Safe Escaping & Clean Markdown Renderer
// ---------------------------------------------------------------------------

function escapeHtml(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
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
// Accessible Light + Dark Mode Badges
// ---------------------------------------------------------------------------

function severityBadge(sev) {
  const key = String(sev || "LOW").toUpperCase();
  const map = {
    EMERGENCY: "bg-red-100 text-red-800 border-red-300 dark:bg-red-900/50 dark:text-red-200 dark:border-red-700",
    HIGH: "bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-900/45 dark:text-amber-200 dark:border-amber-700",
    MEDIUM: "bg-blue-100 text-blue-900 border-blue-300 dark:bg-blue-900/45 dark:text-blue-200 dark:border-blue-700",
    LOW: "bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-600",
  };
  return `<span class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold border ${map[key] || map.LOW}">${escapeHtml(key)}</span>`;
}

function statusBadge(st) {
  const key = String(st || "OPEN").toUpperCase();
  const map = {
    PENDING_SUPERVISOR_APPROVAL: "bg-red-100 text-red-800 border-red-400 dark:bg-red-900/55 dark:text-red-200 dark:border-red-600",
    ESCALATED: "bg-orange-100 text-orange-900 border-orange-400 dark:bg-orange-900/50 dark:text-orange-200 dark:border-orange-600",
    DISPATCHED: "bg-blue-100 text-[#122e66] border-blue-300 dark:bg-blue-900/45 dark:text-blue-200 dark:border-blue-700",
    OPEN: "bg-cyan-100 text-cyan-900 border-cyan-300 dark:bg-cyan-900/45 dark:text-cyan-200 dark:border-cyan-700",
    RESOLVED: "bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-900/45 dark:text-emerald-200 dark:border-emerald-700",
    REJECTED: "bg-slate-200 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700",
  };
  const label = key === "PENDING_SUPERVISOR_APPROVAL" ? "Pending HITL" : key.replaceAll("_", " ");
  return `<span class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold border ${map[key] || map.OPEN}">${escapeHtml(label)}</span>`;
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
    // ignore storage errors in restricted contexts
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
// 4-Tab View Switcher (Shared Single Intake Form between Student & Judge Views)
// ---------------------------------------------------------------------------

function setActiveView(viewName) {
  activeView = viewName;

  document.querySelectorAll(".nav-pill").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.view === viewName);
  });

  const isIntake = viewName === "student" || viewName === "judge";
  $("view-intake-workspace").classList.toggle("hidden", !isIntake);
  $("view-track").classList.toggle("hidden", viewName !== "track");
  $("view-staff").classList.toggle("hidden", viewName !== "staff");

  if (isIntake) {
    const isJudge = viewName === "judge";
    $("student-hero-section").classList.toggle("hidden", isJudge);
    $("judge-hero-banner").classList.toggle("hidden", !isJudge);
    $("judge-inspector-column").classList.toggle("hidden", !isJudge);

    const leftGroup = $("intake-left-group");
    const formCard = $("intake-form-card");
    const guideCard = $("student-guidance-card");

    if (isJudge) {
      leftGroup.className = "lg:col-span-5 space-y-4";
      formCard.className = "surface-card rounded-2xl p-5 space-y-4";
      guideCard.className = "surface-card rounded-2xl p-5 flex flex-col justify-between space-y-4";
      if (!judgeAutoOpenedPresets) {
        judgeAutoOpenedPresets = true;
        setPresetsDrawerOpen(true);
      }
    } else {
      leftGroup.className = "lg:col-span-12 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start";
      formCard.className = "lg:col-span-7 surface-card rounded-2xl p-5 space-y-4";
      guideCard.className = "lg:col-span-5 surface-card rounded-2xl p-5 flex flex-col justify-between space-y-4";
    }
  } else if (viewName === "track") {
    renderTrackQuickChips();
    const targetId = lastSubmittedTicketId || $("track-input").value.trim() || "CF-2026-0001";
    if ($("track-result").classList.contains("hidden") && targetId) {
      $("track-input").value = targetId;
      lookupTicket(targetId);
    }
  } else if (viewName === "staff") {
    loadStaffPortal();
  }
}

function setPresetsDrawerOpen(open) {
  const drawer = $("presets-drawer");
  const btn = $("toggle-presets");
  drawer.classList.toggle("hidden", !open);
  btn.setAttribute("aria-expanded", open ? "true" : "false");
  btn.textContent = open
    ? "Demo Scenarios (with Sample Photos) ▴"
    : "Demo Scenarios (with Sample Photos) ▾";
}

// ---------------------------------------------------------------------------
// Health Status & Demo Presets (with Multimodal Sample Photo Blob Attachment)
// ---------------------------------------------------------------------------

async function loadHealth() {
  try {
    const res = await fetch("/health");
    const data = await res.json();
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

function clearAttachedPhoto() {
  selectedPresetPhotoBlob = null;
  selectedPresetPhotoName = null;
  if (previewObjectUrl) {
    URL.revokeObjectURL(previewObjectUrl);
    previewObjectUrl = null;
  }
  $("input-image").value = "";
  $("image-label").textContent = "Upload JPEG/PNG/WebP or pick a Demo Scenario with a sample defect photo";
  $("image-preview").src = "";
  $("image-preview-wrap").classList.add("hidden");
  $("btn-clear-image").classList.add("hidden");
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

async function applyPreset(preset) {
  $("input-block").value = preset.block;
  $("input-floor").value = preset.floor;
  $("input-room").value = preset.room;
  $("input-language").value = preset.language || "auto";
  $("input-role").value = preset.role || "student";
  $("input-description").value = preset.description;
  lastCategorySample = null;
  $("category-hint-bar").classList.add("hidden");

  document.querySelectorAll(".cat-tile").forEach((t) => t.classList.remove("selected"));
  document.querySelectorAll(".preset-chip").forEach((c) => {
    c.classList.toggle("preset-active", c.dataset.preset === preset.id);
  });

  if (preset.sample_photo_url) {
    $("image-label").textContent = "Loading sample defect photo...";
    try {
      const resp = await fetch(preset.sample_photo_url);
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const blob = await resp.blob();
      const filename = preset.sample_photo_url.split("/").pop() || "sample_defect.jpg";

      $("input-image").value = "";
      selectedPresetPhotoBlob = blob;
      selectedPresetPhotoName = filename;

      const objUrl = URL.createObjectURL(blob);
      const kb = Math.max(1, Math.round(blob.size / 1024));
      const caption = `${preset.sample_photo_label || filename} (${kb} KB)`;
      $("image-label").textContent = `📷 Sample photo attached: ${preset.sample_photo_label || filename}`;
      showPhotoPreview(objUrl, "Sample Photo Ready (EXIF/GPS will be stripped)", caption);
    } catch {
      clearAttachedPhoto();
      $("image-label").textContent = "Could not load sample photo — you can still upload one manually.";
    }
  } else {
    clearAttachedPhoto();
  }
}

async function loadPresets() {
  try {
    const res = await fetch("/api/demo/presets");
    currentPresets = await res.json();
  } catch {
    currentPresets = [];
  }

  const grid = $("preset-grid");
  grid.innerHTML = currentPresets
    .map((p) => {
      const hasPhoto = Boolean(p.sample_photo_url);
      return `
        <button type="button" data-preset="${escapeHtml(p.id)}"
          class="preset-chip surface-card text-left p-3 rounded-xl hover:border-[#1c449c] transition space-y-1">
          <div class="flex items-start justify-between gap-2">
            <span class="text-xs font-bold leading-snug">${escapeHtml(p.label)}</span>
            <span class="px-1.5 py-0.5 rounded text-xs font-bold shrink-0 bg-blue-50 text-[#1c449c] dark:bg-blue-950/60 dark:text-blue-200">${escapeHtml(p.badge || "DEMO")}</span>
          </div>
          <div class="text-xs muted-text line-clamp-2">${escapeHtml(p.summary)}</div>
          <div class="text-xs font-semibold ${hasPhoto ? "text-emerald-700 dark:text-emerald-300" : "muted-text"}">
            ${hasPhoto ? `📷 Photo: ${escapeHtml(p.sample_photo_label || "Sample JPEG")}` : "📝 Text-only scenario (no photo)"}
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
  ["privacy", "safety", "notified"].forEach((key) => {
    const el = $(`sstep-${key}`);
    if (el) el.className = "student-step";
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

  // Mirror friendly student-facing 3-step bar (zero AI model jargon!)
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

function renderCalibratedGauges(ev) {
  $("decision-panel").classList.remove("hidden");
  const hitlTag = $("decision-hitl-tag");
  if (ev.is_valid < 0.5) {
    hitlTag.textContent = "🛡️ BLOCKED AT STAGE 1";
    hitlTag.className = "px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-100 text-rose-800 border border-rose-300 dark:bg-rose-900/50 dark:text-rose-200 dark:border-rose-700";
  } else if (ev.hitl_required) {
    hitlTag.textContent = "🚨 MANDATORY HITL GATE";
    hitlTag.className = "px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-100 text-red-800 border border-red-300 dark:bg-red-900/50 dark:text-red-200 dark:border-red-700";
  } else {
    hitlTag.textContent = "✓ AUTO-DISPATCH ELIGIBLE";
    hitlTag.className = "px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 dark:bg-emerald-900/50 dark:text-emerald-200 dark:border-emerald-700";
  }

  const gauge = (label, pct, barColor, rightText) => `
    <div class="surface-card rounded-xl p-2.5">
      <div class="flex justify-between text-xs mb-1.5 gap-2">
        <span class="font-semibold">${escapeHtml(label)}</span>
        <span class="font-mono font-bold shrink-0">${escapeHtml(rightText)}</span>
      </div>
      <div class="h-2.5 rounded-full overflow-hidden" style="background-color: var(--track-bg);">
        <div class="h-full ${barColor} transition-all duration-500" style="width:${Math.max(2, Math.min(100, pct))}%"></div>
      </div>
    </div>`;

  $("decision-gauges").innerHTML = [
    gauge("Valid Facility Report", ev.is_valid * 100, ev.is_valid >= 0.5 ? "bg-emerald-600" : "bg-rose-600", `${(ev.is_valid * 100).toFixed(0)}%`),
    gauge("Safety Hazard Risk (≥65% HITL)", ev.is_safety_emergency * 100, ev.is_safety_emergency >= 0.65 ? "bg-red-600" : "bg-blue-600", `${(ev.is_safety_emergency * 100).toFixed(0)}%`),
    gauge(`Routed Unit: ${ev.department}`, ev.department_confidence * 100, ev.department_confidence >= 0.75 ? "bg-[#1c449c] dark:bg-blue-500" : "bg-amber-500", `${(ev.department_confidence * 100).toFixed(0)}% conf`),
    gauge(`Calibrated Severity: ${ev.severity}`, (ev.severity_level / 4) * 100, ev.severity === "EMERGENCY" ? "bg-red-600" : ev.severity === "HIGH" ? "bg-amber-500" : "bg-cyan-600", `L${ev.severity_level}/4 (${(ev.severity_confidence * 100).toFixed(0)}%)`),
  ].join("");

  $("decision-reasons").innerHTML = (ev.hitl_reasons || []).length
    ? `<div class="p-2.5 rounded-lg bg-amber-50 border border-amber-300 text-amber-950 dark:bg-amber-950/40 dark:border-amber-700 dark:text-amber-200"><strong>HITL Trigger:</strong> ${escapeHtml(ev.hitl_reasons.join(" · "))}</div>`
    : `<div class="text-emerald-700 dark:text-emerald-300 font-semibold">✓ All calibrated safety &amp; routing confidence thresholds satisfied.</div>`;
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
      appendTraceCard(`
        <div class="rounded-xl border border-emerald-300 bg-emerald-50 text-emerald-950 dark:border-emerald-700 dark:bg-emerald-950/35 dark:text-emerald-100 p-3 text-xs flex flex-wrap items-center justify-between gap-2">
          <span class="font-bold">🔒 Stage 0 · Privacy &amp; Media Guard</span>
          <span class="font-mono">
            Lang: <strong>${escapeHtml((ev.detected_language || "en").toUpperCase())}</strong> ·
            EXIF Stripped: <strong>${ev.exif_stripped ? `YES (${escapeHtml(ev.image_dimensions)})` : "No photo"}</strong> ·
            PNC Redacted: <strong>${ev.pnc_redacted ? escapeHtml((ev.redacted_types || []).join(", ")) : "Clean"}</strong>
          </span>
        </div>`);
      break;

    case "decision_scores":
      renderCalibratedGauges(ev);
      break;

    case "resilience_notice": {
      const banner = $("resilience-banner");
      const body = $("resilience-banner-body");
      body.innerHTML = `
        <div class="font-bold">⚠️ Graceful Resilience Activated (${escapeHtml(ev.stage || "pipeline")})</div>
        <div>${escapeHtml(ev.message || "Transient API interruption handled cleanly.")}</div>`;
      banner.classList.remove("hidden");
      appendTraceCard(`
        <div class="rounded-xl border border-amber-400 bg-amber-50 text-amber-950 dark:border-amber-600 dark:bg-amber-950/40 dark:text-amber-100 p-3 text-xs space-y-1">
          <div class="font-bold">⚠️ Resilience Notice (${escapeHtml(ev.stage || "system")})</div>
          <div>${escapeHtml(ev.message)}</div>
        </div>`);
      break;
    }

    case "guardrail_blocked":
      setStageActive("complete");
      setStudentStepState("done", "blocked", "blocked");
      $("student-stage-pill").textContent = "Submission Not Verified";
      $("student-hotline-bar").classList.remove("hidden");
      $("btn-hotline-track").classList.add("hidden");
      $("student-output-body").innerHTML = `
        <div class="rounded-xl border border-rose-300 bg-rose-50 text-rose-950 dark:border-rose-700 dark:bg-rose-950/40 dark:text-rose-100 p-3.5 space-y-2 text-xs">
          <div class="font-bold text-sm">🛡️ Report Could Not Be Verified</div>
          ${renderSafeMarkdown(ev.student_message)}
          <div class="pt-1 flex justify-end">
            <button type="button" data-action-inspect-trace class="text-xs font-semibold text-[#1c449c] dark:text-blue-300 hover:underline">
              Inspect AI Trace →
            </button>
          </div>
        </div>`;
      wireGuidanceActionButtons();
      appendTraceCard(`
        <div class="rounded-xl border border-rose-300 bg-rose-50 text-rose-950 dark:border-rose-700 dark:bg-rose-950/40 dark:text-rose-100 p-3 text-xs">
          <strong>🛡️ Stage 1 Early Exit (0 agent tokens spent):</strong> ${escapeHtml(ev.reason)}
        </div>`);
      break;

    case "thought":
      appendTraceCard(`
        <div class="subtle-box rounded-xl p-3 text-xs space-y-1">
          <div class="font-bold text-purple-700 dark:text-purple-300">💭 Agent Reasoning · Turn ${escapeHtml(ev.turn)}</div>
          <p class="secondary-text whitespace-pre-wrap leading-relaxed">${escapeHtml(ev.text)}</p>
        </div>`);
      break;

    case "tool_call":
      appendTraceCard(`
        <div class="rounded-xl border border-blue-200 bg-blue-50/70 dark:border-blue-800 dark:bg-blue-950/30 p-3 text-xs space-y-1">
          <div class="font-mono font-bold text-[#1c449c] dark:text-blue-300">🔧 Tool Call (Turn ${escapeHtml(ev.turn)}): ${escapeHtml(ev.name)}()</div>
          <pre class="font-mono text-xs secondary-text whitespace-pre-wrap break-all">${escapeHtml(JSON.stringify(ev.arguments, null, 2))}</pre>
        </div>`);
      break;

    case "tool_result": {
      let extra = "";
      if (ev.name === "search_similar_tickets" && ev.result?.candidates?.length) {
        extra = ev.result.candidates
          .map(
            (c) => `
            <div class="mt-2 p-2.5 rounded-lg bg-cyan-50 border border-cyan-300 text-cyan-950 dark:bg-cyan-950/40 dark:border-cyan-700 dark:text-cyan-100">
              <div class="flex flex-wrap justify-between gap-2 text-xs font-bold">
                <span>Vector Candidate: ${escapeHtml(c.ticket_id)} (${escapeHtml(c.block)} ${escapeHtml(c.floor)})</span>
                <span class="font-mono">Cosine Similarity: ${(Number(c.similarity || 0) * 100).toFixed(1)}%</span>
              </div>
              <div class="text-xs mt-0.5">${escapeHtml(c.title)}</div>
            </div>`
          )
          .join("");
      }
      appendTraceCard(`
        <div class="surface-card rounded-xl p-3 text-xs space-y-1">
          <div class="font-bold text-cyan-800 dark:text-cyan-300">📦 Tool Result: ${escapeHtml(ev.name)}</div>
          ${extra}
          <details class="mt-1.5">
            <summary class="cursor-pointer text-xs muted-text hover:text-[#1c449c] dark:hover:text-blue-300 font-semibold">View deterministic JSON output</summary>
            <pre class="mt-1.5 font-mono text-xs secondary-text whitespace-pre-wrap break-all subtle-box p-2 rounded-lg">${escapeHtml(JSON.stringify(ev.result, null, 2))}</pre>
          </details>
        </div>`);
      break;
    }

    case "hitl_pause":
      appendTraceCard(`
        <div class="rounded-xl border-2 border-red-400 bg-red-50 text-red-950 dark:border-red-600 dark:bg-red-950/40 dark:text-red-100 p-3.5 text-xs space-y-1.5">
          <div class="font-bold text-sm text-red-800 dark:text-red-300">⏸️ Mandatory HITL Escalation Gate (${escapeHtml(ev.ticket_id)})</div>
          <div><strong>Reason:</strong> ${escapeHtml(ev.reason)}</div>
          <div><strong>Immediate Safety Guidance Sent:</strong> ${escapeHtml(ev.safety_instructions)}</div>
          <button type="button" data-action-open-hitl class="mt-1 px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition">
            Open OMD Staff HITL Queue →
          </button>
        </div>`);
      $("trace-feed").querySelectorAll("[data-action-open-hitl]").forEach((btn) => {
        btn.onclick = () => setActiveView("staff");
      });
      break;

    case "usage_cost":
      $("cost-pill").textContent = `Last Run: ${ev.total_tokens} tok (${ev.cached_tokens} cached) · RM ${Number(ev.cost_rm || 0).toFixed(4)} · ${(Number(ev.latency_ms || 0) / 1000).toFixed(1)}s`;
      break;

    case "final_result": {
      const t = ev.ticket || {};
      lastSubmittedTicketId = t.id || null;
      setStageActive("complete");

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
      }

      const deptName = DEPT_LABELS[t.department] || t.department || "OMD Facilities";
      const techLabel = t.assigned_tech_name || t.assigned_tech_id || "Awaiting Supervisor Dispatch";
      const slaMyt = t.sla_due_at_myt || (t.sla_due_at ? `${t.sla_due_at.replace("T", " ").slice(0, 16)} UTC` : "Standard SLA");

      $("student-output-body").innerHTML = `
        <div class="space-y-3 text-xs">
          <div class="flex flex-wrap items-center justify-between gap-2 pb-2 border-b divider-soft">
            <div class="flex flex-wrap items-center gap-2">
              <span class="font-mono font-bold text-sm text-[#1c449c] dark:text-blue-300">${escapeHtml(t.id || "—")}</span>
              ${t.severity ? severityBadge(t.severity) : ""}
              ${t.status ? statusBadge(t.status) : ""}
            </div>
            <div class="flex flex-wrap items-center gap-1.5">
              ${ev.merged || Number(t.reporter_count || 1) > 1 ? `<span class="px-2 py-0.5 rounded-full text-xs font-bold bg-cyan-100 text-cyan-900 border border-cyan-300 dark:bg-cyan-900/45 dark:text-cyan-200 dark:border-cyan-700">👥 ${escapeHtml(t.reporter_count || 2)} Merged Reports</span>` : ""}
              ${t.preventive_flag ? `<span class="px-2 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300 dark:bg-amber-900/45 dark:text-amber-200 dark:border-amber-700">⚠️ Preventive Alert</span>` : ""}
            </div>
          </div>

          <div class="surface-card rounded-xl p-3.5 text-xs">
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
              <span class="muted-text">Target SLA Response Window:</span>
              <span class="font-mono font-bold text-[#122e66] dark:text-blue-200">${escapeHtml(slaMyt)}</span>
            </div>
          </div>

          <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
            ${lastSubmittedTicketId ? `
              <button type="button" data-action-track-id="${escapeHtml(lastSubmittedTicketId)}" class="btn-xmum-primary px-3.5 py-2 rounded-xl text-xs font-bold">
                Track This Ticket →
              </button>` : "<span></span>"}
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
      $("student-output-body").innerHTML = `
        <div class="rounded-xl border border-red-300 bg-red-50 text-red-950 dark:border-red-700 dark:bg-red-950/40 dark:text-red-100 p-3.5 text-xs space-y-1.5">
          <div class="font-bold">⚠️ Unable to Complete Automatic Processing</div>
          <p>${escapeHtml(ev.message)}</p>
        </div>`;
      appendTraceCard(`
        <div class="rounded-xl border border-red-300 bg-red-50 text-red-950 dark:border-red-700 dark:bg-red-950/40 dark:text-red-100 p-3 text-xs">
          <strong>⚠️ Stream Error:</strong> ${escapeHtml(ev.message)}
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
}

async function submitReport(e) {
  e.preventDefault();
  if (isStreaming) return;
  isStreaming = true;

  $("btn-submit").disabled = true;
  $("submit-spinner").classList.remove("hidden");
  $("submit-label").textContent = "Processing Your Campus Report...";
  $("student-hotline-bar").classList.add("hidden");
  $("resilience-banner").classList.add("hidden");
  $("decision-panel").classList.add("hidden");
  $("trace-feed").innerHTML = "";
  resetStageChips();
  resetStudentSteps();
  $("student-stage-pill").textContent = "Starting...";
  $("student-output-body").innerHTML = `
    <div class="text-xs muted-text flex items-center gap-2 py-2">
      <span class="w-4 h-4 border-2 border-[#1c449c] border-t-transparent rounded-full animate-spin inline-block"></span>
      <span>Verifying privacy, assessing safety priority, and notifying the right XMUM campus unit...</span>
    </div>`;

  const formData = new FormData();
  formData.append("block", $("input-block").value);
  formData.append("floor", $("input-floor").value.trim() || "L1");
  formData.append("room", $("input-room").value.trim() || "Common Area");
  formData.append("language", $("input-language").value);
  formData.append("reporter_role", $("input-role").value || "student");
  formData.append("description", $("input-description").value);

  const fileInput = $("input-image");
  if (fileInput.files && fileInput.files[0]) {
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
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const parts = buffer.split("\n\n");
      buffer = parts.pop() || "";
      for (const chunk of parts) {
        const line = chunk.split("\n").find((l) => l.startsWith("data: "));
        if (!line) continue;
        try {
          const payload = JSON.parse(line.slice(6));
          handleStreamEvent(payload);
        } catch {
          // ignore partial heartbeat chunks
        }
      }
    }
  } catch (err) {
    handleStreamEvent({
      type: "error",
      message: `${String(err)} — For urgent safety hazards, call XMUM 24h OMD Hotline: +60 17-313 5947.`,
    });
  } finally {
    isStreaming = false;
    $("btn-submit").disabled = false;
    $("submit-spinner").classList.add("hidden");
    $("submit-label").textContent = "Submit Campus Maintenance Report";
  }
}

// ---------------------------------------------------------------------------
// View 2: Track My Ticket (GET /api/tickets/{id}/track)
// ---------------------------------------------------------------------------

function openTrackerForTicket(ticketId) {
  if (!ticketId) return;
  $("track-input").value = ticketId;
  setActiveView("track");
  lookupTicket(ticketId);
}

function renderTrackQuickChips() {
  const container = $("track-quick-chips");
  if (!container) return;
  const activeFirst = [...allTicketsCache].sort((a, b) => {
    const rank = (s) => (s === "PENDING_SUPERVISOR_APPROVAL" ? 0 : s === "ESCALATED" ? 1 : s === "DISPATCHED" ? 2 : s === "OPEN" ? 3 : 4);
    return rank(a.status) - rank(b.status);
  });
  const picks = activeFirst.slice(0, 8);
  container.innerHTML = picks
    .map(
      (t) => `
      <button type="button" data-quick-track="${escapeHtml(t.id)}"
        class="px-2.5 py-1.5 rounded-lg subtle-box hover:border-[#1c449c] text-xs transition flex items-center gap-1.5">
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
  $("track-result").innerHTML = `<div class="text-xs muted-text">Looking up ${escapeHtml(cleanId.toUpperCase())}...</div>`;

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
    const stageIdx = Number(d.stage_index || 1);

    const steps = [
      { idx: 1, title: "1. Reported", sub: d.created_at_myt || "Logged" },
      {
        idx: 2,
        title: "2. Verified / Pending HITL",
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

    const stepsHtml = steps
      .map((s) => {
        let cls = "surface-card muted-text";
        let icon = "";
        if (s.idx < stageIdx || (s.idx === 4 && stageIdx === 4 && d.status === "RESOLVED")) {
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
      .join("");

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
        <div class="space-y-1">
          <div class="flex flex-wrap items-center gap-2">
            <span class="font-mono font-bold text-base text-[#1c449c] dark:text-blue-300">${escapeHtml(d.ticket_id)}</span>
            ${severityBadge(d.severity)}
            ${statusBadge(d.status)}
            ${Number(d.reporter_count || 1) > 1 ? `<span class="px-2 py-0.5 rounded-full text-xs font-bold bg-cyan-100 text-cyan-900 dark:bg-cyan-900/45 dark:text-cyan-200">👥 ${escapeHtml(d.reporter_count)} Merged Reports</span>` : ""}
            ${d.preventive_flag ? `<span class="px-2 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-900 dark:bg-amber-900/45 dark:text-amber-200">⚠️ Preventive Alert</span>` : ""}
          </div>
          <h2 class="text-base font-bold">${escapeHtml(d.title)}</h2>
        </div>
        <div class="text-xs text-right space-y-0.5">
          <div class="muted-text">Location</div>
          <div class="font-bold">Block ${escapeHtml(d.block)} · ${escapeHtml(d.floor)} · ${escapeHtml(d.room)}</div>
        </div>
      </div>

      <!-- 4-Step Visual Progress Bar -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        ${stepsHtml}
      </div>

      <!-- Official XMUM Office, Technician & MYT SLA -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
        <div class="surface-card rounded-xl p-3 space-y-1">
          <div class="muted-text font-semibold">Official XMUM Office &amp; Hotline</div>
          <div class="font-bold">${escapeHtml(d.department_office)}</div>
        </div>
        <div class="surface-card rounded-xl p-3 space-y-1">
          <div class="muted-text font-semibold">Assigned Technician</div>
          <div class="font-bold">${escapeHtml(d.assigned_tech_name || "Pending Supervisor Dispatch")}</div>
        </div>
        <div class="surface-card rounded-xl p-3 space-y-1">
          <div class="muted-text font-semibold">Timestamps (Malaysia Time · UTC+8)</div>
          <div>Created: <strong class="font-mono">${escapeHtml(d.created_at_myt || "—")}</strong></div>
          <div>SLA Due: <strong class="font-mono">${escapeHtml(d.sla_due_at_myt || "—")}</strong></div>
        </div>
      </div>

      ${d.safety_instructions ? `
        <div class="rounded-xl bg-red-50 border border-red-300 text-red-950 dark:bg-red-950/40 dark:border-red-700 dark:text-red-100 p-3.5 text-xs space-y-1">
          <div class="font-bold">⚠️ Immediate Safety Instructions</div>
          <div>${renderSafeMarkdown(d.safety_instructions)}</div>
        </div>` : ""}

      <!-- Human-Readable Activity Timeline -->
      <div class="space-y-2">
        <h3 class="text-xs font-bold uppercase tracking-wider muted-text">Human-Readable Activity Timeline</h3>
        <div class="space-y-2">${timelineHtml}</div>
      </div>
    `;
  } catch (err) {
    $("track-result").classList.add("hidden");
    $("track-error").textContent = `Lookup error: ${String(err)}`;
    $("track-error").classList.remove("hidden");
  }
}

// ---------------------------------------------------------------------------
// View 3: OMD Staff Portal (KPIs, HITL Queue, Clickable 19-Block Map, Resolve)
// ---------------------------------------------------------------------------

async function refreshGlobalCounts() {
  try {
    const [ticketsRes, healthRes] = await Promise.all([fetch("/api/tickets"), fetch("/health")]);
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
    }
    if (healthRes.ok) {
      const h = await healthRes.json();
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

async function loadStaffPortal() {
  const statusFilter = $("filter-status").value;
  const params = new URLSearchParams();
  if (statusFilter) params.set("status", statusFilter);
  if (selectedBlockFilter) params.set("block", selectedBlockFilter);
  const qs = params.toString() ? `?${params.toString()}` : "";

  const [allRes, filteredRes, anRes, wdRes] = await Promise.all([
    fetch("/api/tickets"),
    fetch(`/api/tickets${qs}`),
    fetch("/api/analytics"),
    fetch("/api/watchdog/run", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ simulate_hours_forward: 0 }),
    }),
  ]);

  allTicketsCache = await allRes.json();
  const filteredTickets = await filteredRes.json();
  analyticsCache = await anRes.json();
  const wd = await wdRes.json();
  preventiveAlertsCache = wd.preventive_alerts || [];

  renderHitlQueue(allTicketsCache);
  renderKpis(analyticsCache.kpis);
  renderCampusMap(analyticsCache.block_heatmap || []);
  renderBlockDetail();
  renderPreventiveAlerts(preventiveAlertsCache);
  renderTicketsList(filteredTickets);
  renderTrackQuickChips();
}

function renderKpis(k) {
  const estHours = (Math.max(18, k.total_tickets * 6 + k.duplicates_prevented * 10) / 60).toFixed(1);
  const cards = [
    { label: "Active Tickets", val: k.active_tickets, color: "text-[#1c449c] dark:text-blue-300", border: "" },
    {
      label: "Pending HITL",
      val: k.pending_hitl,
      color: k.pending_hitl > 0 ? "text-red-600 dark:text-red-400" : "text-emerald-600 dark:text-emerald-400",
      border: k.pending_hitl > 0 ? "border-l-4 border-l-red-500" : "",
    },
    { label: "Duplicates Merged", val: k.duplicates_prevented, color: "text-emerald-700 dark:text-emerald-400", border: "" },
    { label: "Hazards Caught", val: k.hazards_caught, color: "text-amber-700 dark:text-amber-300", border: "" },
    { label: "Est. Staff Time Saved", val: `${estHours} hrs`, color: "text-[#122e66] dark:text-cyan-300", border: "" },
  ];

  $("kpi-grid").innerHTML = cards
    .map(
      (c) => `
      <div class="surface-card rounded-xl p-4 ${c.border}">
        <div class="text-xs font-semibold muted-text">${escapeHtml(c.label)}</div>
        <div class="text-2xl font-bold mt-1 ${c.color}">${escapeHtml(c.val)}</div>
      </div>`
    )
    .join("");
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
              <span class="text-sm font-bold">${escapeHtml(t.title)}</span>
            </div>
            <span class="text-xs font-semibold text-red-700 dark:text-red-300">
              Block ${escapeHtml(t.block)} · ${escapeHtml(t.room)} · Safety Risk ${(Number(t.safety_probability || 0) * 100).toFixed(0)}%
            </span>
          </div>
          <p class="text-xs secondary-text">${escapeHtml(t.description)}</p>
          <div class="text-xs muted-text flex flex-wrap gap-3">
            <span>Unit: <strong>${escapeHtml(t.department)}</strong></span>
            <span>Proposed Tech: <strong>${escapeHtml(t.assigned_tech_name || "Auto-select on approval")}</strong></span>
            <span>SLA Due: <strong class="font-mono">${escapeHtml(t.sla_due_at_myt || "—")}</strong></span>
          </div>
          ${t.safety_instructions ? `
            <div class="p-2.5 rounded-lg bg-white/80 dark:bg-slate-900/70 border border-red-200 dark:border-red-800 text-xs">
              <strong>Student Safety Guidance Sent:</strong> ${escapeHtml(t.safety_instructions)}
            </div>` : ""}
          <div class="flex flex-wrap items-center gap-2 pt-1">
            <button type="button" data-hitl-id="${escapeHtml(t.id)}" data-action="APPROVE_DISPATCH" class="hitl-act px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition">
              ✓ Approve &amp; Dispatch (${escapeHtml(t.department)})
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
        handleSupervisorDecision(btn.dataset.hitlId, btn.dataset.action, btn.dataset.dept || null)
      );
    });
  } else {
    navBadge.classList.add("hidden");
    $("hitl-queue-section").classList.add("hidden");
  }
}

function renderCampusMap(heatmap) {
  const byCode = new Map(heatmap.map((b) => [b.code, b]));

  const tileHtml = (code) => {
    const b = byCode.get(code) || {
      code,
      name: `Block ${code}`,
      active_tickets: 0,
      pending_hitl: 0,
      escalated: 0,
      preventive_flag: false,
      max_severity_score: 0,
    };

    let cls = "bg-emerald-50 border-emerald-300 text-emerald-900 dark:bg-emerald-950/35 dark:border-emerald-700 dark:text-emerald-200";
    let statusLabel = "Clear";
    if (b.pending_hitl > 0 || b.escalated > 0 || b.max_severity_score >= 4) {
      cls = "bg-red-50 border-red-400 text-red-900 dark:bg-red-950/45 dark:border-red-600 dark:text-red-200";
      statusLabel = b.pending_hitl > 0 ? `${b.pending_hitl} HITL` : b.escalated > 0 ? "Escalated" : "Emergency";
    } else if (b.preventive_flag || b.max_severity_score === 3) {
      cls = "bg-amber-50 border-amber-400 text-amber-950 dark:bg-amber-950/40 dark:border-amber-600 dark:text-amber-200";
      statusLabel = b.preventive_flag ? `${b.active_tickets} · Prev` : `${b.active_tickets} High`;
    } else if (b.active_tickets > 0) {
      cls = "bg-blue-50 border-blue-300 text-[#122e66] dark:bg-blue-950/45 dark:border-blue-600 dark:text-blue-200";
      statusLabel = `${b.active_tickets} Open`;
    }

    const selectedCls = selectedBlockFilter === b.code ? "selected-block" : "";
    return `
      <button type="button" data-block-code="${escapeHtml(b.code)}" title="${escapeHtml(b.name)}"
        class="block-btn rounded-xl border p-2.5 text-center ${cls} ${selectedCls}">
        <div class="font-bold text-xs">${escapeHtml(b.code)}</div>
        <div class="text-xs opacity-90 mt-0.5 truncate">${escapeHtml(statusLabel)}</div>
      </button>`;
  };

  $("heatmap-grid").innerHTML = CAMPUS_ZONES.map(
    (z) => `
      <div class="space-y-1.5">
        <div class="text-xs font-semibold muted-text">${escapeHtml(z.label)}</div>
        <div class="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-7 gap-2">
          ${z.blocks.map(tileHtml).join("")}
        </div>
      </div>`
  ).join("");

  $("heatmap-grid").querySelectorAll(".block-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const code = btn.dataset.blockCode;
      selectedBlockFilter = selectedBlockFilter === code ? null : code;
      loadStaffPortal();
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
      <div class="muted-text">Click any building block tile above (e.g., <strong>D2</strong>, <strong>D3</strong>, <strong>A4</strong>, <strong>LY4</strong>) to inspect its tickets, preventive alerts, and filter the queue below.</div>`;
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
            `<div>• <strong class="font-mono">${escapeHtml(t.id)}</strong> [${escapeHtml(t.severity)} · ${escapeHtml(t.status.replaceAll("_", " "))}]: ${escapeHtml(t.title)} (${escapeHtml(t.room)})</div>`
        )
        .join("")
    : `<div class="text-emerald-700 dark:text-emerald-300 font-semibold">✓ All systems normal — 0 active tickets in Block ${escapeHtml(selectedBlockFilter)} (${blockTickets.length} historical total).</div>`;

  const prevLines = blockPrevAlerts
    .map(
      (a) =>
        `<div class="text-amber-800 dark:text-amber-300 font-semibold pt-1">⚠️ Preventive Alert (${escapeHtml(a.category)} · ${escapeHtml(a.fault_count_30d)}x / 30d): ${escapeHtml(a.recommendation)}</div>`
    )
    .join("");

  panel.innerHTML = `
    <div class="flex flex-wrap items-center justify-between gap-2">
      <div class="font-bold text-[#1c449c] dark:text-blue-300">
        Block ${escapeHtml(selectedBlockFilter)} — ${escapeHtml(blockInfo?.name || selectedBlockFilter)} (${escapeHtml(blockInfo?.zone_type || "CAMPUS")})
      </div>
      <span class="font-semibold muted-text">${activeBlockTickets.length} active · ${blockTickets.length} total</span>
    </div>
    <div class="space-y-1 pt-1">${ticketLines}</div>
    ${prevLines}
  `;
}

function renderPreventiveAlerts(alerts) {
  $("preventive-list").innerHTML = alerts.length
    ? alerts
        .map(
          (a) => `
          <div class="p-3 rounded-xl bg-amber-50 border border-amber-300 text-amber-950 dark:bg-amber-950/35 dark:border-amber-700 dark:text-amber-100">
            <strong>Block ${escapeHtml(a.block)} (${escapeHtml(a.category)} · ${escapeHtml(a.fault_count_30d)} faults in 30d):</strong>
            ${escapeHtml(a.recommendation)}
          </div>`
        )
        .join("")
    : `<div class="muted-text">No systemic building clusters (≥3 faults / 30 days) detected right now.</div>`;
}

function renderTicketsList(tickets) {
  const listEl = $("tickets-list");
  if (!tickets.length) {
    listEl.innerHTML = `<div class="subtle-box rounded-xl p-4 text-xs muted-text text-center">No tickets match the current block/status filter.</div>`;
    return;
  }

  const resolvableStatuses = new Set(["DISPATCHED", "ESCALATED", "OPEN"]);

  listEl.innerHTML = tickets
    .map((t) => {
      const canResolve = resolvableStatuses.has(t.status);
      return `
        <div data-inspect="${escapeHtml(t.id)}" class="ticket-row cursor-pointer subtle-box hover:border-[#1c449c] rounded-xl p-3.5 transition space-y-1.5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex flex-wrap items-center gap-2">
              <span class="font-mono text-xs font-bold text-[#1c449c] dark:text-blue-300">${escapeHtml(t.id)}</span>
              ${severityBadge(t.severity)}
              ${statusBadge(t.status)}
              ${Number(t.reporter_count || 1) > 1 ? `<span class="px-2 py-0.5 rounded-full bg-cyan-100 text-cyan-900 dark:bg-cyan-900/45 dark:text-cyan-200 text-xs font-bold">👥 ${escapeHtml(t.reporter_count)} Merged</span>` : ""}
              ${t.preventive_flag ? `<span class="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 dark:bg-amber-900/45 dark:text-amber-200 text-xs font-bold">⚠️ Preventive</span>` : ""}
            </div>
            <div class="flex items-center gap-2">
              <span class="font-mono text-xs muted-text">Block ${escapeHtml(t.block)} · ${escapeHtml(t.room)} · ${escapeHtml(t.department)}</span>
              ${canResolve ? `
                <button type="button" data-resolve-id="${escapeHtml(t.id)}" class="btn-quick-resolve px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition">
                  ✓ Mark Resolved
                </button>` : ""}
            </div>
          </div>

          <div class="text-sm font-bold">${escapeHtml(t.title)}</div>

          <div class="text-xs muted-text flex flex-wrap items-center justify-between gap-2">
            <span>Tech: <strong class="secondary-text">${escapeHtml(t.assigned_tech_name || t.assigned_tech_id || "Unassigned")}</strong> · SLA Due: <strong class="font-mono secondary-text">${escapeHtml(t.sla_due_at_myt || "—")}</strong></span>
            <span class="font-semibold text-[#1c449c] dark:text-blue-300">Inspect Audit Timeline →</span>
          </div>
        </div>`;
    })
    .join("");

  listEl.querySelectorAll(".btn-quick-resolve").forEach((btn) => {
    btn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      handleSupervisorDecision(btn.dataset.resolveId, "RESOLVE", null, "Marked resolved by OMD supervisor.");
    });
  });

  listEl.querySelectorAll(".ticket-row").forEach((row) => {
    row.addEventListener("click", () => inspectTicket(row.dataset.inspect));
  });
}

async function handleSupervisorDecision(ticketId, action, dept, customNote = null) {
  const noteMap = {
    APPROVE_DISPATCH: "Supervisor verified visual & calibrated risk; approved immediate dispatch.",
    REASSIGN: "Escalated to Campus Security for immediate perimeter containment.",
    MARK_CONTAINED: "Hazard contained and verified resolved.",
    RESOLVE: "Marked resolved by OMD supervisor.",
    REJECT: "Marked invalid / duplicate by supervisor.",
  };

  const res = await fetch(`/api/tickets/${encodeURIComponent(ticketId)}/decision`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      action,
      department: dept,
      note: customNote ?? noteMap[action] ?? "",
    }),
  });
  if (res.ok) {
    await Promise.all([loadStaffPortal(), loadHealth()]);
  }
}

async function inspectTicket(ticketId) {
  const res = await fetch(`/api/tickets/${encodeURIComponent(ticketId)}`);
  if (!res.ok) return;
  const t = await res.json();

  $("ticket-audit-drawer").classList.remove("hidden");
  $("audit-title").textContent = `Audit Trail — ${t.id} (${t.title})`;
  $("audit-meta").textContent = `Block ${t.block} · ${t.floor} · ${t.room} · Assigned: ${t.assigned_tech_name || "Unassigned"} · SLA Due: ${t.sla_due_at_myt || "—"}`;

  // Clean human-readable timeline FIRST (zero raw JSON!)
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

  // Technical JSON inside collapsible <details>
  $("audit-raw-json").innerHTML = (t.events || [])
    .map(
      (e) => `
      <div class="surface-card rounded-lg p-2.5 text-xs">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="font-bold text-[#1c449c] dark:text-blue-300">[${escapeHtml(e.actor)}] ${escapeHtml(e.event_type)}</span>
          <span class="font-mono muted-text">${escapeHtml(e.created_at_myt || e.created_at)}</span>
        </div>
        <pre class="mt-1 font-mono text-xs secondary-text whitespace-pre-wrap break-all">${escapeHtml(JSON.stringify(e.payload, null, 2))}</pre>
      </div>`
    )
    .join("");

  $("ticket-audit-drawer").scrollIntoView({ behavior: "smooth", block: "nearest" });
}

// ---------------------------------------------------------------------------
// Offline Local SVG Room QR Sticker Modal (GET /api/qr — Zero External API!)
// ---------------------------------------------------------------------------

function updateQrModalPreview() {
  const blk = $("qr-block").value || "D3";
  const flr = $("qr-floor").value.trim() || "L4";
  const rm = $("qr-room").value.trim() || "D3-405";
  const role = $("qr-role").value || "student";

  const params = new URLSearchParams({ block: blk, floor: flr, room: rm, role });
  const deepUrl = `${window.location.origin}/?${params.toString()}`;
  const svgEndpoint = `/api/qr?${params.toString()}`;

  $("qr-sticker-img").src = svgEndpoint;
  $("qr-sticker-label").textContent = `Block ${blk} · ${flr} · ${rm} (${role === "lecturer" ? "Classroom / Staff" : "Hostel / Student"})`;
  $("qr-test-link").href = deepUrl;
  $("qr-modal").dataset.url = deepUrl;
}

function openQrModal() {
  $("qr-block").value = $("input-block").value || "D3";
  $("qr-floor").value = $("input-floor").value || "L4";
  $("qr-room").value = $("input-room").value || "D3-405";
  $("qr-role").value = $("input-role").value || "student";
  updateQrModalPreview();
  $("qr-modal").classList.remove("hidden");
}

// ---------------------------------------------------------------------------
// URL Query Auto-Fill (?block=D3&floor=L4&room=D3-405&role=student)
// ---------------------------------------------------------------------------

function applyQrUrlParams() {
  const params = new URLSearchParams(window.location.search);
  const qBlock = params.get("block");
  const qFloor = params.get("floor");
  const qRoom = params.get("room");
  const qRole = params.get("role");

  if (!qBlock) return;
  const upperBlock = qBlock.trim().toUpperCase();
  const blockSel = $("input-block");
  if ([...blockSel.options].some((o) => o.value === upperBlock)) {
    blockSel.value = upperBlock;
  }
  if (qFloor) $("input-floor").value = qFloor;
  if (qRoom) $("input-room").value = qRoom;
  if (qRole && (qRole === "student" || qRole === "lecturer")) {
    $("input-role").value = qRole;
  }

  $("qr-autofill-text").textContent = `Location Auto-Filled via Room QR: Block ${upperBlock} · ${qFloor || "L1"} · ${qRoom || "Common Area"}`;
  $("qr-autofill-banner").classList.remove("hidden");
}

// ---------------------------------------------------------------------------
// Initialization & Event Wiring
// ---------------------------------------------------------------------------

document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  applyQrUrlParams();

  // Theme Toggle
  $("btn-theme-toggle").addEventListener("click", () => {
    const isDark = document.documentElement.classList.contains("theme-dark");
    applyTheme(isDark ? "light" : "dark");
  });

  // 4-Tab Navigation
  document.querySelectorAll(".nav-pill").forEach((btn) => {
    btn.addEventListener("click", () => setActiveView(btn.dataset.view));
  });

  // 6 Quick-Issue Category Tiles
  document.querySelectorAll(".cat-tile").forEach((tile) => {
    tile.addEventListener("click", () => {
      document.querySelectorAll(".cat-tile").forEach((t) => t.classList.remove("selected"));
      tile.classList.add("selected");

      const sample = tile.dataset.sample || "";
      const descEl = $("input-description");
      const currentVal = descEl.value.trim();

      if (!currentVal || currentVal === lastCategorySample) {
        descEl.value = sample;
        lastCategorySample = sample;
        $("category-hint-bar").classList.add("hidden");
      } else {
        pendingCategorySample = sample;
        $("category-hint-text").textContent = `Category selected: ${tile.querySelector(".font-bold")?.textContent || tile.dataset.cat}. Keep your text or apply the starter template.`;
        $("category-hint-bar").classList.remove("hidden");
      }
    });
  });

  $("btn-apply-category-sample").addEventListener("click", () => {
    if (pendingCategorySample) {
      $("input-description").value = pendingCategorySample;
      lastCategorySample = pendingCategorySample;
    }
    $("category-hint-bar").classList.add("hidden");
  });

  // Collapsible Demo Scenarios Drawer
  $("toggle-presets").addEventListener("click", () => {
    const isHidden = $("presets-drawer").classList.contains("hidden");
    setPresetsDrawerOpen(isHidden);
  });

  // Manual File Upload & Clear Photo
  $("input-image").addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    selectedPresetPhotoBlob = null;
    selectedPresetPhotoName = null;
    const objUrl = URL.createObjectURL(file);
    const kb = Math.max(1, Math.round(file.size / 1024));
    $("image-label").textContent = `📷 ${file.name} (${kb} KB)`;
    showPhotoPreview(objUrl, "Photo Ready (EXIF/GPS will be stripped)", `${file.name} (${kb} KB)`);
  });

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

  // Staff Portal Filters & Controls
  $("filter-status").addEventListener("change", loadStaffPortal);
  $("btn-refresh-staff").addEventListener("click", loadStaffPortal);
  $("audit-close").addEventListener("click", () => $("ticket-audit-drawer").classList.add("hidden"));
  $("watchdog-close").addEventListener("click", () => $("watchdog-banner").classList.add("hidden"));

  const clearBlockFilter = () => {
    selectedBlockFilter = null;
    loadStaffPortal();
  };
  $("btn-clear-block-filter").addEventListener("click", clearBlockFilter);
  $("btn-clear-block-map").addEventListener("click", clearBlockFilter);

  // SLA Watchdog (+4h Simulation)
  $("btn-watchdog").addEventListener("click", async () => {
    const res = await fetch("/api/watchdog/run", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ simulate_hours_forward: 4 }),
    });
    const data = await res.json();
    const escNames = (data.escalated_tickets || [])
      .map((x) => `${x.ticket_id} (${x.block}, +${x.overdue_minutes}m overdue)`)
      .join(", ");
    const prevNames = (data.preventive_alerts || [])
      .map((a) => `Block ${a.block} ${a.category} (${a.fault_count_30d}x/30d)`)
      .join(", ");

    $("watchdog-banner-body").innerHTML = `
      <div class="font-bold">⏱️ Proactive SLA Watchdog (+4h Simulation) scanned ${escapeHtml(data.scanned_active_tickets)} active tickets:</div>
      <div>• <strong>${escapeHtml(data.escalated_count)} SLA Breach(es) Auto-Escalated:</strong> ${escapeHtml(escNames || "None")}</div>
      <div>• <strong>Preventive Maintenance Clusters:</strong> ${escapeHtml(prevNames || "None")}</div>`;
    $("watchdog-banner").classList.remove("hidden");
    await loadStaffPortal();
  });

  // Reset Demo DB
  $("btn-reset").addEventListener("click", async () => {
    await fetch("/api/demo/reset", { method: "POST" });
    selectedBlockFilter = null;
    $("watchdog-banner").classList.add("hidden");
    $("ticket-audit-drawer").classList.add("hidden");
    $("decision-panel").classList.add("hidden");
    $("resilience-banner").classList.add("hidden");
    $("trace-feed").innerHTML = `
      <div class="subtle-box rounded-xl p-4 text-center text-xs text-emerald-700 dark:text-emerald-300 font-semibold">
        ✓ Demo database reset to 12 seeded XMUM tickets (including Block D2 L3 leak &amp; 3x Block D3 HVAC history).
      </div>`;
    await Promise.all([loadStaffPortal(), loadHealth()]);
  });

  // Offline SVG Room QR Modal
  $("btn-qr-modal").addEventListener("click", openQrModal);
  $("qr-modal-close").addEventListener("click", () => $("qr-modal").classList.add("hidden"));
  $("qr-modal").addEventListener("click", (e) => {
    if (e.target === $("qr-modal")) $("qr-modal").classList.add("hidden");
  });
  ["qr-block", "qr-floor", "qr-room", "qr-role"].forEach((id) => {
    $(id).addEventListener("input", updateQrModalPreview);
    $(id).addEventListener("change", updateQrModalPreview);
  });
  $("qr-copy-url").addEventListener("click", async () => {
    const u = $("qr-modal").dataset.url || window.location.href;
    try {
      await navigator.clipboard?.writeText(u);
      $("qr-copy-url").textContent = "Copied!";
      setTimeout(() => ($("qr-copy-url").textContent = "Copy Link"), 1500);
    } catch {
      $("qr-copy-url").textContent = "Copy failed";
      setTimeout(() => ($("qr-copy-url").textContent = "Copy Link"), 1500);
    }
  });
  $("qr-print-btn").addEventListener("click", () => window.print());

  // Initial Data Load
  loadHealth();
  loadPresets();
  refreshGlobalCounts();
});
