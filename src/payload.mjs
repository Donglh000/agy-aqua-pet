// Agy Aqua Pet — Payload v2.7.0
// 1. Native-Look Smooth Caret
// 2. 5-Stage Ink-Flow Stream Fade (CSS.highlights)
// 3. HD Hand-Drawn 7-Pose Day + 3-Pose Night Pajamas KonoSuba Aqua Mascot (Auto Dark/Night Switch + Right-Click Toggle)
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

export const PAYLOAD_VERSION = '2.7.0';

const ASSETS_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets');

function loadWebpDataUri(filename, fallback = '') {
  try {
    const p = join(ASSETS_DIR, filename);
    if (!existsSync(p)) return fallback;
    const b64 = readFileSync(p).toString('base64');
    return `data:image/webp;base64,${b64}`;
  } catch {
    return fallback;
  }
}

const AQUA_IDLE_URI = loadWebpDataUri('aqua.webp', '');
const AQUA_MAGIC_URI = loadWebpDataUri('aqua-magic.webp', AQUA_IDLE_URI);
const AQUA_CRY_URI = loadWebpDataUri('aqua-cry.webp', AQUA_IDLE_URI);
const AQUA_SIT_URI = loadWebpDataUri('aqua-sit.webp', AQUA_IDLE_URI);
const AQUA_SLEEP_URI = loadWebpDataUri('aqua-sleep.webp', AQUA_IDLE_URI);
const AQUA_JUMP_URI = loadWebpDataUri('aqua-jump.webp', AQUA_IDLE_URI);
const AQUA_WORKER_URI = loadWebpDataUri('aqua-worker.webp', AQUA_IDLE_URI);
const AQUA_NIGHT_IDLE_URI = loadWebpDataUri('aqua-night-idle.webp', AQUA_IDLE_URI);
const AQUA_NIGHT_SIT_URI = loadWebpDataUri('aqua-night-sit.webp', AQUA_SIT_URI);
const AQUA_NIGHT_SLEEP_URI = loadWebpDataUri('aqua-night-sleep.webp', AQUA_SLEEP_URI);

export const INJECT_PAYLOAD = `(function () {
  'use strict';
  const G = globalThis;
  const VERSION = '${PAYLOAD_VERSION}';
  if (G.__agyTypingFx && G.__agyTypingFx.version === VERSION && G.__agyTypingFx.alive) {
    return { status: 'already-active', version: VERSION };
  }
  try { G.__agyTypingFx?.destroy?.(); } catch {}

  const STYLE_ID = 'agy-tfx-style';
  const CARET_CLASS = 'agy-tfx-caret';
  const ATTR_CARET_ACTIVE = 'data-agy-tfx-caret';
  const EDITOR_SEL = '.surface-composer-card [contenteditable="true"], [data-testid="agent-input-box"] [contenteditable="true"], [data-testid="composer-editor"]';
  const COMPOSER_SEL = '.surface-composer-card';
  const RESPONSE_SEL = '[data-testid="agent-response"]';
  const HIGHLIGHT_NAMES = ['agy-tfx-f0', 'agy-tfx-f1', 'agy-tfx-f2', 'agy-tfx-f3', 'agy-tfx-f4'];
  const SPRITES = {
    idle: ${JSON.stringify(AQUA_IDLE_URI)},
    magic: ${JSON.stringify(AQUA_MAGIC_URI)},
    cry: ${JSON.stringify(AQUA_CRY_URI)},
    sit: ${JSON.stringify(AQUA_SIT_URI)},
    sleep: ${JSON.stringify(AQUA_SLEEP_URI)},
    jump: ${JSON.stringify(AQUA_JUMP_URI)},
    worker: ${JSON.stringify(AQUA_WORKER_URI)},
    'night-idle': ${JSON.stringify(AQUA_NIGHT_IDLE_URI)},
    'night-sit': ${JSON.stringify(AQUA_NIGHT_SIT_URI)},
    'night-sleep': ${JSON.stringify(AQUA_NIGHT_SLEEP_URI)}
  };

  const cleanups = [];
  let destroyed = false;

  // 1. Inject scoped CSS
  document.getElementById(STYLE_ID)?.remove();
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = \`
    [\${ATTR_CARET_ACTIVE}="1"] {
      caret-color: transparent !important;
    }
    html[data-agy-aqua-live="1"] .surface-composer-card::after {
      opacity: 0 !important;
      pointer-events: none !important;
    }
    .\${CARET_CLASS} {
      position: fixed;
      top: 0;
      left: 0;
      width: 1.5px;
      height: 19px;
      border-radius: 0;
      pointer-events: none;
      z-index: 9999;
      opacity: 0;
      visibility: hidden;
      will-change: transform, opacity;
      background: var(--foreground, currentColor);
      box-shadow: none;
      transition: transform 68ms cubic-bezier(0.22, 1, 0.36, 1), height 80ms ease;
    }
    .\${CARET_CLASS}[data-visible="1"] {
      opacity: 1;
      visibility: visible;
      animation: agy-tfx-blink 1.06s step-end infinite;
    }
    .\${CARET_CLASS}[data-visible="1"][data-typing="1"] {
      animation: none;
      opacity: 1;
    }
    @keyframes agy-tfx-blink {
      0%, 49% { opacity: 1; }
      50%, 100% { opacity: 0; }
    }
    ::highlight(agy-tfx-f0) { color: color-mix(in srgb, var(--foreground, currentColor) 18%, transparent); }
    ::highlight(agy-tfx-f1) { color: color-mix(in srgb, var(--foreground, currentColor) 38%, transparent); }
    ::highlight(agy-tfx-f2) { color: color-mix(in srgb, var(--foreground, currentColor) 58%, transparent); }
    ::highlight(agy-tfx-f3) { color: color-mix(in srgb, var(--foreground, currentColor) 78%, transparent); }
    ::highlight(agy-tfx-f4) { color: color-mix(in srgb, var(--foreground, currentColor) 92%, transparent); }

    /* HD 7-Pose Interactive Aqua Stage */
    .agy-aqua-stage {
      position: fixed;
      width: 68px;
      height: 94px;
      z-index: 9991;
      cursor: grab;
      user-select: none;
      -webkit-user-select: none;
      transform-origin: center bottom;
      transition: left 1.15s cubic-bezier(0.35, 0.05, 0.25, 1), top 0.16s ease;
    }
    .agy-aqua-stage.dragging {
      cursor: grabbing;
      transition: none !important;
    }
    .agy-aqua-tilt {
      width: 100%;
      height: 100%;
      transform-origin: center bottom;
      transition: transform 0.18s ease-out;
    }
    .agy-aqua-flip {
      width: 100%;
      height: 100%;
      transform-origin: center bottom;
      transition: transform 0.26s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .agy-aqua-stage[data-facing="left"] .agy-aqua-flip {
      transform: scaleX(-1);
    }
    .agy-aqua-sprite {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: contain;
      object-position: center bottom;
      pointer-events: none;
      transform-origin: center bottom;
      will-change: transform, filter, opacity;
      filter: drop-shadow(0 4px 10px rgba(56, 189, 248, 0.28));
      opacity: 0;
      transition: opacity 0.26s ease-in-out, filter 0.35s ease;
      animation: agy-aqua-breathe 3.4s ease-in-out infinite;
    }
    /* Day sprites (when data-night="0") */
    .agy-aqua-stage[data-night="0"][data-pose="idle"] .agy-aqua-sprite[data-k="idle"],
    .agy-aqua-stage[data-night="0"][data-pose="sit"] .agy-aqua-sprite[data-k="sit"],
    .agy-aqua-stage[data-night="0"][data-pose="sleep"] .agy-aqua-sprite[data-k="sleep"],
    /* Night pajamas sprites (when data-night="1") */
    .agy-aqua-stage[data-night="1"][data-pose="idle"] .agy-aqua-sprite[data-k="night-idle"],
    .agy-aqua-stage[data-night="1"][data-pose="sit"] .agy-aqua-sprite[data-k="night-sit"],
    .agy-aqua-stage[data-night="1"][data-pose="sleep"] .agy-aqua-sprite[data-k="night-sleep"],
    /* Shared action sprites across day & night */
    .agy-aqua-stage[data-pose="magic"] .agy-aqua-sprite[data-k="magic"],
    .agy-aqua-stage[data-pose="cry"] .agy-aqua-sprite[data-k="cry"],
    .agy-aqua-stage[data-pose="jump"] .agy-aqua-sprite[data-k="jump"],
    .agy-aqua-stage[data-pose="worker"] .agy-aqua-sprite[data-k="worker"] {
      opacity: 1;
    }
    /* Soft moonlight tone in night mode so sprites blend comfortably on dark UI */
    .agy-aqua-stage[data-night="1"] .agy-aqua-sprite {
      filter: brightness(0.92) contrast(1.03) drop-shadow(0 4px 13px rgba(129, 140, 248, 0.38));
    }
    /* Pose-specific framing so sitting/sleeping/jumping align naturally on the composer ledge */
    .agy-aqua-sprite[data-k="sit"],
    .agy-aqua-sprite[data-k="night-sit"] {
      width: 72px;
      left: -2px;
      bottom: -14px;
      top: auto;
      height: 92px;
    }
    .agy-aqua-sprite[data-k="sleep"],
    .agy-aqua-sprite[data-k="night-sleep"] {
      width: 98px;
      left: -15px;
      bottom: -3px;
      top: auto;
      height: 62px;
    }
    .agy-aqua-sprite[data-k="jump"] {
      width: 84px;
      left: -8px;
      bottom: 2px;
      top: auto;
      height: 96px;
    }
    @keyframes agy-aqua-breathe {
      0%, 100% { transform: translate3d(0, 0, 0) scale(1, 1); }
      50% { transform: translate3d(0, -2px, 0) scale(0.992, 1.014); }
    }
    .agy-aqua-stage[data-anim="sit"] .agy-aqua-sprite {
      animation: agy-aqua-sit-sway 3.6s ease-in-out infinite;
    }
    @keyframes agy-aqua-sit-sway {
      0%, 100% { transform: translate3d(0, 0, 0) rotate(-1.2deg); }
      50% { transform: translate3d(0, -1.5px, 0) rotate(1.4deg); }
    }
    .agy-aqua-stage[data-anim="sleep"] .agy-aqua-sprite {
      animation: agy-aqua-sleep-breathe 4.2s ease-in-out infinite;
      filter: drop-shadow(0 3px 8px rgba(56, 189, 248, 0.22));
    }
    @keyframes agy-aqua-sleep-breathe {
      0%, 100% { transform: translate3d(0, 0, 0) scale(1, 1); }
      50% { transform: translate3d(0, -1px, 0) scale(1.018, 0.978); }
    }
    .agy-aqua-stage[data-anim="cheer"] .agy-aqua-sprite {
      animation: agy-aqua-cheer 0.95s cubic-bezier(0.22, 0.9, 0.3, 1) 1;
    }
    @keyframes agy-aqua-cheer {
      0% { transform: translate3d(0, 2px, 0) scale(1.06, 0.92); }
      30% { transform: translate3d(0, -16px, 0) scale(0.96, 1.05) rotate(-2deg); }
      58% { transform: translate3d(0, -12px, 0) scale(1.02, 1.01) rotate(2deg); }
      82% { transform: translate3d(0, 1.5px, 0) scale(1.04, 0.96); }
      100% { transform: translate3d(0, 0, 0) scale(1, 1); }
    }
    .agy-aqua-stage[data-anim="work"] .agy-aqua-sprite {
      animation: agy-aqua-work 1.15s ease-in-out infinite;
    }
    @keyframes agy-aqua-work {
      0%, 100% { transform: translate3d(0, 0, 0) rotate(-1.5deg) scale(1.01, 0.99); }
      50% { transform: translate3d(0, -2.5px, 0) rotate(1.5deg) scale(0.99, 1.015); }
    }
    .agy-aqua-stage[data-anim="walk"] .agy-aqua-sprite {
      animation: agy-aqua-walk 0.42s ease-in-out infinite;
    }
    @keyframes agy-aqua-walk {
      0%, 100% { transform: translate3d(0, 0, 0) rotate(-2.2deg) scale(1.015, 0.98); }
      50% { transform: translate3d(0, -4px, 0) rotate(2.2deg) scale(0.985, 1.02); }
    }
    .agy-aqua-stage[data-anim="hop"] .agy-aqua-sprite {
      animation: agy-aqua-hop 0.68s cubic-bezier(0.25, 0.85, 0.35, 1) 1;
    }
    @keyframes agy-aqua-hop {
      0%, 100% { transform: translate3d(0, 0, 0) scale(1, 1); }
      22% { transform: translate3d(0, 1.5px, 0) scale(1.05, 0.94); }
      52% { transform: translate3d(0, -9px, 0) scale(0.96, 1.04); }
      80% { transform: translate3d(0, 1px, 0) scale(1.03, 0.97); }
    }
    .agy-aqua-stage[data-anim="tilt"] .agy-aqua-sprite {
      animation: agy-aqua-tilt 2.2s ease-in-out 1;
    }
    @keyframes agy-aqua-tilt {
      0%, 100% { transform: rotate(0deg) translate3d(0, 0, 0); }
      30% { transform: rotate(-5.5deg) translate3d(-1.5px, -1.5px, 0); }
      70% { transform: rotate(4.5deg) translate3d(1.5px, -1.5px, 0); }
    }
    .agy-aqua-stage[data-anim="pet"] .agy-aqua-sprite {
      animation: agy-aqua-pet 0.56s cubic-bezier(0.22, 1, 0.36, 1) 1;
    }
    @keyframes agy-aqua-pet {
      0%, 100% { transform: scale(1, 1); }
      35% { transform: scale(1.06, 0.94) translate3d(0, 2px, 0); }
      70% { transform: scale(0.97, 1.03) translate3d(0, -3px, 0); }
    }
    .agy-aqua-stage[data-anim="nod"] .agy-aqua-sprite {
      animation: agy-aqua-nod 0.32s ease-out 1;
    }
    @keyframes agy-aqua-nod {
      0%, 100% { transform: translate3d(0, 0, 0) scale(1, 1); }
      45% { transform: translate3d(0, 1.5px, 0) scale(1.025, 0.975); }
    }
    .agy-aqua-stage[data-anim="panic"] .agy-aqua-sprite {
      animation: agy-aqua-panic 0.24s ease-in-out infinite;
      filter: drop-shadow(0 0 10px rgba(244, 114, 182, 0.55));
    }
    @keyframes agy-aqua-panic {
      0%, 100% { transform: translate3d(-1.4px, 0, 0) rotate(-1.8deg); }
      50% { transform: translate3d(1.4px, -1.5px, 0) rotate(1.8deg); }
    }
    .agy-aqua-stage[data-anim="magic"] .agy-aqua-sprite {
      animation: agy-aqua-magic-float 1.9s ease-in-out infinite, agy-aqua-water-glow 2.4s ease-in-out infinite;
    }
    @keyframes agy-aqua-magic-float {
      0%, 100% { transform: translate3d(0, -1px, 0) rotate(-1deg); }
      50% { transform: translate3d(0, -6.5px, 0) rotate(1.2deg); }
    }
    @keyframes agy-aqua-water-glow {
      0%, 100% { filter: drop-shadow(0 2px 10px rgba(56, 189, 248, 0.72)); }
      50% { filter: drop-shadow(0 2px 15px rgba(125, 211, 252, 0.9)) drop-shadow(0 0 6px rgba(244, 114, 182, 0.3)); }
    }

    .agy-aqua-emote {
      position: absolute;
      top: -12px;
      right: 0;
      font-size: 15px;
      pointer-events: none;
      opacity: 0;
      transform: translate3d(0, 6px, 0) scale(0.6);
      transition: opacity 0.2s ease, transform 0.25s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .agy-aqua-emote.show {
      opacity: 1;
      transform: translate3d(0, 0, 0) scale(1);
    }

    .agy-aqua-bubble {
      position: fixed;
      z-index: 9995;
      max-width: 215px;
      padding: 5px 9px;
      border-radius: 12px 12px 3px 12px;
      font-size: 11px;
      line-height: 1.4;
      font-weight: 500;
      color: var(--foreground, #1e293b);
      background: color-mix(in srgb, var(--card, #ffffff) 82%, transparent);
      border: 1px solid rgba(56, 189, 248, 0.42);
      box-shadow: 0 4px 14px -4px rgba(14, 165, 233, 0.18);
      backdrop-filter: blur(6px);
      pointer-events: none;
      opacity: 0;
      transform: translate3d(0, 4px, 0) scale(0.96);
      transition: opacity 0.2s ease, transform 0.2s cubic-bezier(0.22, 1, 0.36, 1);
      user-select: none;
    }
    .agy-aqua-bubble.show {
      opacity: 0.92;
      transform: translate3d(0, 0, 0) scale(1);
    }
    .agy-aqua-bubble.night {
      color: #e6eafa;
      background: rgba(19, 24, 44, 0.86);
      border-color: rgba(129, 140, 248, 0.48);
      box-shadow: 0 4px 16px -4px rgba(99, 102, 241, 0.34);
    }
    .agy-aqua-bubble.night .agy-aqua-bubble-tag {
      color: #a5b4fc;
    }
    .agy-aqua-bubble.panic {
      border-color: rgba(244, 114, 182, 0.6);
    }
    .agy-aqua-bubble-tag {
      display: inline;
      font-size: 10px;
      font-weight: 700;
      color: #0284c7;
      margin-right: 4px;
      letter-spacing: 0.01em;
    }
    .agy-aqua-bubble-body {
      display: inline;
    }
    :root.dark .agy-aqua-bubble-tag, body.dark .agy-aqua-bubble-tag {
      color: #7dd3fc;
    }
    .agy-aqua-particle {
      position: fixed;
      z-index: 9994;
      pointer-events: none;
      font-size: 14px;
      will-change: transform, opacity;
      animation: agy-aqua-float var(--dur, 1.1s) cubic-bezier(0.2, 0.8, 0.3, 1) forwards;
    }
    @keyframes agy-aqua-float {
      0% { opacity: 0; transform: translate3d(0, 0, 0) scale(0.5) rotate(0deg); }
      18% { opacity: 1; transform: translate3d(calc(var(--dx) * 0.3), calc(var(--dy) * 0.35), 0) scale(1.1) rotate(calc(var(--rot) * 0.4)); }
      100% { opacity: 0; transform: translate3d(var(--dx), var(--dy), 0) scale(0.75) rotate(var(--rot)); }
    }
    .agy-aqua-ring {
      position: fixed;
      z-index: 9993;
      width: 24px;
      height: 24px;
      margin-left: -12px;
      margin-top: -12px;
      border-radius: 999px;
      border: 2px solid rgba(56, 189, 248, 0.9);
      box-shadow: 0 0 14px rgba(125, 211, 252, 0.85);
      pointer-events: none;
      animation: agy-aqua-ring-expand 0.9s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }
    @keyframes agy-aqua-ring-expand {
      0% { opacity: 0.95; transform: scale(0.4); }
      100% { opacity: 0; transform: scale(4.2); }
    }
  \`;
  (document.head || document.documentElement).appendChild(style);
  cleanups.push(() => style.remove());

  // 2. Smooth Typing Caret Engine (Native-look)
  const caretEl = document.createElement('div');
  caretEl.className = CARET_CLASS;
  caretEl.setAttribute('aria-hidden', 'true');
  caretEl.setAttribute('data-ag-no-i18n', '1');
  document.body?.appendChild(caretEl);
  cleanups.push(() => caretEl.remove());

  let activeEditor = null;
  let caretRaf = 0;
  let typingTimer = 0;
  let keystrokeBurst = 0;
  let lastActivityAt = Date.now();
  let lastNodAt = 0;

  function hideCaret() {
    caretEl.setAttribute('data-visible', '0');
    caretEl.setAttribute('data-typing', '0');
    if (activeEditor) {
      activeEditor.removeAttribute(ATTR_CARET_ACTIVE);
      activeEditor = null;
    }
  }

  function findEditor(node) {
    const el = node?.nodeType === 1 ? node : node?.parentElement;
    return el?.closest?.(EDITOR_SEL) || null;
  }

  function measureCaretRect(editor, sel) {
    if (!sel || sel.rangeCount === 0 || !sel.isCollapsed) return null;
    const range = sel.getRangeAt(0).cloneRange();
    range.collapse(true);
    const rects = range.getClientRects();
    if (rects && rects.length > 0) {
      const r = rects[rects.length - 1];
      if (r.height > 0) return r;
    }
    const marker = document.createElement('span');
    marker.textContent = '\\u200b';
    let r = null;
    try {
      range.insertNode(marker);
      const mr = marker.getBoundingClientRect();
      if (mr && mr.height > 0) r = { left: mr.left, top: mr.top, height: mr.height };
    } catch {} finally {
      marker.remove();
    }
    if (r) return r;
    const er = editor.getBoundingClientRect();
    const cs = getComputedStyle(editor);
    const padL = parseFloat(cs.paddingLeft) || 0;
    const padT = parseFloat(cs.paddingTop) || 0;
    const lh = parseFloat(cs.lineHeight) || (parseFloat(cs.fontSize) || 14) * 1.45;
    return { left: er.left + padL, top: er.top + padT, height: lh };
  }

  function updateCaret(isTyping = false) {
    if (destroyed) return;
    caretRaf = 0;
    if (document.hidden) { hideCaret(); return; }
    const sel = document.getSelection?.();
    const editor = findEditor(sel?.focusNode) || findEditor(document.activeElement);
    if (!editor || !sel || !sel.isCollapsed || !editor.contains(sel.focusNode)) {
      hideCaret();
      return;
    }
    const rect = measureCaretRect(editor, sel);
    if (!rect || rect.height <= 0) {
      hideCaret();
      return;
    }
    if (activeEditor && activeEditor !== editor) {
      activeEditor.removeAttribute(ATTR_CARET_ACTIVE);
    }
    activeEditor = editor;
    editor.setAttribute(ATTR_CARET_ACTIVE, '1');

    const h = Math.max(14, Math.min(32, Math.round(rect.height)));
    caretEl.style.height = h + 'px';
    caretEl.style.transform = \`translate3d(\${Math.round(rect.left)}px, \${Math.round(rect.top)}px, 0)\`;
    caretEl.setAttribute('data-visible', '1');

    if (isTyping) {
      caretEl.setAttribute('data-typing', '1');
      clearTimeout(typingTimer);
      typingTimer = setTimeout(() => {
        if (!destroyed) caretEl.setAttribute('data-typing', '0');
      }, 420);
    }
  }

  function scheduleCaret(isTyping = false) {
    if (destroyed) return;
    if (caretRaf) cancelAnimationFrame(caretRaf);
    caretRaf = requestAnimationFrame(() => updateCaret(isTyping));
  }

  const onInput = () => {
    const now = Date.now();
    lastActivityAt = now;
    keystrokeBurst++;
    if (restPose === 'sleep' && !isBusyAnim()) {
      restPose = 'sit';
      playAquaAnim('sit', 0, 'sit');
      showEmote('👀', 1000);
    } else if (now - lastNodAt > 900 && !isBusyAnim()) {
      lastNodAt = now;
      playAquaAnim('nod', 300, restPose === 'sit' || restPose === 'worker' ? restPose : 'idle');
    }
    if (keystrokeBurst >= 42 && Math.random() < 0.28) {
      keystrokeBurst = 0;
      triggerAquaEgg('typing');
    }
    scheduleCaret(true);
  };
  const onKeyDown = () => { lastActivityAt = Date.now(); scheduleCaret(true); };
  const onSelChange = () => scheduleCaret(false);
  const onScroll = () => {
    scheduleCaret(false);
    syncAquaPos();
    if (bubble.classList.contains('show')) {
      clearTimeout(bubbleHideTimer);
      bubble.classList.remove('show', 'panic');
    }
  };
  const onBlur = () => hideCaret();
  const onResize = () => syncAquaPos();
  const onVisChange = () => { if (document.hidden) hideCaret(); };

  document.addEventListener('input', onInput, true);
  document.addEventListener('keydown', onKeyDown, true);
  document.addEventListener('keyup', onSelChange, true);
  document.addEventListener('pointerup', onSelChange, true);
  document.addEventListener('selectionchange', onSelChange, true);
  document.addEventListener('scroll', onScroll, true);
  window.addEventListener('blur', onBlur);
  window.addEventListener('resize', onResize);
  document.addEventListener('visibilitychange', onVisChange);

  cleanups.push(() => {
    cancelAnimationFrame(caretRaf);
    clearTimeout(typingTimer);
    hideCaret();
    document.removeEventListener('input', onInput, true);
    document.removeEventListener('keydown', onKeyDown, true);
    document.removeEventListener('keyup', onSelChange, true);
    document.removeEventListener('pointerup', onSelChange, true);
    document.removeEventListener('selectionchange', onSelChange, true);
    document.removeEventListener('scroll', onScroll, true);
    window.removeEventListener('blur', onBlur);
    window.removeEventListener('resize', onResize);
    document.removeEventListener('visibilitychange', onVisChange);
  });

  // 3. 5-Stage Ink-Flow Stream Fade Engine (CSS.highlights)
  const supportsHighlights = typeof CSS !== 'undefined' && CSS.highlights && typeof Highlight === 'function';
  const fadeItems = [];
  let fadeTimer = 0;
  const STEP_MS = 60;
  const TOTAL_MS = 300;
  const MAX_ITEMS = 48;

  function clearHighlights() {
    if (!supportsHighlights) return;
    for (const name of HIGHLIGHT_NAMES) {
      try { CSS.highlights.delete(name); } catch {}
    }
  }

  function tickFade() {
    if (destroyed || !supportsHighlights) return;
    const now = performance.now();
    const buckets = [[], [], [], [], []];
    for (let i = fadeItems.length - 1; i >= 0; i--) {
      const it = fadeItems[i];
      const age = now - it.t0;
      if (age >= TOTAL_MS || !it.node.isConnected) {
        fadeItems.splice(i, 1);
        continue;
      }
      const stage = Math.min(4, Math.floor(age / STEP_MS));
      const len = it.node.data.length;
      if (it.start < len) {
        try {
          const r = new Range();
          r.setStart(it.node, it.start);
          r.setEnd(it.node, Math.min(it.end, len));
          buckets[stage].push(r);
        } catch {}
      }
    }
    for (let s = 0; s < 5; s++) {
      const list = buckets[s];
      if (list.length) {
        try { CSS.highlights.set(HIGHLIGHT_NAMES[s], new Highlight(...list)); } catch {}
      } else {
        try { CSS.highlights.delete(HIGHLIGHT_NAMES[s]); } catch {}
      }
    }
    if (fadeItems.length > 0) {
      fadeTimer = setTimeout(tickFade, STEP_MS);
    } else {
      fadeTimer = 0;
    }
  }

  function enqueueFade(textNode, start, end) {
    if (!supportsHighlights || destroyed || document.hidden) return;
    if (!textNode || textNode.nodeType !== 3 || end <= start) return;
    const parent = textNode.parentElement;
    if (!parent || !parent.closest?.(RESPONSE_SEL)) return;
    if (parent.closest?.('pre, code, script, style, textarea')) return;
    fadeItems.push({ node: textNode, start, end, t0: performance.now() });
    if (fadeItems.length > MAX_ITEMS) fadeItems.splice(0, fadeItems.length - MAX_ITEMS);
    if (!fadeTimer) tickFade();
  }

  let obs = null;
  if (supportsHighlights && document.body) {
    obs = new MutationObserver((records) => {
      if (destroyed || document.hidden) return;
      for (const rec of records) {
        if (rec.type === 'characterData' && rec.target.nodeType === 3) {
          const oldLen = (rec.oldValue || '').length;
          const newLen = rec.target.data.length;
          if (newLen > oldLen) enqueueFade(rec.target, oldLen, newLen);
        } else if (rec.type === 'childList' && rec.addedNodes.length) {
          const targetEl = rec.target.nodeType === 1 ? rec.target : rec.target.parentElement;
          if (!targetEl?.closest?.(RESPONSE_SEL)) continue;
          for (const added of rec.addedNodes) {
            if (added.nodeType === 3 && added.data.length) {
              enqueueFade(added, 0, added.data.length);
            } else if (added.nodeType === 1 && !added.matches?.('pre, code, script, style')) {
              const walker = document.createTreeWalker(added, NodeFilter.SHOW_TEXT);
              let tn;
              while ((tn = walker.nextNode())) {
                if (tn.data.trim().length) enqueueFade(tn, 0, tn.data.length);
              }
            }
          }
        }
      }
    });
    obs.observe(document.body, {
      subtree: true,
      childList: true,
      characterData: true,
      characterDataOldValue: true
    });
    cleanups.push(() => {
      obs?.disconnect();
      clearTimeout(fadeTimer);
      fadeItems.length = 0;
      clearHighlights();
    });
  }

  // 4. HD 7-Pose KonoSuba Aqua Mascot (Canon Personality: Dim-witted, Sassy, Snarky, Overconfident Goddess & Instant Crybaby)
  const EGGS = {
    general: [
      { tag: '🌸 毫无卵用的绝技', text: '看好了老大！终极宴会才艺——花鸟风月！！……什么？你问这能不能修 Bug？当然不能，但很华丽对吧！', fx: 'nature', pose: 'magic', anim: 'magic' },
      { tag: '💧 Purification 事故', text: 'Purification！净化！把 Bug 统统净化掉！……诶？我好像顺手把你的缓存也净化成白开水了，嘿嘿！', fx: 'purify', pose: 'magic', anim: 'magic' },
      { tag: '🐸 一秒破防', text: '呜哇哇哇！！大青蛙过来了！！刚才嘲笑你写代码慢是我不对，老大快救我啊——！！', fx: 'panic', pose: 'cry', anim: 'panic' },
      { tag: '🍶 尖酸讨酒', text: '啧，老大你赚这么多钱，请至高无上的水之女神喝一瓶高级起泡酒会死吗？小气鬼！', fx: 'sparkle', pose: 'sit', anim: 'sit', keepRest: 'sit' },
      { tag: '💸 智力锁死赖账', text: '才、才没有欠一亿厄里斯呢！只要把账单全净化成白纸，债务就等于零！我简直是天才对吧老大！', fx: 'panic', pose: 'cry', anim: 'panic' },
      { tag: '📢 强塞入教书', text: '趁老大现在脑子有点迷糊，快把这张阿克西斯教入教申请书签了吧！不签的话我就坐这儿哭给你看哦！', fx: 'sparkle', pose: 'jump', anim: 'cheer' },
      { tag: '👑 突然神性大发', text: '凡人老大！还不快跪下来感谢水之女神屈尊降临在你的输入框上？顺便把今天的零食上供一下！', fx: 'sparkle', pose: 'jump', anim: 'cheer' },
      { tag: '😤 踩一捧一', text: '哼！惠惠那种一天只能放一发爆裂魔法就趴地的家伙，哪有我全能女神实用！……喂，你不许提宴会才艺！', fx: 'nature', pose: 'magic', anim: 'magic' },
      { tag: '😏 毒舌围观', text: '喂老大，这行代码写得……怎么说呢，很有凡人苦苦挣扎的美感呢！噗哈哈哈——别瞪我嘛！', fx: 'purify', pose: 'idle', anim: 'tilt' },
      { tag: '🪑 屑女神摸鱼', text: '你先慢慢改 Bug 吧老大，本女神就坐这儿晃腿欣赏你抓耳挠腮的样子好啦～加油哦凡人！', fx: 'sparkle', pose: 'sit', anim: 'sit', keepRest: 'sit' },
      { tag: '🧱 嘴硬搬砖', text: '哈？！凭什么水之女神要陪你在工地搬砖啊老大！才不是因为昨晚把酒钱全赊你账上了呢！', fx: 'work', pose: 'worker', anim: 'work', keepRest: 'worker' },
      { tag: '⚒️ 犯蠢砌墙', text: '嘿咻！本女神砌的墙绝对牢不可破！……诶？老大你干嘛盯着我看，我是不是把出口也给砌死了？', fx: 'work', pose: 'worker', anim: 'work', keepRest: 'worker' }
    ],
    wakeUp: [
      { tag: '😤 起床气毒舌', text: '干嘛戳我啊老大！没看见尊贵的女神正在补美容觉吗？吵醒我是要赔一瓶高级起泡酒的哦！', fx: 'zzz', pose: 'sit', anim: 'sit', keepRest: 'sit' },
      { tag: '💤 美梦被打断', text: '呀！老大你好烦啊！我刚刚正梦到把所有欠条都净化成白开水呢！赔我美梦！', fx: 'sparkle', pose: 'idle', anim: 'hop', keepRest: 'idle' }
    ],
    multiPoke: [
      { tag: '😭 秒怂大哭', text: '别戳啦老大！！呜哇哇哇对不起我再也不毒舌吐槽你了！水之女神的发型都要被你戳秃啦——！！', fx: 'panic', pose: 'cry', anim: 'panic' },
      { tag: '💦 撒泼打滚', text: '呜呜呜老大欺负女神啦！没天理啦！我要去阿克西斯教团发传单说你是大坏蛋——！', fx: 'panic', pose: 'cry', anim: 'panic' }
    ],
    dragged: [
      { tag: '😱 颜面扫地', text: '呀——！！快放我下来老大！你竟敢像拎小猫一样拎着掌管水的至高女神！！救命啊和真——！！', fx: 'panic', pose: 'cry', anim: 'panic' }
    ],
    lateNight: [
      { tag: '🌙 毒舌熬夜警告', text: '都半夜了老大还在死磕啊？再熬下去头发都要掉光啦！本女神可不管，我要先趴这儿睡了～', fx: 'zzz', pose: 'sleep', anim: 'sleep', keepRest: 'sleep' },
      { tag: '💚 勉为其难治愈', text: '真是拿你这个凡人没办法！本女神大发慈悲赏你一发【Heal】，赶紧收工睡觉去吧！', fx: 'purify', pose: 'magic', anim: 'magic' }
    ],
    typing: [
      { tag: '😏 嘲讽手速', text: '哇哦，敲键盘这么用力，老大是在跟代码吵架吗？比和真被大青蛙追的时候还拼命呢！', fx: 'sparkle', pose: 'jump', anim: 'cheer' },
      { tag: '🤔 看不懂但嘴硬', text: '这一大串鬼画符是什么呀……咳咳！身为女神我当然全看得懂，只是懒得帮你写罢了！', fx: 'purify', pose: 'magic', anim: 'tilt' }
    ],
    idle: [
      { tag: '💤 趁机偷懒', text: '老大发呆了……嘿嘿，那我偷偷从你钱包里拿点买酒钱，应该不会被发现吧……', fx: 'zzz', pose: 'sleep', anim: 'sleep', keepRest: 'sleep' },
      { tag: '😏 嫌弃效率', text: '喂老大，盯着屏幕发呆三分钟了哦？连我这个智力值最低的女神都知道该歇会儿了呢～', fx: 'nature', pose: 'sit', anim: 'sit', keepRest: 'sit' }
    ],
    thinking: [
      { tag: '💧 反向幸运加持', text: '交给我水之女神来帮你祈福吧！……虽然我幸运值是全队最低，但应该不会更糟吧？大概！', fx: 'purify', pose: 'magic', anim: 'magic' },
      { tag: '👑 提前抢功', text: '要是待会儿一口气跑通不报错，那 100% 是本女神的神力加护哦老大！要是报错了就怪电脑！', fx: 'sparkle', pose: 'magic', anim: 'magic' }
    ]
  };

  if (SPRITES.idle) {
    document.documentElement.setAttribute('data-agy-aqua-live', '1');
    cleanups.push(() => document.documentElement.removeAttribute('data-agy-aqua-live'));
  }

  const stage = document.createElement('div');
  stage.className = 'agy-aqua-stage';
  stage.setAttribute('data-facing', 'right');
  stage.setAttribute('data-anim', 'idle');
  stage.setAttribute('data-pose', 'idle');
  stage.setAttribute('data-night', '0');
  stage.setAttribute('data-ag-no-i18n', '1');
  stage.title = '左键逗阿库娅 / 按住拎起 / 右键切换日间·夜间睡衣 ✨（连戳 3 下大哭）';

  const tiltWrap = document.createElement('div');
  tiltWrap.className = 'agy-aqua-tilt';

  const flipWrap = document.createElement('div');
  flipWrap.className = 'agy-aqua-flip';

  for (const k of ['idle', 'magic', 'cry', 'sit', 'sleep', 'jump', 'worker', 'night-idle', 'night-sit', 'night-sleep']) {
    const img = document.createElement('img');
    img.className = 'agy-aqua-sprite';
    img.setAttribute('data-k', k);
    img.alt = 'Aqua';
    img.draggable = false;
    if (SPRITES[k]) img.src = SPRITES[k];
    flipWrap.appendChild(img);
  }

  const emoteEl = document.createElement('span');
  emoteEl.className = 'agy-aqua-emote';
  emoteEl.setAttribute('aria-hidden', 'true');

  tiltWrap.appendChild(flipWrap);
  stage.append(tiltWrap, emoteEl);
  document.body?.appendChild(stage);
  cleanups.push(() => stage.remove());

  const bubble = document.createElement('div');
  bubble.className = 'agy-aqua-bubble';
  bubble.setAttribute('data-ag-no-i18n', '1');
  document.body?.appendChild(bubble);
  cleanups.push(() => bubble.remove());

  let offsetRight = 24;
  let restPose = 'sit'; // 'idle' | 'sit' | 'sleep' | 'worker'
  let lastAutoPose = 'sit';
  let currentAnim = 'sit';
  let isNightMode = false;
  let nightPref = (() => {
    try { return localStorage.getItem('agy-aqua-night-mode') || 'auto'; } catch { return 'auto'; }
  })();

  function computeNightMode() {
    if (nightPref === 'night') return true;
    if (nightPref === 'day') return false;
    const darkUi =
      document.documentElement.classList.contains('dark') ||
      Boolean(document.body?.classList.contains('dark')) ||
      document.documentElement.getAttribute('data-theme') === 'dark';
    const hour = new Date().getHours();
    return darkUi || hour >= 21 || hour < 6;
  }

  function syncNightMode() {
    const next = computeNightMode();
    if (next !== isNightMode) {
      isNightMode = next;
      stage.setAttribute('data-night', isNightMode ? '1' : '0');
      bubble.classList.toggle('night', isNightMode);
    }
  }
  syncNightMode();

  const themeObs = new MutationObserver(() => { if (!destroyed) syncNightMode(); });
  themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme'] });
  if (document.body) themeObs.observe(document.body, { attributes: true, attributeFilter: ['class', 'data-theme'] });
  cleanups.push(() => themeObs.disconnect());
  let animResetTimer = 0;
  let emoteTimer = 0;
  let bubbleHideTimer = 0;
  let lastEggAt = 0;
  let lastEggText = '';
  let thinkingMode = false;
  let isDragging = false;
  let dragHoldTimer = 0;
  let dragStartX = 0, dragStartY = 0, dragMoved = false;
  let tiltRaf = 0, mouseX = 0;
  const recentClicks = [];

  function isBusyAnim() {
    return isDragging || thinkingMode || currentAnim === 'walk' || currentAnim === 'panic' || currentAnim === 'magic' || currentAnim === 'cheer';
  }

  function applyRestPose() {
    if (destroyed || isDragging) return;
    if (thinkingMode) {
      currentAnim = 'magic';
      stage.setAttribute('data-anim', 'magic');
      stage.setAttribute('data-pose', 'magic');
      return;
    }
    const p = restPose;
    const anim = p === 'worker' ? 'work' : p;
    currentAnim = anim;
    stage.setAttribute('data-anim', anim);
    stage.setAttribute('data-pose', p);
  }

  function showEmote(symbol, ms = 1400) {
    emoteEl.textContent = symbol;
    emoteEl.classList.add('show');
    clearTimeout(emoteTimer);
    emoteTimer = setTimeout(() => {
      if (!destroyed) emoteEl.classList.remove('show');
    }, ms);
  }

  function playAquaAnim(anim, durationMs = 1200, pose = null) {
    if (destroyed) return;
    currentAnim = anim;
    stage.setAttribute('data-anim', anim);
    if (pose) stage.setAttribute('data-pose', pose);
    clearTimeout(animResetTimer);
    if (durationMs > 0) {
      animResetTimer = setTimeout(() => {
        applyRestPose();
      }, durationMs);
    }
  }

  function getAquaCoords() {
    const card = document.querySelector(COMPOSER_SEL);
    if (!card) return null;
    const r = card.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return null;
    const maxRight = Math.max(24, Math.min(260, Math.floor(r.width * 0.45)));
    const clampedRight = Math.max(12, Math.min(maxRight, offsetRight));
    const left = r.right - clampedRight - 68;
    const top = r.top - 90 + 4;
    return { left, top, cx: left + 34, cy: top + 45, maxRight, cardRight: r.right };
  }

  function syncAquaPos() {
    if (destroyed || isDragging) return;
    const pos = getAquaCoords();
    if (!pos) {
      stage.style.display = 'none';
      return;
    }
    stage.style.display = 'block';
    stage.style.left = Math.round(pos.left) + 'px';
    stage.style.top = Math.round(pos.top) + 'px';
    if (bubble.classList.contains('show')) {
      const bw = bubble.offsetWidth || 200;
      const bh = bubble.offsetHeight || 42;
      // Place compactly beside Aqua, hugging the top edge of the composer so it never covers generated messages above
      const bx = Math.max(12, Math.min(window.innerWidth - bw - 12, pos.left - bw - 6));
      const by = Math.max(12, pos.top + 86 - bh);
      bubble.style.left = Math.round(bx) + 'px';
      bubble.style.top = Math.round(by) + 'px';
    }
  }

  // Subtle lean toward cursor + Drag move
  function updateMouseTilt() {
    tiltRaf = 0;
    if (destroyed || document.hidden || isDragging) return;
    const r = stage.getBoundingClientRect();
    if (r.width <= 0) return;
    const dx = Math.max(-1, Math.min(1, (mouseX - (r.left + r.width / 2)) / 320));
    tiltWrap.style.transform = \`rotate(\${(dx * 3.5).toFixed(1)}deg)\`;
  }
  const onPointerMove = (e) => {
    mouseX = e.clientX;
    if (isDragging) {
      if (Math.hypot(e.clientX - dragStartX, e.clientY - dragStartY) > 6) dragMoved = true;
      if (dragMoved) {
        stage.style.left = Math.round(e.clientX - 34) + 'px';
        stage.style.top = Math.round(e.clientY - 24) + 'px';
      }
      return;
    }
    if (!tiltRaf) tiltRaf = requestAnimationFrame(updateMouseTilt);
  };
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  cleanups.push(() => {
    cancelAnimationFrame(tiltRaf);
    window.removeEventListener('pointermove', onPointerMove);
  });

  function spawnParticles(cx, cy, fx) {
    if (fx === 'purify') {
      const ring = document.createElement('div');
      ring.className = 'agy-aqua-ring';
      ring.style.left = Math.round(cx) + 'px';
      ring.style.top = Math.round(cy) + 'px';
      document.body?.appendChild(ring);
      setTimeout(() => ring.remove(), 950);
    }
    const sets = {
      nature: ['💧', '🌸', '✨', '🌊', '🌺', '💦'],
      purify: ['✨', '💧', '🫧', '⭐', '💎'],
      panic: ['💧', '💦', '😱', '💧', '💦'],
      zzz: ['💤', '🌙', '⭐', '☁️'],
      night: ['🌙', '⭐', '✨', '🍶', '🫧'],
      work: ['🧱', '💦', '⚒️', '✨'],
      sparkle: ['✨', '⭐', '💧', '🍶']
    };
    const glyphs = sets[fx] || sets.sparkle;
    const count = fx === 'nature' ? 8 : 5;
    for (let i = 0; i < count; i++) {
      const p = document.createElement('span');
      p.className = 'agy-aqua-particle';
      p.textContent = glyphs[i % glyphs.length];
      p.style.left = Math.round(cx + (Math.random() - 0.5) * 30) + 'px';
      p.style.top = Math.round(cy + (Math.random() - 0.5) * 26) + 'px';
      const dx = Math.round((Math.random() - 0.5) * 95);
      const dy = Math.round(-30 - Math.random() * 58);
      const rot = Math.round((Math.random() - 0.5) * 95);
      p.style.setProperty('--dx', dx + 'px');
      p.style.setProperty('--dy', dy + 'px');
      p.style.setProperty('--rot', rot + 'deg');
      p.style.setProperty('--dur', (0.85 + Math.random() * 0.45).toFixed(2) + 's');
      document.body?.appendChild(p);
      setTimeout(() => p.remove(), 1450);
    }
  }

  function pickEgg(kind) {
    const hour = new Date().getHours();
    let pool = EGGS[kind] || EGGS.general;
    if (kind === 'general' && (hour >= 23 || hour < 5) && Math.random() < 0.28) {
      pool = EGGS.lateNight;
    }
    const filtered = pool.filter(e => e.text !== lastEggText);
    const list = filtered.length ? filtered : pool;
    return list[Math.floor(Math.random() * list.length)];
  }

  function triggerAquaEgg(kind = 'general', force = false) {
    if (destroyed || document.hidden) return;
    const now = Date.now();
    if (!force && now - lastEggAt < 18000) return;
    const pos = getAquaCoords();
    if (!pos) return;

    clearSceneTimers();
    lastEggAt = now;
    const egg = pickEgg(kind);
    lastEggText = egg.text;

    bubble.innerHTML = '';
    const tag = document.createElement('span');
    tag.className = 'agy-aqua-bubble-tag';
    tag.textContent = egg.tag;
    const body = document.createElement('span');
    body.className = 'agy-aqua-bubble-body';
    body.textContent = egg.text;
    bubble.append(tag, body);

    bubble.classList.remove('panic', 'show');
    bubble.classList.toggle('night', isNightMode);
    if (egg.fx === 'panic') bubble.classList.add('panic');
    bubble.classList.add('show');
    syncAquaPos();

    if (egg.keepRest) restPose = egg.keepRest;
    const isPersistent = egg.anim === 'sit' || egg.anim === 'sleep' || egg.anim === 'work';
    const animDur = isPersistent ? 0 : egg.anim === 'panic' ? 2600 : egg.anim === 'magic' ? 2800 : egg.anim === 'cheer' ? 1200 : 1500;
    playAquaAnim(egg.anim || 'hop', animDur, egg.pose || 'idle');
    showEmote(egg.fx === 'panic' ? '💦' : egg.fx === 'nature' ? '🌸' : egg.fx === 'zzz' ? '💤' : egg.fx === 'work' ? '🧱' : '✨', 1800);
    spawnParticles(pos.cx, pos.cy, egg.fx);

    clearTimeout(bubbleHideTimer);
    bubbleHideTimer = setTimeout(() => {
      if (!destroyed) bubble.classList.remove('show', 'panic');
    }, 3600);
  }

  stage.addEventListener('mouseenter', () => {
    if (!isBusyAnim()) {
      if (restPose === 'sleep') {
        showEmote('💤', 1100);
      } else {
        playAquaAnim('pet', 580, restPose);
        showEmote(restPose === 'worker' ? '💦' : '✨', 900);
      }
    }
  });

  stage.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    clearSceneTimers();
    isDragging = true;
    dragMoved = false;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    stage.classList.add('dragging');
    try { stage.setPointerCapture(e.pointerId); } catch {}
    clearTimeout(dragHoldTimer);
    dragHoldTimer = setTimeout(() => {
      if (!destroyed && isDragging && dragMoved) {
        playAquaAnim('panic', 0, 'cry');
        triggerAquaEgg('dragged', true);
      }
    }, 160);
  });

  const endDrag = (e) => {
    if (!isDragging) return;
    clearTimeout(dragHoldTimer);
    isDragging = false;
    stage.classList.remove('dragging');
    try { stage.releasePointerCapture(e.pointerId); } catch {}
    if (dragMoved) {
      const pos = getAquaCoords();
      if (pos) {
        const newRight = pos.cardRight - (e.clientX + 34);
        offsetRight = Math.max(12, Math.min(pos.maxRight, newRight));
      }
      restPose = Math.random() < 0.5 ? 'sit' : 'idle';
      playAquaAnim('hop', 900, 'idle');
      syncAquaPos();
    } else {
      const now = Date.now();
      recentClicks.push(now);
      while (recentClicks.length && now - recentClicks[0] > 3000) recentClicks.shift();
      if (recentClicks.length >= 3) {
        recentClicks.length = 0;
        restPose = 'idle';
        triggerAquaEgg('multiPoke', true);
      } else if (restPose === 'sleep') {
        triggerAquaEgg('wakeUp', true);
      } else {
        triggerAquaEgg('general', true);
      }
    }
  };
  stage.addEventListener('pointerup', endDrag);
  stage.addEventListener('pointercancel', endDrag);

  stage.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    e.stopPropagation();
    const order = ['auto', 'night', 'day'];
    nightPref = order[(order.indexOf(nightPref) + 1) % order.length];
    try { localStorage.setItem('agy-aqua-night-mode', nightPref); } catch {}
    syncNightMode();
    const labels = {
      auto: '🌙 自动模式（深色主题 / 21:00 后自动换睡衣）',
      night: '🛌 强制夜间睡衣模式（随时看睡衣阿库娅）',
      day: '☀️ 强制日间女神装模式'
    };
    const pos = getAquaCoords();
    bubble.innerHTML = '';
    const tag = document.createElement('span');
    tag.className = 'agy-aqua-bubble-tag';
    tag.textContent = isNightMode ? '🌙 换装完成' : '☀️ 换装完成';
    const body = document.createElement('span');
    body.className = 'agy-aqua-bubble-body';
    body.textContent = labels[nightPref];
    bubble.append(tag, body);
    bubble.classList.remove('panic', 'show');
    bubble.classList.toggle('night', isNightMode);
    bubble.classList.add('show');
    if (isNightMode && !['idle', 'sit', 'sleep'].includes(restPose)) {
      restPose = 'sit';
      applyRestPose();
    }
    syncAquaPos();
    if (pos) spawnParticles(pos.cx, pos.cy, isNightMode ? 'night' : 'sparkle');
    showEmote(isNightMode ? '🌙' : '☀️', 1500);
    clearTimeout(bubbleHideTimer);
    bubbleHideTimer = setTimeout(() => {
      if (!destroyed) bubble.classList.remove('show', 'panic');
    }, 3000);
  });

  bubble.addEventListener('click', () => {
    clearTimeout(bubbleHideTimer);
    bubble.classList.remove('show', 'panic');
  });

  const SCENES = {
    worker: [
      { tag: '🧱 屑女神搬砖中', text: '哈？！凭什么掌管水的至高女神要在工地搬砖啊老大！……什么？因为昨晚酒钱赊你账上了？才没有！' },
      { tag: '⚒️ 智力锁定最低', text: '嘿咻！本女神砌的墙绝对牢不可破！……诶？老大你干嘛盯着我看，我是不是把门也给砌死了？' },
      { tag: '💦 嘴硬打工日记', text: '哼！搬砖也只是女神体察民情的修行而已！才不是为了还那一亿厄里斯的债呢，别用那种眼神看我！' }
    ],
    sit: [
      { tag: '😏 毒舌围观中', text: '喂老大，你盯着屏幕发呆好久了吧？连我这个智力值最低的女神都知道该换个思路了哦～噗嗤！' },
      { tag: '🍶 尖酸讨酒时间', text: '啧，代码写得这么慢，难怪连高级起泡酒都请不起本女神喝呢～……好啦别瞪我，赏你摸下头嘛！' },
      { tag: '👑 突然神性大发', text: '凡人老大，还不快跪下来感谢水之女神屈尊坐在你的输入框上为你祈福？顺便把零食交出来！' }
    ],
    sleep: [
      { tag: '💤 蠢萌做美梦', text: '呼呼……zzZ……只要把欠条全净化成白开水，我就没有欠债了……嘿嘿我真是天才……' },
      { tag: '🌙 梦里也在甩锅', text: '唔嗯……绝对不是我惹的祸……都是和真和老大的错……zzZ……' }
    ],
    walk: [
      { tag: '📢 强塞入教申请书', text: '老大老大！趁你现在脑子有点迷糊，快把这张阿克西斯教入教申请书签了吧！签完送高纯度肥皂哦！' },
      { tag: '😏 毒舌巡逻视察', text: '让我来视察一下～嗯嗯，这行代码写得……怎么说呢，很有凡人挣扎求生的美感呢！噗哈哈哈！' },
      { tag: '👑 女神降临巡视', text: '本女神大发慈悲路过这里！老大你是不是感动得快哭出来了？不用客气，直接打钱买酒就行！' }
    ],
    jump: [
      { tag: '🎉 得意忘形中', text: '哇哈哈哈哈！看到了吗老大！全靠本女神的绝世才华才搞定的！今晚去公会开香槟——当然你请客！' },
      { tag: '😤 踩一捧一', text: '哼！惠惠那种一天只能放一发爆裂魔法就趴地的家伙，哪有我实用！……喂，不许提宴会才艺！' },
      { tag: '✨ 神性大发时刻', text: '赞美我吧！崇拜我吧！水之女神阿库娅大人今天也是完美无瑕哒！（下一秒差点踩空）' }
    ],
    magic: [
      { tag: '🌸 毫无卵用的绝技', text: '看好了老大！终极宴会才艺——花鸟风月！！……什么？问能不能修 Bug？当然不能，但很好看对吧！' },
      { tag: '💧 Purification 事故', text: 'Purification！净化！把 Bug 统统净化掉！……诶？老大，我好像顺手把你的缓存也净化成白开水了！' },
      { tag: '✨ 反向幸运加持', text: '赏你一发【神圣祝福】！虽然我幸运值是全队最低，但给老大用应该……大概没问题吧？' }
    ],
    cry: [
      { tag: '🐸 一秒破防逃窜', text: '呜哇哇哇！！大青蛙追过来了！！刚才嘲笑你写代码慢是我不对，老大快把我塞输入框里藏起来呜呜呜！！' },
      { tag: '💸 债主上门幻觉', text: '呜呜呜老大救命！我好像看见债主拿着一亿厄里斯账单追过来了！快用你工资替女神垫一下嘛——！' },
      { tag: '😭 撒泼抱大腿', text: '呀——！！别不理我啊老大！欺负水之女神会遭天谴的！呜哇哇哇快安慰我啦——！' }
    ]
  };

  const NIGHT_SCENES = {
    sit: [
      { tag: '🍶 睡衣夜酌中', text: '哈啊～穿着睡衣晃腿喝起泡酒才是女神的夜晚！老大还在加班写 Bug 啊？真可怜呢噗嗤！' },
      { tag: '🌙 毒舌查岗', text: '都这么晚了老大还不睡，头发会掉光的哦！算了，本女神勉为其难穿睡衣陪你坐会儿吧～' }
    ],
    sleep: [
      { tag: '🛌 星月小被子', text: '呼呼……zzZ……盖上被子就听不见债主敲门了……再睡五分钟嘛老大……' },
      { tag: '💤 深夜梦呓', text: '唔嗯……把白天的报错全净化成起泡酒……嘿嘿我真是天才……zzZ……' }
    ],
    walk: [
      { tag: '🛌 抱枕头巡逻', text: '打哈欠……本女神穿着睡衣还要抱枕头巡逻，老大你是不是该发点夜宵补贴呀？' },
      { tag: '🌙 睡衣神性大发', text: '就算穿着睡衣戴着眼罩，我也是至高无上的水之女神哦！不许笑话我的睡衣！' }
    ]
  };

  let sceneTimers = [];
  function clearSceneTimers() {
    for (const id of sceneTimers) clearTimeout(id);
    sceneTimers = [];
  }
  function addSceneTimer(fn, ms) {
    const id = setTimeout(() => {
      if (!destroyed && !isDragging && !thinkingMode) fn();
    }, ms);
    sceneTimers.push(id);
    return id;
  }

  function showSceneBubble(mode, fx) {
    // Stay silent while user is typing (< 5s), while AI is generating, or randomly 55% of the time so chat stays clean
    if (thinkingMode || Date.now() - lastActivityAt < 5000 || Math.random() > 0.45) return;
    const pool = (isNightMode && NIGHT_SCENES[mode]) ? NIGHT_SCENES[mode] : SCENES[mode];
    if (!pool || !pool.length) return;
    const filtered = pool.filter(e => e.text !== lastEggText);
    const line = (filtered.length ? filtered : pool)[Math.floor(Math.random() * (filtered.length ? filtered.length : pool.length))];
    lastEggText = line.text;
    lastEggAt = Date.now();

    bubble.innerHTML = '';
    const tag = document.createElement('span');
    tag.className = 'agy-aqua-bubble-tag';
    tag.textContent = line.tag;
    const body = document.createElement('span');
    body.className = 'agy-aqua-bubble-body';
    body.textContent = line.text;
    bubble.append(tag, body);

    bubble.classList.remove('panic', 'show');
    bubble.classList.toggle('night', isNightMode);
    if (fx === 'panic') bubble.classList.add('panic');
    bubble.classList.add('show');
    syncAquaPos();

    clearTimeout(bubbleHideTimer);
    bubbleHideTimer = setTimeout(() => {
      if (!destroyed) bubble.classList.remove('show', 'panic');
    }, 3200);
  }

  function moveAquaTo(targetRight, facingHint = null) {
    const pos = getAquaCoords();
    if (!pos) return null;
    const clamped = Math.max(14, Math.min(pos.maxRight, targetRight));
    if (facingHint) {
      stage.setAttribute('data-facing', facingHint);
    } else if (Math.abs(clamped - offsetRight) > 4) {
      stage.setAttribute('data-facing', clamped > offsetRight ? 'left' : 'right');
    }
    offsetRight = clamped;
    syncAquaPos();
    return getAquaCoords();
  }

  function runPoseStory(mode) {
    const pos = getAquaCoords();
    if (!pos) return;
    clearSceneTimers();

    if (mode === 'worker') {
      // Story: Haul bricks across the composer edge, drop them off, wipe sweat, haul back!
      restPose = 'worker';
      const farSide = offsetRight > pos.maxRight * 0.5 ? 18 : Math.max(36, Math.floor(pos.maxRight * 0.82));
      playAquaAnim('walk', 0, 'worker');
      moveAquaTo(farSide);
      showEmote('🧱', 1800);
      spawnParticles(pos.cx, pos.cy, 'work');
      showSceneBubble('worker', 'work');

      addSceneTimer(() => {
        // Arrived at drop-off: pant & work animation
        const p2 = getAquaCoords();
        playAquaAnim('work', 0, 'worker');
        showEmote('💦', 1600);
        if (p2) spawnParticles(p2.cx, p2.cy, 'work');
      }, 1300);

      addSceneTimer(() => {
        // Carry another batch slightly back
        const p3 = getAquaCoords();
        if (!p3) return;
        const midSpot = Math.max(16, Math.min(p3.maxRight, farSide + (farSide > p3.maxRight * 0.5 ? -58 : 58)));
        playAquaAnim('walk', 0, 'worker');
        moveAquaTo(midSpot);
        showEmote('⚒️', 1400);
      }, 3600);

      addSceneTimer(() => {
        playAquaAnim('work', 0, 'worker');
      }, 4900);
    } else if (mode === 'sit') {
      // Story: Stroll to a comfy corner, hop onto the ledge, swing legs & peek at user
      restPose = 'sit';
      const comfySpot = Math.random() < 0.5 ? 20 : Math.max(24, Math.floor(pos.maxRight * 0.65));
      if (Math.abs(comfySpot - offsetRight) > 22) {
        playAquaAnim('walk', 0, 'idle');
        moveAquaTo(comfySpot);
        addSceneTimer(() => {
          applyRestPose();
          showEmote('🎵', 1600);
          showSceneBubble('sit', 'sparkle');
          const p2 = getAquaCoords();
          if (p2) spawnParticles(p2.cx, p2.cy, 'sparkle');
        }, 1250);
      } else {
        applyRestPose();
        showEmote('🍶', 1600);
        showSceneBubble('sit', 'sparkle');
        spawnParticles(pos.cx, pos.cy, 'sparkle');
      }
      addSceneTimer(() => {
        stage.setAttribute('data-facing', stage.getAttribute('data-facing') === 'left' ? 'right' : 'left');
        showEmote('👀', 1200);
      }, 4200);
    } else if (mode === 'sleep') {
      // Story: Curl up on the composer ledge and dream of sparkling wine with periodic Zzz
      restPose = 'sleep';
      applyRestPose();
      showEmote('💤', 2200);
      spawnParticles(pos.cx, pos.cy - 10, 'zzz');
      showSceneBubble('sleep', 'zzz');
      addSceneTimer(() => {
        const p2 = getAquaCoords();
        showEmote('🍶', 1600);
        if (p2) spawnParticles(p2.cx, p2.cy - 12, 'zzz');
      }, 3600);
      addSceneTimer(() => {
        const p3 = getAquaCoords();
        showEmote('💤', 1800);
        if (p3) spawnParticles(p3.cx, p3.cy - 12, 'zzz');
      }, 6400);
    } else if (mode === 'walk') {
      // Story: Patrol the composer edge preaching Axis Cult, stop & look around both sides
      restPose = 'idle';
      const spotA = 16 + Math.floor(Math.random() * Math.max(24, pos.maxRight - 16));
      playAquaAnim('walk', 0, 'idle');
      moveAquaTo(spotA);
      showEmote('📢', 1600);
      showSceneBubble('walk', 'sparkle');

      addSceneTimer(() => {
        playAquaAnim('tilt', 2000, 'idle');
        showEmote('👀', 1400);
      }, 1300);

      addSceneTimer(() => {
        const p2 = getAquaCoords();
        if (!p2) return;
        const spotB = Math.max(16, Math.min(p2.maxRight, spotA + (spotA > p2.maxRight * 0.5 ? -68 : 68)));
        playAquaAnim('walk', 1250, 'idle');
        moveAquaTo(spotB);
      }, 3500);
    } else if (mode === 'jump') {
      // Story: Double celebratory party jump with confetti/petals!
      restPose = Math.random() < 0.5 ? 'sit' : 'idle';
      playAquaAnim('cheer', 1050, 'jump');
      showEmote('🎉', 1600);
      spawnParticles(pos.cx, pos.cy, 'nature');
      showSceneBubble('jump', 'nature');

      addSceneTimer(() => {
        const p2 = getAquaCoords();
        stage.setAttribute('data-facing', stage.getAttribute('data-facing') === 'left' ? 'right' : 'left');
        playAquaAnim('cheer', 1050, 'jump');
        showEmote('✨', 1500);
        if (p2) spawnParticles(p2.cx, p2.cy, 'sparkle');
      }, 1250);
    } else if (mode === 'magic') {
      // Story: Float up & perform Nature's Beauty / Purification with double water rings!
      restPose = Math.random() < 0.5 ? 'sit' : 'idle';
      playAquaAnim('magic', 3400, 'magic');
      showEmote('🌸', 2000);
      spawnParticles(pos.cx, pos.cy, 'purify');
      showSceneBubble('magic', 'nature');

      addSceneTimer(() => {
        const p2 = getAquaCoords();
        if (p2) spawnParticles(p2.cx, p2.cy, 'nature');
      }, 1350);
    } else if (mode === 'cry') {
      // Story: Giant Toad chase! Scurry frantically left and right while crying!
      restPose = 'sit';
      playAquaAnim('panic', 0, 'cry');
      showEmote('🐸', 1800);
      spawnParticles(pos.cx, pos.cy, 'panic');
      showSceneBubble('cry', 'panic');

      const flee1 = offsetRight > pos.maxRight * 0.5 ? 16 : Math.max(36, Math.floor(pos.maxRight * 0.85));
      moveAquaTo(flee1);

      addSceneTimer(() => {
        const p2 = getAquaCoords();
        if (!p2) return;
        const flee2 = flee1 > p2.maxRight * 0.5 ? 20 : Math.max(36, Math.floor(p2.maxRight * 0.78));
        moveAquaTo(flee2);
        showEmote('💦', 1600);
        spawnParticles(p2.cx, p2.cy, 'panic');
      }, 1300);

      addSceneTimer(() => {
        applyRestPose();
        showEmote('😮‍💨', 1300);
      }, 2900);
    }
  }

  // Autonomous random multi-pose mini-story loop (every 9s - 14s; favors cozy pajama poses at night)
  let behaviorTimer = 0;
  function scheduleNextBehavior() {
    if (destroyed) return;
    const delay = 9000 + Math.floor(Math.random() * 5000);
    behaviorTimer = setTimeout(() => {
      if (destroyed) return;
      if (!document.hidden && !isBusyAnim()) {
        const allModes = isNightMode
          ? ['sit', 'sleep', 'walk', 'sit', 'sleep', 'magic', 'jump', 'cry']
          : ['worker', 'sit', 'sleep', 'walk', 'jump', 'magic', 'cry'];
        const pool = allModes.filter(m => m !== lastAutoPose);
        const pick = pool[Math.floor(Math.random() * pool.length)];
        lastAutoPose = pick;
        runPoseStory(pick);
      }
      scheduleNextBehavior();
    }, delay);
  }

  // Sync position, night mode & watch AI thinking state
  const pollTimer = setInterval(() => {
    if (destroyed) return;
    syncNightMode();
    syncAquaPos();
    const nowThinking = Boolean(document.querySelector('[data-testid="input-cancel-button"]'));
    if (nowThinking !== thinkingMode) {
      thinkingMode = nowThinking;
      clearSceneTimers();
      if (thinkingMode) {
        clearTimeout(animResetTimer);
        clearTimeout(bubbleHideTimer);
        bubble.classList.remove('show', 'panic');
        currentAnim = 'magic';
        stage.setAttribute('data-anim', 'magic');
        stage.setAttribute('data-pose', 'magic');
        showEmote('✨', 2000);
      } else if (!isDragging) {
        // AI finished! Celebrate with a cheerful jump, then relax into sit/idle
        restPose = Math.random() < 0.55 ? 'sit' : 'idle';
        playAquaAnim('cheer', 1100, 'jump');
        showEmote('✨', 1400);
        const pos = getAquaCoords();
        if (pos) spawnParticles(pos.cx, pos.cy, 'sparkle');
      }
    }
  }, 550);

  // Keep silent during AI streaming so bubble never blocks generated output
  let randomEggTimer = 0;
  function scheduleNextRandomEgg() {
    // Reserved for manual/click eggs; ambient bubbles are gated inside runPoseStory
  }

  syncAquaPos();
  applyRestPose();
  scheduleNextBehavior();
  scheduleNextRandomEgg();
  const introTimer = setTimeout(() => {
    if (!destroyed && !thinkingMode) {
      const startMode = isNightMode ? 'sit' : 'worker';
      lastAutoPose = startMode;
      runPoseStory(startMode);
    }
  }, 450);

  cleanups.push(() => {
    clearSceneTimers();
    clearTimeout(dragHoldTimer);
    clearInterval(pollTimer);
    clearTimeout(behaviorTimer);
    clearTimeout(randomEggTimer);
    clearTimeout(animResetTimer);
    clearTimeout(emoteTimer);
    clearTimeout(bubbleHideTimer);
    clearTimeout(introTimer);
  });

  G.__agyTypingFx = {
    version: VERSION,
    alive: true,
    highlightsSupported: supportsHighlights,
    triggerEgg: (kind) => triggerAquaEgg(kind || 'general', true),
    destroy() {
      if (destroyed) return;
      destroyed = true;
      for (const fn of cleanups) { try { fn(); } catch {} }
      delete G.__agyTypingFx;
    }
  };

  return { status: 'injected', version: VERSION, highlightsSupported: supportsHighlights };
})();`;

export const REMOVE_PAYLOAD = `(function () {
  if (globalThis.__agyTypingFx?.destroy) {
    globalThis.__agyTypingFx.destroy();
    return { status: 'removed' };
  }
  return { status: 'not-installed' };
})();`;
