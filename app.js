// ========================================================
// 微醺靈魂調酒測驗 - Cocktail Soul Personality Quiz
// Exquisite Interactive Logic, Crystal Sound & Chatroom
// ========================================================

const APP_STATE = {
  nickname: "",
  phase: "intro", // "intro" | "quiz" | "results" | "waiting" | "chatting"
  currentQuestionIndex: 0,
  answers: [], // Array of option types ('A', 'B', etc.)
  scores: { A: 0, B: 0, C: 0, D: 0, E: 0, F: 0 },
  primaryCocktail: null,
  secondaryCocktail: null,
  currentLayer: 1,
  audioEnabled: true
};

// ========================================================
// Web Audio API Synthesizer (玻璃高腳杯相碰聲音)
// ========================================================
class SoundEffects {
  constructor() {
    this.ctx = null;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  // 玻璃高腳杯相碰聲音 (Stemmed Wine/Cocktail Glass Toast)
  playGlassClink() {
    if (!APP_STATE.audioEnabled) return;
    this.init();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;

      // Dual-strike physics: Primary glass rim hit + secondary micro-rebound at +0.036s
      const strikes = [
        { time: now, fund: 2880, gainVal: 0.16 },
        { time: now + 0.036, fund: 2940, gainVal: 0.12 }
      ];

      strikes.forEach(({ time, fund, gainVal }) => {
        // 1. Crystal Rim Fundamental (Singing tone with long acoustic decay)
        const oscFund = this.ctx.createOscillator();
        const gainFund = this.ctx.createGain();
        oscFund.type = "sine";
        oscFund.frequency.setValueAtTime(fund, time);

        gainFund.gain.setValueAtTime(gainVal, time);
        gainFund.gain.exponentialRampToValueAtTime(0.0001, time + 1.6);

        oscFund.connect(gainFund);
        gainFund.connect(this.ctx.destination);
        oscFund.start(time);
        oscFund.stop(time + 1.65);

        // 2. High Inharmonic Crystal Flexural Overtones (2.76x)
        const oscOvertone = this.ctx.createOscillator();
        const gainOvertone = this.ctx.createGain();
        oscOvertone.type = "sine";
        oscOvertone.frequency.setValueAtTime(fund * 2.76, time);

        gainOvertone.gain.setValueAtTime(gainVal * 0.45, time);
        gainOvertone.gain.exponentialRampToValueAtTime(0.0001, time + 0.28);

        oscOvertone.connect(gainOvertone);
        gainOvertone.connect(this.ctx.destination);
        oscOvertone.start(time);
        oscOvertone.stop(time + 0.3);

        // 3. Crisp Rim Strike Contact Impulse
        const oscImpact = this.ctx.createOscillator();
        const gainImpact = this.ctx.createGain();
        oscImpact.type = "triangle";
        oscImpact.frequency.setValueAtTime(fund * 1.5, time);
        oscImpact.frequency.exponentialRampToValueAtTime(800, time + 0.04);

        gainImpact.gain.setValueAtTime(gainVal * 0.3, time);
        gainImpact.gain.exponentialRampToValueAtTime(0.001, time + 0.05);

        oscImpact.connect(gainImpact);
        gainImpact.connect(this.ctx.destination);
        oscImpact.start(time);
        oscImpact.stop(time + 0.06);
      });
    } catch (e) {
      console.warn("Audio playback error:", e);
    }
  }

  // Resonant glass chime for result reveal
  playCelebrationChime() {
    if (!APP_STATE.audioEnabled) return;
    this.init();
    if (!this.ctx) return;

    try {
      const frequencies = [523.25, 659.25, 783.99, 1046.5, 1318.5]; // C5, E5, G5, C6, E6
      const now = this.ctx.currentTime;

      frequencies.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + idx * 0.09);

        gain.gain.setValueAtTime(0.1, now + idx * 0.09);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.09 + 1.2);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now + idx * 0.09);
        osc.stop(now + idx * 0.09 + 1.25);
      });
    } catch (e) {
      console.warn("Audio playback error:", e);
    }
  }
}

const sfx = new SoundEffects();

// ========================================================
// Background Carbonation & Bubble Effervescence System
// ========================================================
class EffervescenceCanvas {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext("2d");
    this.particles = [];
    this.maxParticles = 38;

    this.resize();
    window.addEventListener("resize", () => this.resize());
    this.initParticles();
    this.animate();
  }

  resize() {
    if (!this.canvas) return;
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  initParticles() {
    this.particles = [];
    for (let i = 0; i < this.maxParticles; i++) {
      this.particles.push({
        x: Math.random() * this.canvas.width,
        y: Math.random() * this.canvas.height,
        radius: Math.random() * 2.5 + 0.8,
        speedY: Math.random() * 0.6 + 0.25,
        drift: Math.random() * 0.4 - 0.2,
        opacity: Math.random() * 0.4 + 0.1,
        color: Math.random() > 0.4 ? "rgba(212, 175, 55, " : "rgba(255, 255, 255, "
      });
    }
  }

  animate() {
    if (!this.ctx || !this.canvas) return;
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      p.y -= p.speedY;
      p.x += Math.sin(p.y * 0.02) * p.drift;

      if (p.y < -10) {
        p.y = this.canvas.height + 10;
        p.x = Math.random() * this.canvas.width;
      }

      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      this.ctx.fillStyle = `${p.color}${p.opacity})`;
      this.ctx.fill();
    }

    requestAnimationFrame(() => this.animate());
  }
}

// ========================================================
// Mobile URL & Standard QR Code Generator
// ========================================================
const DEFAULT_MOBILE_URL = "https://yupeiling19-design.github.io/peiling/";

function getActiveMobileURL() {
  const custom = localStorage.getItem("bar_aura_custom_url");
  if (custom && custom.trim().length > 0 && !custom.includes("yinchen.tw")) {
    return custom.trim();
  }
  // If hosted on a real public web host (not local file and not localhost)
  if (window.location.protocol.startsWith("http") &&
      !window.location.hostname.includes("localhost") &&
      !window.location.hostname.includes("127.0.0.1")) {
    return window.location.href.split("#")[0];
  }
  return DEFAULT_MOBILE_URL;
}

function renderHomepageQR(canvasId) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const size = canvas.width;
  ctx.clearRect(0, 0, size, size);

  const url = getActiveMobileURL();

  // Update URL preview text on UI
  const urlDisplay = document.getElementById("qr-target-url-text");
  if (urlDisplay) {
    urlDisplay.textContent = url;
    urlDisplay.title = url;
  }

  try {
    if (typeof qrcode === "function") {
      // Standard ISO/IEC 18004 QR Code Generator (Type 0 = auto-version, M = Medium ECC)
      const qr = qrcode(0, "M");
      qr.addData(url);
      qr.make();

      const moduleCount = qr.getModuleCount();
      const margin = 4; // Standard quiet zone
      const totalModules = moduleCount + margin * 2;
      const cellSize = Math.floor(size / totalModules);
      const actualSize = cellSize * totalModules;
      const offset = Math.floor((size - actualSize) / 2);

      // Clean White Background
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, size, size);

      // Crisp Black/Dark Mahogany QR Modules
      ctx.fillStyle = "#140d09";
      for (let row = 0; row < moduleCount; row++) {
        for (let col = 0; col < moduleCount; col++) {
          if (qr.isDark(row, col)) {
            ctx.fillRect(
              offset + (col + margin) * cellSize,
              offset + (row + margin) * cellSize,
              cellSize,
              cellSize
            );
          }
        }
      }
    }
  } catch (err) {
    console.error("Standard QR Code Generation Error:", err);
  }
}

// ========================================================
// DOM Elements Cache
// ========================================================
const DOM = {
  viewIntro: document.getElementById("view-intro"),
  viewQuiz: document.getElementById("view-quiz"),
  viewResults: document.getElementById("view-results"),
  viewChatroom: document.getElementById("view-chatroom"),
  
  btnStart: document.getElementById("btn-start-quiz"),
  inputPlayerNickname: document.getElementById("input-player-nickname"),
  loungeOnlinePill: document.getElementById("lounge-online-pill"),
  loungeOnlineText: document.getElementById("lounge-online-text"),
  btnPrev: document.getElementById("btn-prev-question"),
  btnToggleAudio: document.getElementById("btn-toggle-audio"),
  audioStatusText: document.getElementById("audio-status-text"),
  btnCopyHomeLink: document.getElementById("btn-copy-home-link"),

  // Quiz DOM
  quizPartTitle: document.getElementById("quiz-part-title"),
  progressBar: document.getElementById("progress-bar-fill"),
  progressText: document.getElementById("progress-text"),
  questionNumberBadge: document.getElementById("question-number-badge"),
  questionTitle: document.getElementById("question-title"),
  questionScenario: document.getElementById("question-scenario"),
  optionsContainer: document.getElementById("options-container"),

  // Result Tabs & Layers
  tabBtns: document.querySelectorAll(".result-tab-btn"),
  layer1: document.getElementById("result-layer-1"),
  layer2: document.getElementById("result-layer-2"),
  layer3: document.getElementById("result-layer-3"),

  // Layer 1 DOM
  glassSvgWrapper: document.getElementById("result-glass-svg"),
  resultArchetypeBadge: document.getElementById("result-archetype-badge"),
  resultNameZh: document.getElementById("result-name-zh"),
  resultNameEn: document.getElementById("result-name-en"),
  resultQuote: document.getElementById("result-quote"),
  specImpression: document.getElementById("spec-impression"),
  specIngredients: document.getElementById("spec-ingredients"),
  specFlavor: document.getElementById("spec-flavor"),
  visualTagsContainer: document.getElementById("visual-tags-container"),
  personalityTagsContainer: document.getElementById("personality-tags-container"),
  resultNarrative: document.getElementById("result-narrative"),
  secondaryPersonalityBox: document.getElementById("secondary-personality-box"),
  scoreBarsContainer: document.getElementById("score-bars-container"),

  // Layer 2 Flaws DOM
  flawHeroTitle: document.getElementById("flaw-hero-title"),
  flawKeywordsContainer: document.getElementById("flaw-keywords-container"),
  flawDescription: document.getElementById("flaw-description"),
  flawWeaknessText: document.getElementById("flaw-weakness-text"),
  flawGrowthText: document.getElementById("flaw-growth-text"),

  // Layer 3 Compatibility DOM
  pairingTraits: document.getElementById("pairing-traits"),
  pairingInnerNeeds: document.getElementById("pairing-inner-needs"),
  pairingMatchesContainer: document.getElementById("pairing-matches-container"),
  pairingChallengingContainer: document.getElementById("pairing-challenging-container"),

  // Navigation & Action Buttons
  btnGoToFlaws: document.getElementById("btn-goto-flaws"),
  btnGoToMatches: document.getElementById("btn-goto-matches"),
  btnBackToResults: document.getElementById("btn-back-to-results"),
  btnBackToFlaws: document.getElementById("btn-back-to-flaws"),
  btnRetake: document.getElementById("btn-retake-quiz"),
  btnDownloadCard: document.getElementById("btn-download-card"),
  btnShareModal: document.getElementById("btn-share-modal"),
  btnStartPartnerChat: document.getElementById("btn-start-partner-chat"),
  btnStartChallengingChat: document.getElementById("btn-start-challenging-chat"),
  btnStartOtherChat: document.getElementById("btn-start-other-chat"),
  countCompatibleOnline: document.getElementById("count-compatible-online"),
  countChallengingOnline: document.getElementById("count-challenging-online"),
  countOtherOnline: document.getElementById("count-other-online"),
  challengingModeDesc: document.getElementById("challenging-mode-desc"),

  // Invite Modal
  inviteModalOverlay: document.getElementById("invite-modal-overlay"),
  inviteModalDesc: document.getElementById("invite-modal-desc"),
  btnAcceptInvite: document.getElementById("btn-accept-invite"),
  btnDeclineInvite: document.getElementById("btn-decline-invite"),

  // Chatroom Elements
  chatPartnerName: document.getElementById("chat-partner-name"),
  chatPartnerCocktail: document.getElementById("chat-partner-cocktail"),
  chatPartnerStatusDot: document.getElementById("chat-partner-status-dot"),
  chatPartnerStatusText: document.getElementById("chat-partner-status-text"),
  partnerAvatarGlass: document.getElementById("partner-avatar-glass"),
  alsoWantTopicBadge: document.getElementById("also-want-topic-badge"),
  btnSwitchTopic: document.getElementById("btn-switch-topic"),
  chatStatusBanner: document.getElementById("chat-status-banner"),
  chatStatusBannerText: document.getElementById("chat-status-banner-text"),
  chatMatchingOverlay: document.getElementById("chat-matching-overlay"),
  matchingGlassAnim: document.getElementById("matching-glass-anim"),
  matchingTitle: document.getElementById("matching-title"),
  matchingSub: document.getElementById("matching-sub"),
  matchingDotsPulse: document.getElementById("matching-dots-pulse"),
  matchingActionsRow: document.getElementById("matching-actions-row"),
  btnRetryMatch: document.getElementById("btn-retry-match"),
  btnCancelMatch: document.getElementById("btn-cancel-match"),
  btnCancelRematch: document.getElementById("btn-cancel-rematch"),
  topicSelectionModal: document.getElementById("topic-selection-modal"),
  topicModalHeading: document.getElementById("topic-modal-heading"),
  topicModalSubheading: document.getElementById("topic-modal-subheading"),
  activeTopicDisplay: document.getElementById("active-topic-display"),
  activeTopicChooserRole: document.getElementById("active-topic-chooser-role"),
  btnTogglePrompts: document.getElementById("btn-toggle-prompts"),
  promptsToggleArrow: document.getElementById("prompts-toggle-arrow"),
  chatPromptsTray: document.getElementById("chat-prompts-tray"),
  promptsOptionsContainer: document.getElementById("prompts-options-container"),
  chatMessagesBox: document.getElementById("chat-messages-box"),
  chatInputText: document.getElementById("chat-input-text"),
  btnSendChat: document.getElementById("btn-send-chat"),
  btnLeaveChat: document.getElementById("btn-leave-chat"),

  // Modal / Toast
  modalOverlay: document.getElementById("modal-overlay"),
  modalClose: document.getElementById("modal-close"),
  btnCopyShareText: document.getElementById("btn-copy-share-text"),
  shareTextPreview: document.getElementById("share-text-preview"),
  toast: document.getElementById("toast"),
  toastMessage: document.getElementById("toast-message")
};

// ========================================================
// SVG Cocktail Glass Illustrations
// ========================================================
function getCocktailSVG(code) {
  switch (code) {
    case "A":
      return `
      <svg class="glass-svg" viewBox="0 0 140 140" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="mojitoLiquid" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#34D399" stop-opacity="0.8" />
            <stop offset="100%" stop-color="#059669" stop-opacity="0.95" />
          </linearGradient>
          <linearGradient id="glassRim" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="rgba(255,255,255,0.7)" />
            <stop offset="50%" stop-color="rgba(255,255,255,0.15)" />
            <stop offset="100%" stop-color="rgba(255,255,255,0.6)" />
          </linearGradient>
        </defs>
        <rect x="46" y="24" width="48" height="98" rx="4" fill="url(#glassRim)" stroke="rgba(255,255,255,0.5)" stroke-width="2" />
        <rect x="49" y="44" width="42" height="74" rx="2" fill="url(#mojitoLiquid)" />
        <rect x="54" y="52" width="14" height="14" rx="2" fill="rgba(255,255,255,0.4)" stroke="rgba(255,255,255,0.7)" stroke-width="1" />
        <rect x="70" y="70" width="16" height="16" rx="2" fill="rgba(255,255,255,0.35)" stroke="rgba(255,255,255,0.7)" stroke-width="1" />
        <rect x="56" y="88" width="15" height="15" rx="2" fill="rgba(255,255,255,0.35)" stroke="rgba(255,255,255,0.6)" stroke-width="1" />
        <circle cx="58" cy="74" r="2" fill="rgba(255,255,255,0.8)" />
        <circle cx="78" cy="56" r="2.5" fill="rgba(255,255,255,0.8)" />
        <circle cx="68" cy="98" r="1.8" fill="rgba(255,255,255,0.7)" />
        <path d="M72 16 C82 10 94 20 86 32 C78 30 74 22 72 16 Z" fill="#10B981" stroke="#047857" stroke-width="1" />
        <circle cx="46" cy="28" r="14" fill="#A3E635" stroke="#4D7C0F" stroke-width="2" />
        <circle cx="46" cy="28" r="10" fill="#BEF264" />
        <line x1="38" y1="28" x2="54" y2="28" stroke="#4D7C0F" stroke-width="1" />
        <line x1="46" y1="20" x2="46" y2="36" stroke="#4D7C0F" stroke-width="1" />
        <line x1="52" y1="32" x2="52" y2="114" stroke="rgba(255,255,255,0.45)" stroke-width="2" stroke-linecap="round" />
      </svg>`;

    case "B":
      return `
      <svg class="glass-svg" viewBox="0 0 140 140" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="hawaiiLiquid" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#38BDF8" />
            <stop offset="60%" stop-color="#0284C7" />
            <stop offset="100%" stop-color="#0369A1" />
          </linearGradient>
        </defs>
        <path d="M50 30 Q46 62 60 74 Q68 82 68 106 L72 106 Q72 82 80 74 Q94 62 90 30 Z" fill="rgba(255,255,255,0.12)" stroke="rgba(255,255,255,0.5)" stroke-width="2" />
        <path d="M52 44 Q49 64 61 73 Q67 80 67 100 L73 100 Q73 80 79 73 Q91 64 88 44 Z" fill="url(#hawaiiLiquid)" opacity="0.95" />
        <rect x="67" y="106" width="6" height="12" fill="rgba(255,255,255,0.4)" />
        <ellipse cx="70" cy="120" rx="22" ry="4" fill="rgba(255,255,255,0.2)" stroke="rgba(255,255,255,0.6)" stroke-width="1.5" />
        <path d="M78 12 Q94 20 106 32 L88 34 Z" fill="#F43F5E" />
        <line x1="88" y1="34" x2="72" y2="58" stroke="#FBBF24" stroke-width="2" />
        <polygon points="50,22 62,34 44,40" fill="#FACC15" stroke="#CA8A04" stroke-width="1.5" />
      </svg>`;

    case "C":
      return `
      <svg class="glass-svg" viewBox="0 0 140 140" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="margaritaLiquid" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#FEF08A" />
            <stop offset="50%" stop-color="#EAB308" />
            <stop offset="100%" stop-color="#84CC16" />
          </linearGradient>
        </defs>
        <ellipse cx="70" cy="30" rx="42" ry="7" fill="none" stroke="rgba(255,255,255,0.9)" stroke-width="3" stroke-dasharray="2 3" />
        <path d="M28 30 Q36 54 56 60 L58 72 Q64 78 68 84 L68 112 L72 112 L72 84 Q76 78 82 72 L84 60 Q104 54 112 30 Z" fill="rgba(255,255,255,0.12)" stroke="rgba(255,255,255,0.5)" stroke-width="2" />
        <path d="M34 36 Q42 54 58 60 L60 70 Q64 76 68 80 L72 80 Q76 76 80 70 L82 60 Q98 54 106 36 Z" fill="url(#margaritaLiquid)" opacity="0.9" />
        <rect x="68" y="84" width="4" height="28" fill="rgba(255,255,255,0.5)" />
        <ellipse cx="70" cy="116" rx="24" ry="4" fill="rgba(255,255,255,0.2)" stroke="rgba(255,255,255,0.6)" stroke-width="1.5" />
        <circle cx="106" cy="24" r="12" fill="#84CC16" stroke="#4D7C0F" stroke-width="1.5" />
      </svg>`;

    case "D":
      return `
      <svg class="glass-svg" viewBox="0 0 140 140" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="slingLiquid" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#FB7185" />
            <stop offset="50%" stop-color="#F43F5E" />
            <stop offset="100%" stop-color="#BE123C" />
          </linearGradient>
        </defs>
        <path d="M48 24 L52 112 Q52 118 70 118 Q88 118 88 112 L92 24 Z" fill="rgba(255,255,255,0.12)" stroke="rgba(255,255,255,0.45)" stroke-width="2" />
        <path d="M50 40 L53 110 Q53 114 70 114 Q87 114 87 110 L90 40 Z" fill="url(#slingLiquid)" opacity="0.92" />
        <ellipse cx="70" cy="40" rx="20" ry="3.5" fill="#FFE4E6" opacity="0.8" />
        <circle cx="88" cy="24" r="8" fill="#9F1239" stroke="#E11D48" stroke-width="1.5" />
        <line x1="58" y1="10" x2="72" y2="100" stroke="#FBBF24" stroke-width="3" stroke-linecap="round" />
      </svg>`;

    case "E":
      return `
      <svg class="glass-svg" viewBox="0 0 140 140" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="teaLiquid" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#F59E0B" />
            <stop offset="50%" stop-color="#D97706" />
            <stop offset="100%" stop-color="#78350F" />
          </linearGradient>
        </defs>
        <rect x="46" y="24" width="48" height="96" rx="4" fill="rgba(255,255,255,0.1)" stroke="rgba(255,255,255,0.4)" stroke-width="2" />
        <rect x="49" y="38" width="42" height="78" rx="2" fill="url(#teaLiquid)" opacity="0.95" />
        <rect x="54" y="44" width="16" height="16" rx="2" fill="rgba(255,255,255,0.3)" stroke="rgba(255,255,255,0.6)" stroke-width="1" />
        <rect x="68" y="62" width="16" height="16" rx="2" fill="rgba(255,255,255,0.25)" stroke="rgba(255,255,255,0.5)" stroke-width="1" />
        <path d="M46 24 C36 14 36 34 46 38 Z" fill="#FACC15" stroke="#CA8A04" stroke-width="1.5" />
        <line x1="82" y1="10" x2="68" y2="110" stroke="#E2E8F0" stroke-width="3" stroke-linecap="round" />
      </svg>`;

    case "F":
      return `
      <svg class="glass-svg" viewBox="0 0 140 140" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="maryLiquid" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#EF4444" />
            <stop offset="60%" stop-color="#DC2626" />
            <stop offset="100%" stop-color="#7F1D1D" />
          </linearGradient>
        </defs>
        <rect x="46" y="28" width="48" height="92" rx="3" fill="rgba(255,255,255,0.1)" stroke="rgba(255,255,255,0.4)" stroke-width="2" />
        <rect x="49" y="40" width="42" height="76" rx="2" fill="url(#maryLiquid)" opacity="0.98" />
        <path d="M72 10 L82 8 L76 70 L68 70 Z" fill="#65A30D" stroke="#3F6212" stroke-width="1.5" />
        <circle cx="44" cy="30" r="11" fill="#FACC15" stroke="#CA8A04" stroke-width="1.5" />
        <circle cx="56" cy="50" r="1" fill="#18181B" />
        <circle cx="68" cy="62" r="1.2" fill="#18181B" />
      </svg>`;

    default:
      return `<div style="font-size: 64px;">🍸</div>`;
  }
}

// ========================================================
// View Navigation
// ========================================================
function showView(viewElement) {
  [DOM.viewIntro, DOM.viewQuiz, DOM.viewResults, DOM.viewChatroom].forEach((v) => {
    if (v) v.classList.remove("active");
  });
  if (viewElement) {
    viewElement.classList.add("active");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

// Switch between Result Layers (1: Result, 2: Flaws, 3: Compatibility)
function switchResultLayer(layerNumber) {
  APP_STATE.currentLayer = layerNumber;
  sfx.playGlassClink();

  DOM.tabBtns.forEach((tab) => {
    const tabLayer = parseInt(tab.getAttribute("data-layer"), 10);
    if (tabLayer === layerNumber) {
      tab.classList.add("active");
    } else {
      tab.classList.remove("active");
    }
  });

  DOM.layer1.style.display = layerNumber === 1 ? "block" : "none";
  DOM.layer2.style.display = layerNumber === 2 ? "block" : "none";
  DOM.layer3.style.display = layerNumber === 3 ? "block" : "none";

  window.scrollTo({ top: 0, behavior: "smooth" });
}

// ========================================================
// Quiz Flow Logic (No manual tie-breaker selection)
// ========================================================
function startQuiz(isRetake = false) {
  let nick = APP_STATE.nickname;
  if (!isRetake && DOM.inputPlayerNickname) {
    nick = DOM.inputPlayerNickname.value.trim();
  } else if (!nick && DOM.inputPlayerNickname) {
    nick = DOM.inputPlayerNickname.value.trim();
  }

  if (!nick) {
    if (DOM.inputPlayerNickname) {
      DOM.inputPlayerNickname.classList.remove("error-shake");
      void DOM.inputPlayerNickname.offsetWidth;
      DOM.inputPlayerNickname.classList.add("error-shake");
      DOM.inputPlayerNickname.focus();
    }
    showToast("🍸 請先填寫你的暱稱，再進入吧檯調酒！");
    return;
  }

  APP_STATE.nickname = nick;
  try {
    sessionStorage.setItem("bar_aura_nickname", nick);
  } catch (e) {}

  sfx.playGlassClink();
  APP_STATE.currentQuestionIndex = 0;
  APP_STATE.answers = [];
  APP_STATE.scores = { A: 0, B: 0, C: 0, D: 0, E: 0, F: 0 };
  APP_STATE.phase = "quiz";
  publishPresenceNow();
  renderCurrentQuestion();
  showView(DOM.viewQuiz);
}

function renderCurrentQuestion() {
  const qIndex = APP_STATE.currentQuestionIndex;
  const qData = QUIZ_DATA.questions[qIndex];
  if (!qData) return;

  const part = QUIZ_DATA.parts.find((p) => qData.id >= p.range[0] && qData.id <= p.range[1]);
  if (part) {
    DOM.quizPartTitle.textContent = part.title;
  }

  const progressPercent = ((qIndex + 1) / QUIZ_DATA.questions.length) * 100;
  DOM.progressBar.style.width = `${progressPercent}%`;
  DOM.progressText.textContent = `${qIndex + 1} / 15`;

  const padNum = (qIndex + 1).toString().padStart(2, "0");
  DOM.questionNumberBadge.textContent = `✦ 微醺情境 ${padNum} / 15 ✦`;
  DOM.questionTitle.textContent = qData.title;
  DOM.questionScenario.textContent = qData.scenario;

  DOM.optionsContainer.innerHTML = "";
  const romanLabels = ["I", "II", "III", "IV"];
  qData.options.forEach((opt, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "option-btn";
    btn.setAttribute("data-type", opt.type);

    btn.innerHTML = `
      <div class="option-indicator">${romanLabels[idx]}</div>
      <div class="option-text">${opt.text}</div>
    `;

    btn.addEventListener("click", () => handleSelectOption(opt.type));
    DOM.optionsContainer.appendChild(btn);
  });

  DOM.btnPrev.disabled = qIndex === 0;
}

function handleSelectOption(type) {
  sfx.playGlassClink();
  APP_STATE.answers[APP_STATE.currentQuestionIndex] = type;

  if (APP_STATE.currentQuestionIndex < QUIZ_DATA.questions.length - 1) {
    APP_STATE.currentQuestionIndex++;
    renderCurrentQuestion();
  } else {
    finalizeResults();
  }
}

function handlePreviousQuestion() {
  if (APP_STATE.currentQuestionIndex > 0) {
    sfx.playGlassClink();
    APP_STATE.currentQuestionIndex--;
    renderCurrentQuestion();
  }
}

// Calculate scores and determine Primary & Secondary (NO user selection)
function finalizeResults() {
  const scores = { A: 0, B: 0, C: 0, D: 0, E: 0, F: 0 };
  APP_STATE.answers.forEach((ans) => {
    if (scores[ans] !== undefined) {
      scores[ans]++;
    }
  });
  APP_STATE.scores = scores;

  // Sort personalities by score descending
  // Deterministic automatic tie-breaker: compare Part 5 (Q13-15) core values answers, then Part 4
  const sorted = Object.keys(scores).sort((x, y) => {
    if (scores[y] !== scores[x]) {
      return scores[y] - scores[x];
    }
    const xP5 = APP_STATE.answers.slice(12).filter((a) => a === x).length;
    const yP5 = APP_STATE.answers.slice(12).filter((a) => a === y).length;
    if (yP5 !== xP5) return yP5 - xP5;

    const xP4 = APP_STATE.answers.slice(9, 12).filter((a) => a === x).length;
    const yP4 = APP_STATE.answers.slice(9, 12).filter((a) => a === y).length;
    if (yP4 !== xP4) return yP4 - xP4;

    return x.localeCompare(y);
  });

  const primaryCode = sorted[0];
  const secondaryCode = sorted[1];
  displayResults(primaryCode, secondaryCode);
}

// ========================================================
// Result Rendering (Layer 1, 2, 3)
// ========================================================
function displayResults(primaryCode, secondaryCode) {
  sfx.playCelebrationChime();
  const primary = QUIZ_DATA.cocktails[primaryCode];
  const secondary = QUIZ_DATA.cocktails[secondaryCode];
  APP_STATE.primaryCocktail = primary;
  APP_STATE.secondaryCocktail = secondary;
  APP_STATE.phase = "results";
  publishPresenceNow();

  // Apply Theme CSS Variables
  const root = document.documentElement;
  root.style.setProperty("--theme-color", primary.themeColor);
  root.style.setProperty("--theme-glow", primary.glowColor);
  root.style.setProperty("--theme-gradient", primary.themeGradient);
  root.style.setProperty("--badge-bg", primary.badgeBg);
  root.style.setProperty("--badge-border", primary.badgeBorder);

  // --- LAYER 1: 主要人格結果 ---
  DOM.glassSvgWrapper.innerHTML = getCocktailSVG(primary.code);
  const nickPrefix = APP_STATE.nickname ? `${APP_STATE.nickname} 的靈魂調酒｜` : "";
  DOM.resultArchetypeBadge.textContent = `🍸 ${nickPrefix}${primary.archetypeFull}`;
  DOM.resultNameZh.textContent = primary.name;
  DOM.resultNameEn.textContent = primary.enName;
  DOM.resultQuote.textContent = primary.quote;

  DOM.specImpression.textContent = primary.visualImpression;
  DOM.specIngredients.textContent = primary.ingredients;
  DOM.specFlavor.textContent = primary.flavorFeel;

  DOM.visualTagsContainer.innerHTML = primary.visualKeywords
    .map((k) => `<span class="mini-tag">#${k}</span>`)
    .join("");
  DOM.personalityTagsContainer.innerHTML = primary.personalityKeywords
    .map((k) => `<span class="mini-tag">#${k}</span>`)
    .join("");

  DOM.resultNarrative.textContent = primary.personification;

  DOM.secondaryPersonalityBox.innerHTML = `
    <div class="secondary-personality-badge">
      <span class="secondary-dot" style="background: ${secondary.themeColor}"></span>
      <div>
        <div style="font-family: var(--font-display); font-size: 0.82rem; color: var(--gold-light); text-transform: uppercase; letter-spacing: 0.1em;">SECONDARY SPIRIT // 次要調酒特質</div>
        <strong style="color: #ffffff; font-size: 1.1rem; font-family: var(--font-serif);">${secondary.name}｜${secondary.archetype} (${APP_STATE.scores[secondary.code]}/10分)</strong>
        <p style="color: #94a3b8; font-size: 0.9rem; margin-top: 4px; line-height: 1.6;">代表你在展現「${primary.archetype}」核心風貌的同時，內心亦蘊含著「${secondary.archetype}」的迷人特質。</p>
      </div>
    </div>
  `;

  renderScoreBars();

  // --- LAYER 2: 性格缺陷 ---
  DOM.flawHeroTitle.textContent = `${primary.name}｜${primary.flaws.title}`;
  DOM.flawKeywordsContainer.innerHTML = primary.flaws.keywords
    .map((k) => `<span class="flaw-pill">${k}</span>`)
    .join("");
  DOM.flawDescription.textContent = primary.flaws.description;
  DOM.flawWeaknessText.textContent = primary.flaws.weakness;
  DOM.flawGrowthText.textContent = primary.flaws.growth;

  // --- LAYER 3: 配對分析 ---
  DOM.pairingTraits.textContent = primary.compatibility.traits;
  DOM.pairingInnerNeeds.textContent = primary.compatibility.innerNeeds;

  DOM.pairingMatchesContainer.innerHTML = primary.compatibility.matches
    .map((m) => `
      <div class="pairing-card good">
        <div class="pairing-header">
          <div>
            <div class="pairing-title">${m.name} <span class="pairing-archetype">｜${m.archetype}</span></div>
          </div>
          <span class="pairing-status-badge">✨ 絕佳共飲夥伴</span>
        </div>
        <p class="pairing-reason">${m.reason}</p>
      </div>
    `)
    .join("");

  const c = primary.compatibility.challenging;
  DOM.pairingChallengingContainer.innerHTML = `
    <div class="pairing-card challenge">
      <div class="pairing-header">
        <div>
          <div class="pairing-title">${c.name} <span class="pairing-archetype">｜${c.archetype}</span></div>
        </div>
        <span class="pairing-status-badge">⚡ 潛在摩擦特調</span>
      </div>
      <p class="pairing-reason">${c.reason}</p>
    </div>
  `;

  if (DOM.challengingModeDesc) {
    DOM.challengingModeDesc.textContent = `不相符對象：${c.name}｜${c.archetype}（與目前在線的不相符類型玩家開啟磨合對話）`;
  }
  updateLayer3OnlineCounts();

  switchResultLayer(1);
  showView(DOM.viewResults);
}

function renderScoreBars() {
  const allCodes = ["A", "B", "C", "D", "E", "F"];
  DOM.scoreBarsContainer.innerHTML = "";

  allCodes.forEach((code) => {
    const drink = QUIZ_DATA.cocktails[code];
    const score = APP_STATE.scores[code] || 0;
    const percent = (score / 10) * 100;

    const row = document.createElement("div");
    row.className = "score-bar-row";
    row.innerHTML = `
      <div style="color: ${drink.themeColor}; font-weight: 700; font-family: var(--font-serif);">${drink.name}</div>
      <div class="score-bar-bg">
        <div class="score-bar-active" style="width: ${percent}%; background: ${drink.themeColor}; box-shadow: 0 0 10px ${drink.glowColor};"></div>
      </div>
      <div style="color: var(--gold-light); text-align: right; font-weight: 600; font-family: var(--font-display);">${score}/10</div>
    `;
    DOM.scoreBarsContainer.appendChild(row);
  });
}

// ========================================================
// Downloadable High-Res Poster Card Generator
// ========================================================
function generateDownloadableCard() {
  const p = APP_STATE.primaryCocktail;
  if (!p) return;

  const canvas = document.getElementById("export-card-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  const W = 800;
  const H = 1200;
  canvas.width = W;
  canvas.height = H;

  // Background
  const bgGrad = ctx.createRadialGradient(W / 2, 350, 50, W / 2, H / 2, 700);
  bgGrad.addColorStop(0, "#162035");
  bgGrad.addColorStop(0.5, "#0b0f19");
  bgGrad.addColorStop(1, "#05070d");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // Borders
  ctx.strokeStyle = "#d4af37";
  ctx.lineWidth = 3;
  ctx.strokeRect(30, 30, W - 60, H - 60);

  ctx.strokeStyle = "rgba(212, 175, 55, 0.4)";
  ctx.lineWidth = 1;
  ctx.strokeRect(40, 40, W - 80, H - 80);

  // Header & Title
  ctx.fillStyle = "#d4af37";
  ctx.font = "bold 15px 'Cinzel', serif";
  ctx.textAlign = "center";
  const headerNick = APP_STATE.nickname ? `BAR AURA // ${APP_STATE.nickname} 的微醺靈魂` : "✦ BAR AURA SPECIAL RESERVE // SOUL SPIRIT ✦";
  ctx.fillText(headerNick, W / 2, 80);

  ctx.fillStyle = p.themeColor;
  ctx.font = "bold 20px 'Noto Serif TC', serif";
  ctx.fillText(`【 ${p.archetypeFull} 】`, W / 2, 120);

  ctx.fillStyle = "#ffffff";
  ctx.font = "900 52px 'Noto Serif TC', serif";
  ctx.fillText(p.name, W / 2, 185);

  ctx.fillStyle = "#fef08a";
  ctx.font = "bold 18px 'Cinzel', serif";
  ctx.fillText(p.enName.toUpperCase(), W / 2, 220);

  // Glow Halo & Glass Icon
  const haloGrad = ctx.createRadialGradient(W / 2, 360, 20, W / 2, 360, 140);
  haloGrad.addColorStop(0, p.glowColor);
  haloGrad.addColorStop(1, "transparent");
  ctx.fillStyle = haloGrad;
  ctx.beginPath();
  ctx.arc(W / 2, 360, 140, 0, Math.PI * 2);
  ctx.fill();

  ctx.font = "78px sans-serif";
  ctx.fillText("🍸", W / 2, 385);

  // Quote Box
  const quoteBoxY = 510;
  ctx.fillStyle = "rgba(10, 14, 24, 0.75)";
  ctx.fillRect(80, quoteBoxY, W - 160, 100);
  ctx.strokeStyle = "#d4af37";
  ctx.lineWidth = 1;
  ctx.strokeRect(80, quoteBoxY, W - 160, 100);
  ctx.fillStyle = p.themeColor;
  ctx.fillRect(80, quoteBoxY, 6, 100);

  ctx.fillStyle = "#ffffff";
  ctx.font = "italic 600 21px 'Noto Serif TC', serif";
  ctx.fillText(p.quote, W / 2, quoteBoxY + 58);

  // Specs
  const specsY = 660;
  ctx.fillStyle = "#fef08a";
  ctx.font = "bold 15px 'Cinzel', serif";
  ctx.textAlign = "left";
  ctx.fillText("✦ 原料意象：", 90, specsY);
  ctx.fillStyle = "#cbd5e1";
  ctx.font = "16px 'Noto Sans TC', sans-serif";
  ctx.fillText(p.ingredients, 210, specsY);

  ctx.fillStyle = "#fef08a";
  ctx.font = "bold 15px 'Cinzel', serif";
  ctx.fillText("✦ 口感風味：", 90, specsY + 38);
  ctx.fillStyle = "#cbd5e1";
  ctx.font = "16px 'Noto Sans TC', sans-serif";
  ctx.fillText(p.flavorFeel, 210, specsY + 38);

  ctx.fillStyle = "#fef08a";
  ctx.font = "bold 15px 'Cinzel', serif";
  ctx.fillText("✦ 人格關鍵字：", 90, specsY + 76);
  ctx.fillStyle = p.themeColor;
  ctx.font = "bold 16px 'Noto Sans TC', sans-serif";
  ctx.fillText(p.personalityKeywords.map((k) => `#${k}`).join("   "), 210, specsY + 76);

  // Bar spectrum
  const barStartY = 810;
  ctx.fillStyle = "#d4af37";
  ctx.font = "bold 16px 'Cinzel', serif";
  ctx.fillText("✦ 六維調酒風味分佈 ✦", 90, barStartY);

  const codes = ["A", "B", "C", "D", "E", "F"];
  codes.forEach((cd, i) => {
    const item = QUIZ_DATA.cocktails[cd];
    const score = APP_STATE.scores[cd] || 0;
    const rowY = barStartY + 32 + i * 36;

    ctx.fillStyle = item.themeColor;
    ctx.font = "bold 15px 'Noto Serif TC', serif";
    ctx.textAlign = "left";
    ctx.fillText(item.name, 90, rowY + 12);

    ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
    ctx.fillRect(210, rowY, 440, 12);

    const fillW = (score / 10) * 440;
    ctx.fillStyle = item.themeColor;
    ctx.fillRect(210, rowY, fillW, 12);

    ctx.fillStyle = "#fef08a";
    ctx.font = "bold 14px 'Cinzel', serif";
    ctx.textAlign = "right";
    ctx.fillText(`${score}/10`, 710, rowY + 12);
  });

  // Footer
  const footerY = 1130;
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(212, 175, 55, 0.7)";
  ctx.font = "14px 'Cinzel', serif";
  ctx.fillText("BAR AURA // 探索你的內在調酒靈魂", W / 2, footerY + 10);

  try {
    const imageURL = canvas.toDataURL("image/png");
    const downloadLink = document.createElement("a");
    downloadLink.download = `BAR_AURA_調酒人格_${p.name}.png`;
    downloadLink.href = imageURL;
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
    showToast("🎉 專屬調酒卡已成功生成並下載！");
  } catch (err) {
    console.error("Canvas export error:", err);
    showToast("⚠️ 下載失敗，請使用螢幕截圖儲存");
  }
}

// ========================================================
// Real-Time Multi-Device Player Matchmaking & Chatroom
// (MQTT over WSS + Local BroadcastChannel, Zero Bots)
// ========================================================
const MQTT_BROKERS = [
  "wss://mqtt.eclipseprojects.io/mqtt",
  "wss://broker.hivemq.com:8884/mqtt"
];
const MQTT_PREFIX = "bar-aura/yupeiling19-design/peiling/v2";
const MATCH_INVITE_TIMEOUT_MS = 30000;
const PEER_STALE_TIMEOUT_MS = 60000;
const MATCH_STATES = new Set([
  "idle",
  "searching",
  "inviting",
  "waiting_acceptance",
  "connecting",
  "connected",
  "reconnecting",
  "ended"
]);

function getOrCreateTabUserId() {
  try {
    const existing = sessionStorage.getItem("bar_aura_tab_uid");
    if (existing) return existing;
    const uid = "u_" + Math.random().toString(36).substring(2, 9) + "_" + Date.now().toString(36).slice(-4);
    sessionStorage.setItem("bar_aura_tab_uid", uid);
    return uid;
  } catch (e) {
    return "u_" + Math.random().toString(36).substring(2, 9) + "_" + Date.now().toString(36).slice(-4);
  }
}

function escapeHTML(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function createMsgId() {
  return CHAT_STATE.myUserId + "_" + Date.now().toString(36) + "_" + Math.random().toString(36).substring(2, 7);
}

const CHAT_STATE = {
  myUserId: getOrCreateTabUserId(),
  mqttClient: null,
  mqttConnected: false,
  mqttInitialized: false,
  mqttSubscriptions: new Set(),
  brokerIndex: 0,
  broadcastChannel: null,

  onlinePeers: new Map(), // userId -> { ..., _receivedAt }
  seenMsgIds: new Set(),
  recentlyRejected: new Map(), // userId -> expiryTs
  knownOffers: new Map(),
  presenceSeq: 0,

  matchMode: "compatible", // "compatible" | "challenging" | "other"
  matchState: "idle",
  partner: null, // { id, nickname, cocktail }
  roomId: null,
  roomHandshake: null,
  roomJoinedAt: 0,
  lastPartnerActivityAt: 0,
  roomPingTimer: null,
  partnerExitGraceTimer: null,
  pendingExitReason: null,

  pendingOffer: null, // { offerId, targetId, roomId, matchMode, timer }
  incomingInvite: null, // { fromUser, offerId, roomId, matchMode }

  activeTopicId: null,
  alsoWantTopicId: null,
  topicChooser: null, // "me" | "partner"
  alsoTopicOwner: null, // "me" | "partner"
  firstSelectionMeta: null, // { topicId, ownerId, ts }
  isPromptsOpen: true,

  matchSearchTimer: null,
  heartbeatTimer: null,
  cleanupTimer: null,
  exitPublished: false,
  lastRematchAt: 0
};

function setMatchState(state, publish = true) {
  if (!MATCH_STATES.has(state)) throw new Error(`Unknown matchmaking state: ${state}`);
  CHAT_STATE.matchState = state;
  if (publish) publishPresenceNow();
}

function clearOfferTimers(offer) {
  if (!offer) return;
  clearTimeout(offer.timer);
  clearInterval(offer.countdownTimer);
}

function clearIncomingInvite() {
  if (!CHAT_STATE.incomingInvite) return;
  clearTimeout(CHAT_STATE.incomingInvite.timer);
  CHAT_STATE.incomingInvite = null;
}

function setChatConnectionStatus(status, message) {
  if (DOM.chatPartnerStatusDot) {
    DOM.chatPartnerStatusDot.className = `status-dot ${status}`;
  }
  if (DOM.chatPartnerStatusText) DOM.chatPartnerStatusText.textContent = message;
}

function updateInviteCountdown(offer) {
  if (!offer || CHAT_STATE.pendingOffer !== offer) return;
  const seconds = Math.max(0, Math.ceil((offer.expiresAt - Date.now()) / 1000));
  if (DOM.matchingSub) DOM.matchingSub.textContent = `等待對方接受邀請：${seconds} 秒`;
}

function subscribeMqttTopic(topic) {
  const client = CHAT_STATE.mqttClient;
  if (!client || !CHAT_STATE.mqttConnected || CHAT_STATE.mqttSubscriptions.has(topic)) return;
  CHAT_STATE.mqttSubscriptions.add(topic);
  client.subscribe(topic, { qos: 1 }, (error) => {
    if (error) CHAT_STATE.mqttSubscriptions.delete(topic);
  });
}

function unsubscribeMqttTopic(topic) {
  const client = CHAT_STATE.mqttClient;
  if (!client || !CHAT_STATE.mqttSubscriptions.has(topic)) return;
  CHAT_STATE.mqttSubscriptions.delete(topic);
  client.unsubscribe(topic);
}

function markMsgSeen(msgId) {
  if (!msgId) return false;
  if (CHAT_STATE.seenMsgIds.has(msgId)) return true;
  CHAT_STATE.seenMsgIds.add(msgId);
  if (CHAT_STATE.seenMsgIds.size > 500) {
    const first = CHAT_STATE.seenMsgIds.values().next().value;
    CHAT_STATE.seenMsgIds.delete(first);
  }
  return false;
}

function buildPresencePayload() {
  const p = APP_STATE.primaryCocktail;
  CHAT_STATE.presenceSeq += 1;
  return {
    userId: CHAT_STATE.myUserId,
    nickname: APP_STATE.nickname || "訪客",
    phase: APP_STATE.phase,
    matchMode: APP_STATE.phase === "waiting" ? CHAT_STATE.matchMode : null,
    matchState: CHAT_STATE.matchState,
    cocktailCode: p ? p.code : null,
    compatibleCodes: p ? p.compatibility.matches.map((m) => m.type) : [],
    roomId: CHAT_STATE.roomId || null,
    seq: CHAT_STATE.presenceSeq,
    ts: Date.now()
  };
}

function publishPresenceNow() {
  const payload = buildPresencePayload();
  if (CHAT_STATE.mqttClient && CHAT_STATE.mqttConnected) {
    try {
      CHAT_STATE.mqttClient.publish(
        `${MQTT_PREFIX}/presence/${CHAT_STATE.myUserId}`,
        JSON.stringify(payload),
        { retain: true, qos: 0 }
      );
    } catch (e) {}
  }
  if (CHAT_STATE.broadcastChannel) {
    try {
      CHAT_STATE.broadcastChannel.postMessage({
        type: "BC_PRESENCE",
        peer: payload
      });
    } catch (e) {}
  }
}

function clearPresenceOnExit() {
  if (CHAT_STATE.exitPublished) return;
  CHAT_STATE.exitPublished = true;
  if (CHAT_STATE.roomId && CHAT_STATE.partner) {
    sendRoomEvent({
      type: "PARTNER_EXIT",
      fromId: CHAT_STATE.myUserId,
      msgId: createMsgId()
    });
  }
  if (CHAT_STATE.mqttClient && CHAT_STATE.mqttConnected) {
    try {
      CHAT_STATE.mqttClient.publish(
        `${MQTT_PREFIX}/presence/${CHAT_STATE.myUserId}`,
        "",
        { retain: true, qos: 0 }
      );
    } catch (e) {}
  }
  if (CHAT_STATE.broadcastChannel) {
    try {
      CHAT_STATE.broadcastChannel.postMessage({
        type: "BC_PRESENCE_OFF",
        userId: CHAT_STATE.myUserId
      });
    } catch (e) {}
  }
}

function sendSignalToPeer(targetUserId, signalObj) {
  const packet = Object.assign({}, signalObj, {
    fromId: CHAT_STATE.myUserId,
    msgId: signalObj.msgId || createMsgId(),
    ts: Date.now()
  });

  if (CHAT_STATE.mqttClient && CHAT_STATE.mqttConnected) {
    try {
      CHAT_STATE.mqttClient.publish(
        `${MQTT_PREFIX}/signal/${targetUserId}`,
        JSON.stringify(packet),
        { retain: false, qos: 1 }
      );
    } catch (e) {}
  }
  if (CHAT_STATE.broadcastChannel) {
    try {
      CHAT_STATE.broadcastChannel.postMessage({
        type: "BC_SIGNAL",
        targetUserId,
        packet
      });
    } catch (e) {}
  }
}

function sendRoomEvent(eventObj) {
  if (!CHAT_STATE.roomId) return;
  const packet = Object.assign({}, eventObj, {
    fromId: CHAT_STATE.myUserId,
    roomId: CHAT_STATE.roomId,
    msgId: eventObj.msgId || createMsgId(),
    ts: eventObj.ts || Date.now()
  });

  if (CHAT_STATE.mqttClient && CHAT_STATE.mqttConnected) {
    try {
      CHAT_STATE.mqttClient.publish(
        `${MQTT_PREFIX}/room/${CHAT_STATE.roomId}`,
        JSON.stringify(packet),
        { retain: false, qos: 1 }
      );
    } catch (e) {}
  }
  if (CHAT_STATE.broadcastChannel) {
    try {
      CHAT_STATE.broadcastChannel.postMessage({
        type: "BC_ROOM",
        roomId: CHAT_STATE.roomId,
        packet
      });
    } catch (e) {}
  }
}

function initRealtimeEngine() {
  if (CHAT_STATE.mqttInitialized) return;
  CHAT_STATE.mqttInitialized = true;

  // 1. BroadcastChannel for same-browser tabs
  if (typeof BroadcastChannel !== "undefined") {
    CHAT_STATE.broadcastChannel = new BroadcastChannel("bar_aura_peiling_v2_local");
    CHAT_STATE.broadcastChannel.onmessage = (event) => {
      const msg = event.data;
      if (!msg) return;
      if (msg.type === "BC_PRESENCE" && msg.peer) {
        handlePeerPresence(msg.peer);
      } else if (msg.type === "BC_HELLO") {
        publishPresenceNow();
      } else if (msg.type === "BC_PRESENCE_OFF" && msg.userId) {
        handlePeerOffline(msg.userId);
      } else if (msg.type === "BC_SIGNAL" && msg.targetUserId === CHAT_STATE.myUserId && msg.packet) {
        handleSignalPacket(msg.packet);
      } else if (msg.type === "BC_ROOM" && msg.roomId === CHAT_STATE.roomId && msg.packet) {
        handleRoomPacket(msg.packet);
      }
    };
    try {
      CHAT_STATE.broadcastChannel.postMessage({ type: "BC_HELLO", userId: CHAT_STATE.myUserId });
    } catch (e) {}
  }

  // 2. MQTT over WSS for real cross-device players
  connectMqttWithFallback(0);

  // 3. Heartbeat & stale peer cleanup
  clearInterval(CHAT_STATE.heartbeatTimer);
  CHAT_STATE.heartbeatTimer = setInterval(() => {
    publishPresenceNow();
  }, 8000);

  clearInterval(CHAT_STATE.cleanupTimer);
  CHAT_STATE.cleanupTimer = setInterval(() => {
    const now = Date.now();
    let changed = false;
    CHAT_STATE.onlinePeers.forEach((peer, uid) => {
      const lastSeen = peer._receivedAt || 0;
      if (now - lastSeen > PEER_STALE_TIMEOUT_MS) {
        CHAT_STATE.onlinePeers.delete(uid);
        changed = true;
        if (
          CHAT_STATE.mqttConnected &&
          CHAT_STATE.matchState === "connected" &&
          CHAT_STATE.partner &&
          CHAT_STATE.partner.id === uid &&
          APP_STATE.phase === "chatting"
        ) {
          scheduleOrTriggerPartnerExit("對方連線逾時已離開");
        }
      }
    });
    CHAT_STATE.recentlyRejected.forEach((exp, uid) => {
      if (now > exp) CHAT_STATE.recentlyRejected.delete(uid);
    });
    CHAT_STATE.knownOffers.forEach((expiresAt, offerId) => {
      if (now > expiresAt) CHAT_STATE.knownOffers.delete(offerId);
    });
    if (
      CHAT_STATE.mqttConnected &&
      CHAT_STATE.matchState === "connected" &&
      CHAT_STATE.partner &&
      APP_STATE.phase === "chatting" &&
      now - CHAT_STATE.lastPartnerActivityAt > PEER_STALE_TIMEOUT_MS &&
      now - CHAT_STATE.roomJoinedAt >= 10000
    ) {
      scheduleOrTriggerPartnerExit("對方連線逾時已離開");
    }
    if (changed) {
      updateLoungeOnlineUI();
      updateLayer3OnlineCounts();
    }
  }, 4000);
}

function connectMqttWithFallback(brokerIdx) {
  if (CHAT_STATE.mqttClient && brokerIdx === CHAT_STATE.brokerIndex) return;
  if (typeof mqtt === "undefined" || typeof mqtt.connect !== "function") {
    updateLoungeOnlineUI();
    return;
  }
  if (brokerIdx >= MQTT_BROKERS.length) {
    CHAT_STATE.mqttConnected = false;
    updateLoungeOnlineUI();
    return;
  }

  CHAT_STATE.brokerIndex = brokerIdx;
  const brokerUrl = MQTT_BROKERS[brokerIdx];
  let didEverConnect = false;
  let fallbackStarted = false;
  let client;
  const tryFallback = () => {
    if (didEverConnect || fallbackStarted) return;
    fallbackStarted = true;
    try { client.end(true); } catch (e) {}
    connectMqttWithFallback(brokerIdx + 1);
  };

  try {
    client = mqtt.connect(brokerUrl, {
      clientId: "baraura_" + CHAT_STATE.myUserId,
      clean: true,
      resubscribe: false,
      connectTimeout: 7000,
      keepalive: 20,
      reconnectPeriod: 4000,
      will: {
        topic: `${MQTT_PREFIX}/presence/${CHAT_STATE.myUserId}`,
        payload: "",
        retain: true,
        qos: 0
      }
    });

    CHAT_STATE.mqttClient = client;

    client.on("connect", () => {
      didEverConnect = true;
      CHAT_STATE.mqttConnected = true;
      subscribeMqttTopic(`${MQTT_PREFIX}/presence/+`);
      subscribeMqttTopic(`${MQTT_PREFIX}/signal/${CHAT_STATE.myUserId}`);
      if (CHAT_STATE.roomId) {
        subscribeMqttTopic(`${MQTT_PREFIX}/room/${CHAT_STATE.roomId}`);
      }
      if (CHAT_STATE.matchState === "reconnecting") {
        setMatchState("connected", false);
        if (DOM.chatStatusBanner) DOM.chatStatusBanner.style.display = "none";
        setChatConnectionStatus("online", "真人即時連線中");
      } else if (CHAT_STATE.matchState === "connecting" && CHAT_STATE.roomHandshake) {
        if (CHAT_STATE.roomHandshake.role === "initiator") {
          sendRoomHandshakeSignal("MATCH_CONFIRM");
        } else {
          sendRoomHandshakeSignal("MATCH_READY");
        }
      }
      publishPresenceNow();
      updateLoungeOnlineUI();
    });

    client.on("message", (topic, payloadBuf) => {
      const payloadStr = payloadBuf ? payloadBuf.toString() : "";
      const presencePrefix = `${MQTT_PREFIX}/presence/`;
      const mySignalTopic = `${MQTT_PREFIX}/signal/${CHAT_STATE.myUserId}`;
      const myRoomTopic = CHAT_STATE.roomId ? `${MQTT_PREFIX}/room/${CHAT_STATE.roomId}` : null;

      if (topic.startsWith(presencePrefix)) {
        const peerId = topic.slice(presencePrefix.length);
        if (!peerId || peerId === CHAT_STATE.myUserId) return;
        if (!payloadStr) {
          handlePeerOffline(peerId);
        } else {
          try {
            const peer = JSON.parse(payloadStr);
            handlePeerPresence(peer);
          } catch (e) {}
        }
      } else if (topic === mySignalTopic) {
        try {
          handleSignalPacket(JSON.parse(payloadStr));
        } catch (e) {}
      } else if (myRoomTopic && topic === myRoomTopic) {
        try {
          handleRoomPacket(JSON.parse(payloadStr));
        } catch (e) {}
      }
    });

    client.on("offline", () => {
      CHAT_STATE.mqttConnected = false;
      CHAT_STATE.mqttSubscriptions.clear();
      if (CHAT_STATE.matchState === "connected" && CHAT_STATE.roomId) {
        setMatchState("reconnecting", false);
        if (DOM.chatStatusBanner && DOM.chatStatusBannerText) {
          DOM.chatStatusBanner.style.display = "flex";
          DOM.chatStatusBannerText.textContent = "連線暫時中斷，正在重新連線";
        }
        setChatConnectionStatus("connecting", "連線暫時中斷，正在重新連線");
      }
      updateLoungeOnlineUI();
    });

    client.on("error", () => {
      tryFallback();
    });

    client.on("close", () => {
      CHAT_STATE.mqttConnected = false;
      CHAT_STATE.mqttSubscriptions.clear();
      if (CHAT_STATE.matchState === "connected" && CHAT_STATE.roomId) {
        setMatchState("reconnecting", false);
        if (DOM.chatStatusBanner && DOM.chatStatusBannerText) {
          DOM.chatStatusBanner.style.display = "flex";
          DOM.chatStatusBannerText.textContent = "連線暫時中斷，正在重新連線";
        }
        setChatConnectionStatus("connecting", "連線暫時中斷，正在重新連線");
      }
      tryFallback();
    });
  } catch (err) {
    CHAT_STATE.mqttClient = null;
    connectMqttWithFallback(brokerIdx + 1);
  }
}

function handlePeerPresence(peer) {
  if (!peer || !peer.userId || peer.userId === CHAT_STATE.myUserId) return;

  const prev = CHAT_STATE.onlinePeers.get(peer.userId);
  const now = Date.now();
  // Stamp local receive time (eliminates cross-device clock skew!)
  const stampedPeer = Object.assign({}, peer, { _receivedAt: now });
  CHAT_STATE.onlinePeers.set(peer.userId, stampedPeer);

  updateLoungeOnlineUI();
  updateLayer3OnlineCounts();

  // Only treat presence as active room departure if partner explicitly transitioned to results/quiz
  // AFTER having already been established in our room and without recent ROOM_PING
  if (
    CHAT_STATE.partner &&
    CHAT_STATE.partner.id === peer.userId &&
    APP_STATE.phase === "chatting"
  ) {
    if (peer.phase === "chatting" && peer.roomId === CHAT_STATE.roomId) {
      CHAT_STATE.lastPartnerActivityAt = now;
      clearTimeout(CHAT_STATE.partnerExitGraceTimer);
      CHAT_STATE.partnerExitGraceTimer = null;
      if (CHAT_STATE.pendingExitReason) {
        CHAT_STATE.pendingExitReason = null;
        clearTimeout(CHAT_STATE.partnerExitGraceTimer);
      }
      if (CHAT_STATE.matchState === "reconnecting") {
        setMatchState("connected", false);
        if (DOM.chatStatusBanner) DOM.chatStatusBanner.style.display = "none";
        setChatConnectionStatus("online", "真人即時連線中");
      }
    } else if (
      prev &&
      prev.phase === "chatting" &&
      prev.roomId === CHAT_STATE.roomId &&
      peer.phase !== "chatting" &&
      peer.matchState !== "reconnecting" &&
      now - CHAT_STATE.lastPartnerActivityAt > 5000
    ) {
      scheduleOrTriggerPartnerExit("對方已退出對話室");
    }
    return;
  }

  // If I am waiting for a real match, check immediately if this peer is on Results/Waiting and eligible!
  if (APP_STATE.phase === "waiting" && CHAT_STATE.matchState === "searching" && !CHAT_STATE.pendingOffer) {
    if ((peer.phase === "results" || peer.phase === "waiting") && isPeerEligibleForMode(stampedPeer, CHAT_STATE.matchMode)) {
      evaluateWaitingMatch();
    } else if (DOM.matchingActionsRow && DOM.matchingActionsRow.style.display === "flex") {
      showNoOnlineUsersState();
    }
  }
}

function handlePeerOffline(peerId) {
  if (!peerId || peerId === CHAT_STATE.myUserId) return;
  CHAT_STATE.onlinePeers.delete(peerId);
  updateLoungeOnlineUI();
  updateLayer3OnlineCounts();

  if (CHAT_STATE.partner && CHAT_STATE.partner.id === peerId && APP_STATE.phase === "chatting") {
    if (CHAT_STATE.matchState !== "reconnecting") {
      setMatchState("reconnecting", false);
      if (DOM.chatStatusBanner && DOM.chatStatusBannerText) {
        DOM.chatStatusBanner.style.display = "flex";
        DOM.chatStatusBannerText.textContent = "連線暫時中斷，正在重新連線";
      }
      setChatConnectionStatus("connecting", "連線暫時中斷，正在重新連線");
    }
    clearTimeout(CHAT_STATE.partnerExitGraceTimer);
    CHAT_STATE.partnerExitGraceTimer = setTimeout(() => {
      if (
        CHAT_STATE.partner &&
        CHAT_STATE.partner.id === peerId &&
        APP_STATE.phase === "chatting" &&
        CHAT_STATE.mqttConnected &&
        !CHAT_STATE.onlinePeers.has(peerId)
      ) {
        executePartnerExit("對方已離線");
      }
    }, PEER_STALE_TIMEOUT_MS);
    return;
  }

  if (APP_STATE.phase === "waiting" && !CHAT_STATE.partner && DOM.matchingActionsRow && DOM.matchingActionsRow.style.display === "flex") {
    showNoOnlineUsersState();
  }
}

function updateLoungeOnlineUI() {
  if (!DOM.loungeOnlinePill || !DOM.loungeOnlineText) return;
  const dot = DOM.loungeOnlinePill.querySelector(".lounge-dot");
  const count = getActiveOtherPeers().length;

  if (CHAT_STATE.mqttConnected || CHAT_STATE.broadcastChannel) {
    if (dot) dot.className = count > 0 ? "lounge-dot online" : "lounge-dot offline";
    if (count > 0) {
      DOM.loungeOnlineText.textContent = `目前吧檯有 ${count} 位真實玩家在線`;
    } else {
      DOM.loungeOnlineText.textContent = CHAT_STATE.mqttConnected
        ? "即時大廳已連線｜目前無其他真人在線"
        : "目前無其他真人在線（離線模式）";
    }
  } else {
    if (dot) dot.className = "lounge-dot connecting";
    DOM.loungeOnlineText.textContent = "正在連線吧檯即時大廳...";
  }
}

function getActiveOtherPeers() {
  const now = Date.now();
  const list = [];
  CHAT_STATE.onlinePeers.forEach((peer) => {
    if (peer.userId !== CHAT_STATE.myUserId && now - (peer._receivedAt || 0) <= PEER_STALE_TIMEOUT_MS) {
      list.push(peer);
    }
  });
  return list;
}

// Definition of "online & available for pairing":
// Anyone currently on the Results page ("results") or waiting in the Lounge ("waiting")
function getMatchablePeers() {
  return getActiveOtherPeers().filter(
    (peer) =>
      (peer.phase === "results" || peer.phase === "waiting") &&
      Boolean(peer.cocktailCode) &&
      !["inviting", "waiting_acceptance", "connecting", "connected", "reconnecting"].includes(peer.matchState)
  );
}

function categorizeMatchablePeers() {
  const p = APP_STATE.primaryCocktail;
  const buckets = { compatible: [], challenging: [], other: [] };
  if (!p) return buckets;

  const compatCodes = p.compatibility.matches.map((m) => m.type);
  const challengingCode = p.compatibility.challenging.type;

  getMatchablePeers().forEach((peer) => {
    if (compatCodes.includes(peer.cocktailCode)) {
      buckets.compatible.push(peer);
    } else if (peer.cocktailCode === challengingCode) {
      buckets.challenging.push(peer);
    } else {
      buckets.other.push(peer);
    }
  });

  return buckets;
}

function updateLayer3OnlineCounts() {
  if (!APP_STATE.primaryCocktail) return;
  const buckets = categorizeMatchablePeers();

  const applyBadge = (el, count, prefixLabel) => {
    if (!el) return;
    if (count > 0) {
      el.className = "mode-online-badge online";
      el.textContent = `🟢 ${prefixLabel}目前在線：${count} 人`;
    } else {
      el.className = "mode-online-badge offline";
      el.textContent = "目前無人在線（0 人）";
    }
  };

  applyBadge(DOM.countCompatibleOnline, buckets.compatible.length, "契合類型");
  applyBadge(DOM.countChallengingOnline, buckets.challenging.length, "不相符類型");
  applyBadge(DOM.countOtherOnline, buckets.other.length, "其他類型");
}

function isPeerEligibleForMode(peer, mode) {
  const p = APP_STATE.primaryCocktail;
  if (!p || !peer || !peer.cocktailCode) return false;
  const compatCodes = p.compatibility.matches.map((m) => m.type);
  const challengingCode = p.compatibility.challenging.type;

  if (mode === "compatible") {
    return compatCodes.includes(peer.cocktailCode);
  }
  if (mode === "challenging") {
    return peer.cocktailCode === challengingCode;
  }
  if (mode === "other") {
    return !compatCodes.includes(peer.cocktailCode) && peer.cocktailCode !== challengingCode;
  }
  return false;
}

function getMatchModeLabel(mode) {
  if (mode === "challenging") return "不相符類型磨合對話";
  if (mode === "other") return "其他類型隨機對話";
  return "契合夥伴對話";
}

function createRoomId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `room_${crypto.randomUUID()}`;
  }
  return `room_${Date.now().toString(36)}_${Math.random().toString(36).slice(2)}_${CHAT_STATE.myUserId}`;
}

function showHandshakeOverlay(message) {
  if (DOM.chatMatchingOverlay) DOM.chatMatchingOverlay.style.display = "flex";
  if (DOM.matchingGlassAnim) DOM.matchingGlassAnim.textContent = "🍸";
  if (DOM.matchingTitle) DOM.matchingTitle.textContent = "正在確認聊天室連線";
  if (DOM.matchingSub) DOM.matchingSub.textContent = message;
  if (DOM.matchingDotsPulse) DOM.matchingDotsPulse.style.display = "flex";
  if (DOM.matchingActionsRow) DOM.matchingActionsRow.style.display = "none";
  if (DOM.btnCancelRematch) DOM.btnCancelRematch.style.display = "inline-flex";
}

function sendRoomHandshakeSignal(type) {
  const handshake = CHAT_STATE.roomHandshake;
  if (!handshake) return;
  sendSignalToPeer(handshake.partnerUser.userId, {
    type,
    offerId: handshake.offerId,
    roomId: handshake.roomId
  });
}

function clearRoomHandshake() {
  if (CHAT_STATE.roomHandshake) clearTimeout(CHAT_STATE.roomHandshake.timer);
  CHAT_STATE.roomHandshake = null;
}

function beginRoomHandshake(partnerUser, roomId, offerId, matchMode, role) {
  if (!partnerUser || !partnerUser.userId || !roomId || !offerId) return false;
  clearRoomHandshake();
  CHAT_STATE.roomHandshake = {
    partnerUser,
    roomId,
    offerId,
    matchMode,
    role,
    timer: setTimeout(() => {
      const handshake = CHAT_STATE.roomHandshake;
      if (!handshake || handshake.offerId !== offerId) return;
      sendRoomHandshakeSignal("MATCH_CANCEL");
      clearRoomHandshake();
      CHAT_STATE.roomId = null;
      CHAT_STATE.partner = null;
      APP_STATE.phase = "waiting";
      setMatchState("searching");
      showSearchingOverlay();
      evaluateWaitingMatch();
    }, 12000)
  };
  CHAT_STATE.roomId = roomId;
  APP_STATE.phase = "waiting";
  setMatchState("connecting");
  showHandshakeOverlay("雙方正在確認相同聊天室，請稍候...");
  return true;
}

function handleSignalPacket(packet) {
  if (!packet || packet.fromId === CHAT_STATE.myUserId) return;
  if (markMsgSeen(packet.msgId)) return;

  if (packet.type === "MATCH_OFFER") {
    const fromUser = packet.fromUser;
    const offerMode = packet.matchMode || "compatible";
    if (
      !fromUser ||
      !fromUser.userId ||
      fromUser.userId !== packet.fromId ||
      !packet.offerId ||
      !packet.roomId ||
      !["compatible", "challenging", "other"].includes(offerMode) ||
      !Number.isFinite(packet.expiresAt) ||
      packet.expiresAt <= Date.now()
    ) {
      if (fromUser && fromUser.userId && packet.offerId) {
        sendSignalToPeer(fromUser.userId, { type: "MATCH_BUSY", offerId: packet.offerId });
      }
      return;
    }

    const knownUntil = CHAT_STATE.knownOffers.get(packet.offerId);
    if (knownUntil && knownUntil > Date.now()) return;
    CHAT_STATE.knownOffers.set(packet.offerId, packet.expiresAt);

    if (
      CHAT_STATE.pendingOffer &&
      CHAT_STATE.pendingOffer.targetId === fromUser.userId &&
      APP_STATE.phase === "waiting" &&
      CHAT_STATE.matchState === "waiting_acceptance"
    ) {
      if (CHAT_STATE.myUserId < fromUser.userId) {
        sendSignalToPeer(fromUser.userId, { type: "MATCH_BUSY", offerId: packet.offerId });
        return;
      }
      clearOfferTimers(CHAT_STATE.pendingOffer);
      CHAT_STATE.pendingOffer = null;
      setMatchState("searching", false);
    }

    if (
      (APP_STATE.phase !== "waiting" && APP_STATE.phase !== "results") ||
      CHAT_STATE.partner ||
      CHAT_STATE.roomHandshake ||
      CHAT_STATE.pendingOffer ||
      CHAT_STATE.incomingInvite
    ) {
      sendSignalToPeer(fromUser.userId, { type: "MATCH_BUSY", offerId: packet.offerId });
      return;
    }

    if (APP_STATE.phase === "waiting" && CHAT_STATE.matchState === "searching") {
      const callerFitsMyMode = isPeerEligibleForMode(fromUser, CHAT_STATE.matchMode);
      if (callerFitsMyMode || offerMode === CHAT_STATE.matchMode || CHAT_STATE.matchMode === "other") {
        acceptMatchOffer({
          fromUser,
          offerId: packet.offerId,
          roomId: packet.roomId,
          matchMode: offerMode,
          expiresAt: packet.expiresAt
        });
        return;
      }
      sendSignalToPeer(fromUser.userId, { type: "MATCH_BUSY", offerId: packet.offerId });
      return;
    }

    showIncomingInviteModal({
      fromUser,
      offerId: packet.offerId,
      roomId: packet.roomId,
      matchMode: offerMode,
      expiresAt: packet.expiresAt
    });
    return;
  }

  if (packet.type === "MATCH_ACCEPT") {
    const offer = CHAT_STATE.pendingOffer;
    if (
      !offer ||
      CHAT_STATE.matchState !== "waiting_acceptance" ||
      offer.offerId !== packet.offerId ||
      offer.targetId !== packet.fromId ||
      offer.roomId !== packet.roomId ||
      offer.expiresAt <= Date.now() ||
      !packet.fromUser ||
      packet.fromUser.userId !== packet.fromId
    ) return;
    clearOfferTimers(offer);
    CHAT_STATE.pendingOffer = null;
    if (beginRoomHandshake(packet.fromUser, offer.roomId, offer.offerId, offer.matchMode, "initiator")) {
      sendRoomHandshakeSignal("MATCH_CONFIRM");
    }
    return;
  }

  if (packet.type === "MATCH_CONFIRM") {
    const handshake = CHAT_STATE.roomHandshake;
    if (
      !handshake ||
      handshake.role !== "receiver" ||
      handshake.offerId !== packet.offerId ||
      handshake.roomId !== packet.roomId ||
      handshake.partnerUser.userId !== packet.fromId
    ) return;
    sendRoomHandshakeSignal("MATCH_READY");
    return;
  }

  if (packet.type === "MATCH_READY") {
    const handshake = CHAT_STATE.roomHandshake;
    if (
      !handshake ||
      handshake.role !== "initiator" ||
      handshake.offerId !== packet.offerId ||
      handshake.roomId !== packet.roomId ||
      handshake.partnerUser.userId !== packet.fromId
    ) return;
    sendRoomHandshakeSignal("MATCH_READY_ACK");
    const partner = handshake.partnerUser;
    const roomId = handshake.roomId;
    const mode = handshake.matchMode;
    clearRoomHandshake();
    enterPairedRoom(partner, roomId, mode);
    return;
  }

  if (packet.type === "MATCH_READY_ACK") {
    const handshake = CHAT_STATE.roomHandshake;
    if (
      !handshake ||
      handshake.role !== "receiver" ||
      handshake.offerId !== packet.offerId ||
      handshake.roomId !== packet.roomId ||
      handshake.partnerUser.userId !== packet.fromId
    ) return;
    const partner = handshake.partnerUser;
    const roomId = handshake.roomId;
    const mode = handshake.matchMode;
    clearRoomHandshake();
    enterPairedRoom(partner, roomId, mode);
    return;
  }

  if (packet.type === "MATCH_CANCEL") {
    if (CHAT_STATE.incomingInvite && CHAT_STATE.incomingInvite.offerId === packet.offerId) {
      clearIncomingInvite();
      if (DOM.inviteModalOverlay) DOM.inviteModalOverlay.classList.remove("active");
      setMatchState("idle");
    }
    if (CHAT_STATE.roomHandshake && CHAT_STATE.roomHandshake.offerId === packet.offerId) {
      clearRoomHandshake();
      CHAT_STATE.roomId = null;
      CHAT_STATE.partner = null;
      APP_STATE.phase = "waiting";
      setMatchState("searching");
      showSearchingOverlay();
      evaluateWaitingMatch();
    }
    return;
  }

  if (packet.type === "MATCH_BUSY") {
    const offer = CHAT_STATE.pendingOffer;
    if (offer && offer.offerId === packet.offerId && offer.targetId === packet.fromId) {
      clearOfferTimers(offer);
      CHAT_STATE.recentlyRejected.set(offer.targetId, Date.now() + 2500);
      CHAT_STATE.pendingOffer = null;
      if (APP_STATE.phase === "waiting" && !CHAT_STATE.partner) {
        setMatchState("searching");
        evaluateWaitingMatch();
      }
    }
  }
}

function showIncomingInviteModal(invite) {
  if (!DOM.inviteModalOverlay || !DOM.inviteModalDesc) return;
  clearIncomingInvite();
  CHAT_STATE.incomingInvite = Object.assign({}, invite, {
    timer: setTimeout(() => {
      const current = CHAT_STATE.incomingInvite;
      if (!current || current.offerId !== invite.offerId) return;
      sendSignalToPeer(current.fromUser.userId, {
        type: "MATCH_BUSY",
        offerId: current.offerId
      });
      clearIncomingInvite();
      DOM.inviteModalOverlay.classList.remove("active");
      setMatchState("idle");
    }, Math.max(0, invite.expiresAt - Date.now()))
  });
  setMatchState("waiting_acceptance");
  const drink = QUIZ_DATA.cocktails[invite.fromUser.cocktailCode];
  if (!drink) {
    sendSignalToPeer(invite.fromUser.userId, { type: "MATCH_BUSY", offerId: invite.offerId });
    clearIncomingInvite();
    setMatchState("idle");
    return;
  }
  const modeLabel = getMatchModeLabel(invite.matchMode);
  DOM.inviteModalDesc.textContent =
    `在線玩家【${invite.fromUser.nickname || "微醺夥伴"}】（${drink.name}｜${drink.archetype}）發來了「${modeLabel}」邀請！請於 30 秒內接受。`;
  sfx.playGlassClink();
  DOM.inviteModalOverlay.classList.add("active");
}

function acceptMatchOffer(invite) {
  if (!APP_STATE.primaryCocktail) return;
  if (invite.expiresAt <= Date.now()) {
    sendSignalToPeer(invite.fromUser.userId, { type: "MATCH_BUSY", offerId: invite.offerId });
    if (CHAT_STATE.incomingInvite && CHAT_STATE.incomingInvite.offerId === invite.offerId) {
      clearIncomingInvite();
      if (DOM.inviteModalOverlay) DOM.inviteModalOverlay.classList.remove("active");
      setMatchState("idle");
    }
    return;
  }
  const wasOnResults = APP_STATE.phase === "results";
  clearTimeout(CHAT_STATE.matchSearchTimer);
  CHAT_STATE.matchSearchTimer = null;
  if (CHAT_STATE.pendingOffer) {
    clearOfferTimers(CHAT_STATE.pendingOffer);
    CHAT_STATE.pendingOffer = null;
  }
  if (DOM.inviteModalOverlay) DOM.inviteModalOverlay.classList.remove("active");
  clearIncomingInvite();

  if (!beginRoomHandshake(invite.fromUser, invite.roomId, invite.offerId, invite.matchMode, "receiver")) return;
  if (wasOnResults) showView(DOM.viewChatroom);
  sendSignalToPeer(invite.fromUser.userId, {
    type: "MATCH_ACCEPT",
    offerId: invite.offerId,
    roomId: invite.roomId,
    fromUser: {
      userId: CHAT_STATE.myUserId,
      nickname: APP_STATE.nickname || "訪客",
      cocktailCode: APP_STATE.primaryCocktail.code
    }
  });
}

function acceptIncomingInvite() {
  const invite = CHAT_STATE.incomingInvite;
  if (!invite) return;
  acceptMatchOffer(invite);
}

function declineIncomingInvite() {
  const invite = CHAT_STATE.incomingInvite;
  clearIncomingInvite();
  if (DOM.inviteModalOverlay) DOM.inviteModalOverlay.classList.remove("active");
  if (!invite) return;
  setMatchState("idle");
  sendSignalToPeer(invite.fromUser.userId, {
    type: "MATCH_BUSY",
    offerId: invite.offerId
  });
}

function handleRoomPacket(packet) {
  if (!packet || packet.fromId === CHAT_STATE.myUserId || packet.roomId !== CHAT_STATE.roomId) return;
  if (!CHAT_STATE.partner || packet.fromId !== CHAT_STATE.partner.id) return;
  if (markMsgSeen(packet.msgId)) return;

  CHAT_STATE.lastPartnerActivityAt = Date.now();
  if (packet.type !== "PARTNER_EXIT" && CHAT_STATE.pendingExitReason) {
    CHAT_STATE.pendingExitReason = null;
    clearTimeout(CHAT_STATE.partnerExitGraceTimer);
  }

  switch (packet.type) {
    case "ROOM_PING":
      break;

    case "TOPIC_SELECTED":
      handlePartnerSelectedMainTopic(packet.topicId, packet.fromId, packet.ts);
      break;

    case "ALSO_TOPIC_SELECTED":
      handlePartnerSelectedAlsoTopic(packet.topicId);
      break;

    case "TOPIC_SWITCH_REQUEST":
      performLocalTopicSwap(false);
      break;

    case "CHAT_MESSAGE":
      appendMessage(packet.text, "theirs", CHAT_STATE.partner.nickname);
      sfx.playGlassClink();
      break;

    case "PARTNER_EXIT":
      scheduleOrTriggerPartnerExit("對方已退出對話室");
      break;
  }
}

// Start partner chatroom flow (real players only)
function startPartnerChat(mode = "compatible") {
  if (CHAT_STATE.matchState === "searching" || CHAT_STATE.matchState === "inviting" ||
      CHAT_STATE.matchState === "waiting_acceptance" || CHAT_STATE.matchState === "connecting") return;
  sfx.playGlassClink();
  showView(DOM.viewChatroom);

  clearTimeout(CHAT_STATE.matchSearchTimer);
  CHAT_STATE.matchSearchTimer = null;
  clearInterval(CHAT_STATE.roomPingTimer);
  clearTimeout(CHAT_STATE.partnerExitGraceTimer);
  if (CHAT_STATE.pendingOffer) {
    clearOfferTimers(CHAT_STATE.pendingOffer);
    CHAT_STATE.pendingOffer = null;
  }
  clearIncomingInvite();
  clearRoomHandshake();
  unsubscribeCurrentRoom();

  DOM.chatMessagesBox.innerHTML = "";
  DOM.chatStatusBanner.style.display = "none";
  DOM.topicSelectionModal.style.display = "none";
  DOM.chatPromptsTray.style.display = "none";
  DOM.chatInputText.value = "";
  DOM.chatInputText.disabled = true;
  DOM.btnSendChat.disabled = true;
  DOM.btnSwitchTopic.disabled = true;
  DOM.alsoWantTopicBadge.textContent = "等待選擇";
  DOM.activeTopicDisplay.textContent = "尚未決定";
  DOM.activeTopicChooserRole.textContent = "";

  DOM.chatPartnerName.textContent = "尋找夥伴中...";
  DOM.chatPartnerCocktail.textContent = getMatchModeLabel(mode);
  DOM.chatPartnerStatusDot.className = "status-dot connecting";
  DOM.chatPartnerStatusText.textContent = "連線吧檯中";

  CHAT_STATE.matchMode = mode;
  CHAT_STATE.partner = null;
  CHAT_STATE.roomId = null;
  CHAT_STATE.roomHandshake = null;
  CHAT_STATE.pendingExitReason = null;
  APP_STATE.phase = "waiting";
  setMatchState("searching");
  showSearchingOverlay();
  evaluateWaitingMatch();
}

function cancelAndRematch() {
  if (Date.now() - CHAT_STATE.lastRematchAt < 1000) return;
  CHAT_STATE.lastRematchAt = Date.now();
  if (CHAT_STATE.pendingOffer) {
    const offer = CHAT_STATE.pendingOffer;
    sendSignalToPeer(offer.targetId, { type: "MATCH_CANCEL", offerId: offer.offerId, roomId: offer.roomId });
    clearOfferTimers(offer);
    CHAT_STATE.pendingOffer = null;
  }
  if (CHAT_STATE.incomingInvite) {
    const invite = CHAT_STATE.incomingInvite;
    sendSignalToPeer(invite.fromUser.userId, { type: "MATCH_CANCEL", offerId: invite.offerId, roomId: invite.roomId });
    clearIncomingInvite();
  }
  if (CHAT_STATE.roomHandshake) sendRoomHandshakeSignal("MATCH_CANCEL");
  clearRoomHandshake();
  clearTimeout(CHAT_STATE.matchSearchTimer);
  CHAT_STATE.matchSearchTimer = null;
  clearTimeout(CHAT_STATE.partnerExitGraceTimer);
  CHAT_STATE.partnerExitGraceTimer = null;
  clearInterval(CHAT_STATE.roomPingTimer);
  CHAT_STATE.roomPingTimer = null;
  if (CHAT_STATE.roomId) unsubscribeCurrentRoom();

  CHAT_STATE.partner = null;
  CHAT_STATE.roomId = null;
  CHAT_STATE.pendingExitReason = null;
  CHAT_STATE.recentlyRejected.clear();
  APP_STATE.phase = "waiting";
  setMatchState("searching");
  if (DOM.inviteModalOverlay) DOM.inviteModalOverlay.classList.remove("active");
  if (DOM.chatStatusBanner) DOM.chatStatusBanner.style.display = "none";
  if (DOM.chatMessagesBox) DOM.chatMessagesBox.innerHTML = "";
  showSearchingOverlay();
  evaluateWaitingMatch();
}

function showSearchingOverlay() {
  const modeLabel = getMatchModeLabel(CHAT_STATE.matchMode);
  DOM.chatMatchingOverlay.style.display = "flex";
  if (DOM.matchingGlassAnim) DOM.matchingGlassAnim.textContent = "🍸";
  if (DOM.matchingTitle) DOM.matchingTitle.textContent = `正在尋找在線的【${modeLabel}】真實玩家...`;
  if (DOM.matchingSub) {
    if (CHAT_STATE.matchMode === "challenging") {
      const c = APP_STATE.primaryCocktail && APP_STATE.primaryCocktail.compatibility.challenging;
      DOM.matchingSub.textContent = c
        ? `搜尋目前在測驗結果頁或吧檯的不相符類型玩家（${c.name}）`
        : "正在搜尋不相符類型玩家";
    } else if (CHAT_STATE.matchMode === "other") {
      DOM.matchingSub.textContent = "正在搜尋其他類型並將隨機配對一位在線真實玩家";
    } else {
      DOM.matchingSub.textContent = "正在掃描在測驗結果頁或吧檯等待的契合玩家";
    }
  }
  if (DOM.matchingDotsPulse) DOM.matchingDotsPulse.style.display = "flex";
  if (DOM.matchingActionsRow) DOM.matchingActionsRow.style.display = "none";
  if (DOM.btnCancelRematch) DOM.btnCancelRematch.style.display = "inline-flex";
}

function showNoOnlineUsersState() {
  if (APP_STATE.phase !== "waiting" || CHAT_STATE.partner) return;
  const buckets = categorizeMatchablePeers();
  const mode = CHAT_STATE.matchMode;
  const matchingCount = (buckets[mode] || []).length;
  const totalResultsOnline = getMatchablePeers().length;

  DOM.chatMatchingOverlay.style.display = "flex";
  if (DOM.matchingGlassAnim) DOM.matchingGlassAnim.textContent = "🕯️";
  if (DOM.matchingTitle) DOM.matchingTitle.textContent = "目前無人在線";
  if (DOM.matchingSub) {
    if (totalResultsOnline === 0) {
      DOM.matchingSub.textContent =
        "目前沒有其他玩家在測驗結果頁或吧檯等待中。您可留在此畫面等候下一位真人加入，或先返回測驗結果。";
    } else if (matchingCount === 0) {
      DOM.matchingSub.textContent =
        `目前無符合「${getMatchModeLabel(mode)}」的真人在線（場內尚有其他類型在線共 ${totalResultsOnline} 人）。您可返回選擇其他對話類型或在此等候。`;
    } else {
      DOM.matchingSub.textContent =
        `目前在線符合類型的玩家（${matchingCount} 人）尚未接受邀請或正在忙線中，請稍候或重新掃描。`;
    }
  }
  if (DOM.matchingDotsPulse) DOM.matchingDotsPulse.style.display = "none";
  if (DOM.matchingActionsRow) DOM.matchingActionsRow.style.display = "flex";
  if (DOM.btnCancelRematch) DOM.btnCancelRematch.style.display = "inline-flex";
}

function evaluateWaitingMatch() {
  if (
    APP_STATE.phase !== "waiting" ||
    CHAT_STATE.matchState !== "searching" ||
    CHAT_STATE.partner ||
    CHAT_STATE.pendingOffer ||
    CHAT_STATE.roomHandshake
  ) return;

  const now = Date.now();
  const mode = CHAT_STATE.matchMode;
  const candidates = getMatchablePeers().filter((peer) => {
    const rejExp = CHAT_STATE.recentlyRejected.get(peer.userId);
    if (rejExp && now < rejExp) return false;
    return isPeerEligibleForMode(peer, mode);
  });

  if (candidates.length === 0) {
    showNoOnlineUsersState();
    return;
  }

  // Prefer players already in "waiting" over "results" so auto-join happens immediately when possible
  const waitingFirst = candidates.filter((c) => c.phase === "waiting");
  const pool = waitingFirst.length > 0 ? waitingFirst : candidates;
  const chosen = pool[Math.floor(Math.random() * pool.length)];

  const roomId = createRoomId();
  const offerId = "off_" + Math.random().toString(36).substring(2, 9);
  const chosenDrink = QUIZ_DATA.cocktails[chosen.cocktailCode] || QUIZ_DATA.cocktails["A"];
  if (chosen.phase === "results" && DOM.matchingTitle && DOM.matchingSub) {
    DOM.matchingTitle.textContent = `已配對到【${chosen.nickname || "玩家"}】（${chosenDrink.name}）`;
  }

  const offer = CHAT_STATE.pendingOffer = {
    offerId,
    targetId: chosen.userId,
    roomId,
    matchMode: mode,
    expiresAt: Date.now() + MATCH_INVITE_TIMEOUT_MS,
    timer: setTimeout(() => {
      if (CHAT_STATE.pendingOffer !== offer) return;
      sendSignalToPeer(offer.targetId, {
        type: "MATCH_CANCEL",
        offerId: offer.offerId,
        roomId: offer.roomId
      });
      clearOfferTimers(offer);
      CHAT_STATE.pendingOffer = null;
      setMatchState("searching");
      showSearchingOverlay();
      evaluateWaitingMatch();
    }, MATCH_INVITE_TIMEOUT_MS),
    countdownTimer: null
  };
  offer.countdownTimer = setInterval(() => updateInviteCountdown(offer), 1000);
  if (DOM.matchingActionsRow) DOM.matchingActionsRow.style.display = "none";
  if (DOM.matchingDotsPulse) DOM.matchingDotsPulse.style.display = "flex";
  setMatchState("inviting", false);
  setMatchState("waiting_acceptance");
  updateInviteCountdown(offer);

  sendSignalToPeer(chosen.userId, {
    type: "MATCH_OFFER",
    offerId,
    roomId,
    matchMode: mode,
    expiresAt: offer.expiresAt,
    fromUser: {
      userId: CHAT_STATE.myUserId,
      nickname: APP_STATE.nickname || "訪客",
      cocktailCode: APP_STATE.primaryCocktail.code,
      compatibleCodes: APP_STATE.primaryCocktail.compatibility.matches.map((m) => m.type)
    }
  });
}

function unsubscribeCurrentRoom() {
  clearInterval(CHAT_STATE.roomPingTimer);
  CHAT_STATE.roomPingTimer = null;
  if (CHAT_STATE.mqttClient && CHAT_STATE.roomId) {
    try {
      unsubscribeMqttTopic(`${MQTT_PREFIX}/room/${CHAT_STATE.roomId}`);
    } catch (e) {}
  }
}

function enterPairedRoom(partnerUser, roomId, matchMode = "compatible") {
  clearTimeout(CHAT_STATE.matchSearchTimer);
  clearTimeout(CHAT_STATE.partnerExitGraceTimer);
  clearInterval(CHAT_STATE.roomPingTimer);
  CHAT_STATE.roomPingTimer = null;
  if (CHAT_STATE.pendingOffer) {
    clearOfferTimers(CHAT_STATE.pendingOffer);
    CHAT_STATE.pendingOffer = null;
  }
  clearTimeout(CHAT_STATE.matchSearchTimer);
  CHAT_STATE.matchSearchTimer = null;
  clearRoomHandshake();
  if (DOM.inviteModalOverlay) DOM.inviteModalOverlay.classList.remove("active");
  clearIncomingInvite();

  const p = APP_STATE.primaryCocktail;
  const partnerDrink = QUIZ_DATA.cocktails[partnerUser.cocktailCode] || QUIZ_DATA.cocktails["A"];
  const myNickname = APP_STATE.nickname || "訪客";

  let matchReason = "";
  if (matchMode === "challenging" || p.compatibility.challenging.type === partnerDrink.code) {
    matchReason = p.compatibility.challenging.reason;
  } else {
    let matchInfo = p.compatibility.matches.find((m) => m.type === partnerDrink.code);
    if (!matchInfo) {
      matchInfo = partnerDrink.compatibility.matches.find((m) => m.type === p.code);
    }
    matchReason = matchInfo
      ? matchInfo.reason
      : `${p.name} 與 ${partnerDrink.name} 在吧檯相遇，彼此不同特質能碰撞出全新話題火花！`;
  }

  CHAT_STATE.roomId = roomId;
  CHAT_STATE.roomHandshake = null;
  CHAT_STATE.roomJoinedAt = Date.now();
  CHAT_STATE.lastPartnerActivityAt = Date.now();
  CHAT_STATE.pendingExitReason = null;

  CHAT_STATE.partner = {
    id: partnerUser.userId,
    nickname: partnerUser.nickname || "微醺夥伴",
    cocktail: partnerDrink
  };

  CHAT_STATE.activeTopicId = null;
  CHAT_STATE.alsoWantTopicId = null;
  CHAT_STATE.topicChooser = null;
  CHAT_STATE.alsoTopicOwner = null;
  CHAT_STATE.firstSelectionMeta = null;

  APP_STATE.phase = "chatting";
  if (CHAT_STATE.mqttClient && CHAT_STATE.mqttConnected) {
    subscribeMqttTopic(`${MQTT_PREFIX}/room/${roomId}`);
  }
  setMatchState("connected");

  // Periodic room keepalive ping every 4 seconds
  CHAT_STATE.roomPingTimer = setInterval(() => {
    if (APP_STATE.phase === "chatting" && CHAT_STATE.roomId && CHAT_STATE.partner) {
      sendRoomEvent({ type: "ROOM_PING" });
    }
  }, 4000);

  sfx.playGlassClink();
  DOM.chatMatchingOverlay.style.display = "none";
  DOM.chatStatusBanner.style.display = "none";
  DOM.chatMessagesBox.innerHTML = "";

  // Update chat header with real partner nickname & drink
  DOM.chatPartnerName.textContent = CHAT_STATE.partner.nickname;
  DOM.chatPartnerCocktail.textContent = `✦ ${partnerDrink.name}｜${partnerDrink.archetype}`;
  DOM.chatPartnerStatusDot.className = "status-dot online";
  DOM.chatPartnerStatusText.textContent = "真人即時連線中";
  DOM.partnerAvatarGlass.innerHTML = "🍸";

  DOM.chatInputText.disabled = false;
  DOM.btnSendChat.disabled = false;
  DOM.btnSwitchTopic.disabled = true;
  DOM.alsoWantTopicBadge.textContent = "等待選擇";
  DOM.activeTopicDisplay.textContent = "請選擇主題";
  DOM.activeTopicChooserRole.textContent = "";

  const modeBadge = getMatchModeLabel(matchMode);
  appendSystemNotice(`✦ 【${modeBadge}】已成功為【${myNickname}】配對在線玩家【${CHAT_STATE.partner.nickname}】（${partnerDrink.name}｜${partnerDrink.archetype}）✦`);
  appendSystemNotice(`特質互動觀察：${matchReason}`);

  openTopicSelectionModal("main");
}

function openTopicSelectionModal(mode) {
  if (mode === "also") {
    const activeData = QUIZ_DATA.chatTopics[CHAT_STATE.activeTopicId] || QUIZ_DATA.chatTopics["love"];
    if (DOM.topicModalHeading) {
      DOM.topicModalHeading.textContent = "請選擇「我也想聊聊」的主題";
    }
    if (DOM.topicModalSubheading) {
      DOM.topicModalSubheading.textContent =
        `✦ ${CHAT_STATE.partner.nickname} 已率先決定本次主題為【${activeData.name}】！請再選一個你想放進右上角【我也想聊聊】的主題：`;
    }
  } else {
    if (DOM.topicModalHeading) {
      DOM.topicModalHeading.textContent = "你今天想討論的主題";
    }
    if (DOM.topicModalSubheading) {
      DOM.topicModalSubheading.textContent =
        "率先按下選項的一方將決定本次主題，另一方的主題將保留於右上角【我也想聊聊】";
    }
  }

  document.querySelectorAll(".topic-select-btn").forEach((btn) => {
    const tid = btn.getAttribute("data-topic");
    btn.disabled = mode === "also" && tid === CHAT_STATE.activeTopicId;
  });

  DOM.topicSelectionModal.style.display = "flex";
}

function handleMyTopicClick(topicId) {
  if (!CHAT_STATE.partner) return;
  sfx.playGlassClink();

  // Case 1: Main topic already decided by partner -> my click sets 【我也想聊聊】
  if (CHAT_STATE.activeTopicId && CHAT_STATE.topicChooser === "partner") {
    CHAT_STATE.alsoWantTopicId = topicId;
    CHAT_STATE.alsoTopicOwner = "me";

    const alsoData = QUIZ_DATA.chatTopics[topicId] || QUIZ_DATA.chatTopics["relations"];
    DOM.alsoWantTopicBadge.textContent = `${alsoData.icon} ${alsoData.name}`;
    DOM.btnSwitchTopic.disabled = false;
    DOM.topicSelectionModal.style.display = "none";

    appendSystemNotice(`✦ 你已將【${alsoData.name}】加入右上角「我也想聊聊」！`);
    sendRoomEvent({
      type: "ALSO_TOPIC_SELECTED",
      topicId
    });
    return;
  }

  // Case 2: I am clicking to decide the main topic
  if (!CHAT_STATE.firstSelectionMeta) {
    const now = Date.now();
    CHAT_STATE.firstSelectionMeta = {
      topicId,
      ownerId: CHAT_STATE.myUserId,
      ts: now
    };
    setMainTopicDisplay(topicId, "me");
    DOM.topicSelectionModal.style.display = "none";
    appendSystemNotice(`✦ 你率先決定本次討論主題為：【${(QUIZ_DATA.chatTopics[topicId] || QUIZ_DATA.chatTopics["love"]).name}】✦`);

    sendRoomEvent({
      type: "TOPIC_SELECTED",
      topicId,
      ts: now
    });
  }
}

function handlePartnerSelectedMainTopic(topicId, partnerId, partnerTs) {
  const topicData = QUIZ_DATA.chatTopics[topicId] || QUIZ_DATA.chatTopics["love"];

  // Simultaneous click tie-breaker
  if (CHAT_STATE.firstSelectionMeta && CHAT_STATE.firstSelectionMeta.ownerId === CHAT_STATE.myUserId) {
    const myMeta = CHAT_STATE.firstSelectionMeta;
    const partnerWon = partnerTs < myMeta.ts || (partnerTs === myMeta.ts && partnerId < myMeta.ownerId);

    if (partnerWon) {
      const myPreviousTopic = myMeta.topicId;
      CHAT_STATE.firstSelectionMeta = { topicId, ownerId: partnerId, ts: partnerTs };
      setMainTopicDisplay(topicId, "partner");

      if (myPreviousTopic !== topicId) {
        CHAT_STATE.alsoWantTopicId = myPreviousTopic;
        CHAT_STATE.alsoTopicOwner = "me";
        const alsoData = QUIZ_DATA.chatTopics[myPreviousTopic] || QUIZ_DATA.chatTopics["relations"];
        DOM.alsoWantTopicBadge.textContent = `${alsoData.icon} ${alsoData.name}`;
        DOM.btnSwitchTopic.disabled = false;
        appendSystemNotice(`✦ ${CHAT_STATE.partner.nickname} 搶先一步決定主題【${topicData.name}】，你的【${alsoData.name}】自動保留在「我也想聊聊」！`);
      } else {
        appendSystemNotice(`✦ 兩人非常有默契同時選了【${topicData.name}】！請由 ${CHAT_STATE.partner.nickname} 先提問 ✦`);
      }
    } else {
      // I won the tie-breaker; partner's click becomes 【我也想聊聊】
      if (topicId !== myMeta.topicId) {
        CHAT_STATE.alsoWantTopicId = topicId;
        CHAT_STATE.alsoTopicOwner = "partner";
        DOM.alsoWantTopicBadge.textContent = `${topicData.icon} ${topicData.name}`;
        DOM.btnSwitchTopic.disabled = false;
        appendSystemNotice(`✦ ${CHAT_STATE.partner.nickname} 選擇的【${topicData.name}】已加入「我也想聊聊」！`);
      }
    }
    return;
  }

  // Normal case: partner chose first while I hadn't clicked yet
  CHAT_STATE.firstSelectionMeta = { topicId, ownerId: partnerId, ts: partnerTs };
  setMainTopicDisplay(topicId, "partner");
  appendSystemNotice(`✦ ${CHAT_STATE.partner.nickname} 率先決定本次主題為：【${topicData.name}】✦`);

  // Keep modal open for me to pick 【我也想聊聊】
  openTopicSelectionModal("also");
}

function handlePartnerSelectedAlsoTopic(topicId) {
  CHAT_STATE.alsoWantTopicId = topicId;
  CHAT_STATE.alsoTopicOwner = "partner";
  const alsoData = QUIZ_DATA.chatTopics[topicId] || QUIZ_DATA.chatTopics["relations"];
  DOM.alsoWantTopicBadge.textContent = `${alsoData.icon} ${alsoData.name}`;
  DOM.btnSwitchTopic.disabled = false;
  appendSystemNotice(`✦ ${CHAT_STATE.partner.nickname} 將【${alsoData.name}】加入右上角「我也想聊聊」！`);
}

function setMainTopicDisplay(topicId, chooser) {
  CHAT_STATE.activeTopicId = topicId;
  CHAT_STATE.topicChooser = chooser;

  const topicData = QUIZ_DATA.chatTopics[topicId] || QUIZ_DATA.chatTopics["love"];
  DOM.activeTopicDisplay.textContent = `${topicData.icon} ${topicData.name}`;

  if (chooser === "me") {
    DOM.activeTopicChooserRole.textContent = "（由你提問）";
    CHAT_STATE.isPromptsOpen = true;
    DOM.chatPromptsTray.style.display = "block";
    DOM.promptsToggleArrow.textContent = "▲";
    renderPromptsList(topicData);
  } else {
    const pName = CHAT_STATE.partner ? CHAT_STATE.partner.nickname : "對方";
    DOM.activeTopicChooserRole.textContent = `（由 ${pName} 提問中）`;
    CHAT_STATE.isPromptsOpen = false;
    DOM.chatPromptsTray.style.display = "none";
    DOM.promptsToggleArrow.textContent = "▼";
    DOM.promptsOptionsContainer.innerHTML = "";
  }
}

// Render 3 preset questions + 4th 自由聊天
function renderPromptsList(topicData) {
  DOM.promptsOptionsContainer.innerHTML = "";

  if (topicData.id === "free" || !topicData.questions || topicData.questions.length === 0) {
    DOM.promptsOptionsContainer.innerHTML = `
      <div style="font-size: 0.92rem; color: #fef08a; padding: 8px 12px; background: rgba(212,175,55,0.1); border-radius: 6px;">
        💬 當前為【自由聊天】主題，雙方可於下方對話框自由暢所欲言！
      </div>
    `;
    DOM.chatInputText.focus();
    return;
  }

  // 3 Preset Questions
  topicData.questions.forEach((qText, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "prompt-card-btn";
    btn.innerHTML = `
      <span style="color: var(--gold-primary); font-weight: 700;">Q${idx + 1}.</span>
      <span>${escapeHTML(qText)}</span>
    `;
    btn.addEventListener("click", () => {
      if (!CHAT_STATE.partner) return;
      sfx.playGlassClink();
      const myName = APP_STATE.nickname || "你";
      appendMessage(qText, "mine", myName);
      DOM.chatPromptsTray.style.display = "none";
      CHAT_STATE.isPromptsOpen = false;
      DOM.promptsToggleArrow.textContent = "▼";

      sendRoomEvent({
        type: "CHAT_MESSAGE",
        authorName: myName,
        text: qText
      });
    });
    DOM.promptsOptionsContainer.appendChild(btn);
  });

  // 4th Option: 自由聊天
  const freeBtn = document.createElement("button");
  freeBtn.type = "button";
  freeBtn.className = "prompt-card-btn free-chat-btn";
  freeBtn.innerHTML = `
    <span>💬 4. 【自由聊天】進入自由打字對話框</span>
  `;
  freeBtn.addEventListener("click", () => {
    sfx.playGlassClink();
    DOM.chatPromptsTray.style.display = "none";
    CHAT_STATE.isPromptsOpen = false;
    DOM.promptsToggleArrow.textContent = "▼";
    DOM.chatInputText.focus();
    appendSystemNotice("✦ 已切換為自由輸入模式，請於下方輸入框打字交流 ✦");
  });
  DOM.promptsOptionsContainer.appendChild(freeBtn);
}

// Swap active topic with 【我也想聊聊】 topic
function swapActiveTopic() {
  if (!CHAT_STATE.partner) return;
  if (!CHAT_STATE.alsoWantTopicId) {
    showToast("⏳ 請先等夥伴選擇【我也想聊聊】主題後再換題喔！");
    return;
  }
  sfx.playGlassClink();
  performLocalTopicSwap(true);
}

function performLocalTopicSwap(shouldBroadcast) {
  const oldActive = CHAT_STATE.activeTopicId;
  const newActive = CHAT_STATE.alsoWantTopicId;
  const oldChooser = CHAT_STATE.topicChooser;
  const newChooser = CHAT_STATE.alsoTopicOwner || (oldChooser === "me" ? "partner" : "me");

  CHAT_STATE.activeTopicId = newActive;
  CHAT_STATE.alsoWantTopicId = oldActive;
  CHAT_STATE.topicChooser = newChooser;
  CHAT_STATE.alsoTopicOwner = oldChooser;

  const topicData = QUIZ_DATA.chatTopics[newActive] || QUIZ_DATA.chatTopics["love"];
  const alsoData = QUIZ_DATA.chatTopics[oldActive] || QUIZ_DATA.chatTopics["relations"];

  DOM.activeTopicDisplay.textContent = `${topicData.icon} ${topicData.name}`;
  DOM.alsoWantTopicBadge.textContent = `${alsoData.icon} ${alsoData.name}`;

  if (CHAT_STATE.topicChooser === "me") {
    DOM.activeTopicChooserRole.textContent = "（更換主題，由你提問）";
    CHAT_STATE.isPromptsOpen = true;
    DOM.chatPromptsTray.style.display = "block";
    DOM.promptsToggleArrow.textContent = "▲";
    renderPromptsList(topicData);
  } else {
    const pName = CHAT_STATE.partner ? CHAT_STATE.partner.nickname : "對方";
    DOM.activeTopicChooserRole.textContent = `（更換主題，由 ${pName} 提問）`;
    CHAT_STATE.isPromptsOpen = false;
    DOM.chatPromptsTray.style.display = "none";
    DOM.promptsToggleArrow.textContent = "▼";
    DOM.promptsOptionsContainer.innerHTML = "";
  }

  appendSystemNotice(`🔄 話題已更換為【${topicData.name}】，由該主題選擇者進行提問！`);

  if (shouldBroadcast) {
    sendRoomEvent({
      type: "TOPIC_SWITCH_REQUEST"
    });
  }
}

// Append message bubble (XSS-safe)
function appendMessage(text, sender, authorName) {
  const row = document.createElement("div");
  row.className = `chat-msg-row ${sender}`;

  const timeStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  const bubble = document.createElement("div");
  bubble.className = "chat-msg-bubble";
  bubble.textContent = text;

  const meta = document.createElement("div");
  meta.className = "chat-msg-meta";
  meta.innerHTML = `<span>${escapeHTML(authorName)}</span><span>•</span><span>${escapeHTML(timeStr)}</span>`;

  row.appendChild(bubble);
  row.appendChild(meta);

  DOM.chatMessagesBox.appendChild(row);
  DOM.chatMessagesBox.scrollTop = DOM.chatMessagesBox.scrollHeight;
}

// Append system notice bubble
function appendSystemNotice(text) {
  const row = document.createElement("div");
  row.className = "system-notice-row";
  const span = document.createElement("span");
  span.className = "system-notice-bubble";
  span.textContent = text;
  row.appendChild(span);
  DOM.chatMessagesBox.appendChild(row);
  DOM.chatMessagesBox.scrollTop = DOM.chatMessagesBox.scrollHeight;
}

// Send real chat message (NO simulated/bot replies)
function handleSendMessage() {
  if (!CHAT_STATE.partner || !CHAT_STATE.roomId) return;
  const text = DOM.chatInputText.value.trim();
  if (!text) return;

  const myName = APP_STATE.nickname || "你";
  sfx.playGlassClink();
  appendMessage(text, "mine", myName);
  DOM.chatInputText.value = "";

  sendRoomEvent({
    type: "CHAT_MESSAGE",
    authorName: myName,
    text
  });
}

// Partner Exit with 10-second post-join grace window & Auto Re-matching
function scheduleOrTriggerPartnerExit(reasonText = "對方已離開") {
  if (!CHAT_STATE.partner || APP_STATE.phase !== "chatting") return;

  const elapsed = Date.now() - CHAT_STATE.roomJoinedAt;
  if (elapsed < 10000) {
    // Wait until 10 seconds have passed after connecting before showing exit
    CHAT_STATE.pendingExitReason = reasonText;
    clearTimeout(CHAT_STATE.partnerExitGraceTimer);
    CHAT_STATE.partnerExitGraceTimer = setTimeout(() => {
      if (CHAT_STATE.partner && APP_STATE.phase === "chatting" && CHAT_STATE.pendingExitReason) {
        const reason = CHAT_STATE.pendingExitReason;
        CHAT_STATE.pendingExitReason = null;
        executePartnerExit(reason);
      }
    }, 10000 - elapsed);
    return;
  }

  executePartnerExit(reasonText);
}

function executePartnerExit(reasonText = "對方已退出對話室") {
  if (!CHAT_STATE.partner) return;

  const leftName = CHAT_STATE.partner.nickname || "對方";
  clearTimeout(CHAT_STATE.partnerExitGraceTimer);
  CHAT_STATE.pendingExitReason = null;
  unsubscribeCurrentRoom();
  CHAT_STATE.partner = null;
  CHAT_STATE.roomId = null;
  CHAT_STATE.roomHandshake = null;

  DOM.chatInputText.disabled = true;
  DOM.btnSendChat.disabled = true;
  DOM.btnSwitchTopic.disabled = true;
  DOM.topicSelectionModal.style.display = "none";
  DOM.chatPromptsTray.style.display = "none";
  DOM.chatPartnerStatusDot.className = "status-dot offline";
  DOM.chatPartnerStatusText.textContent = "對方已離開";

  DOM.chatStatusBanner.style.display = "flex";
  DOM.chatStatusBannerText.textContent = `${leftName} 已離開，正在為您重新搜尋在線玩家...`;
  appendSystemNotice(`⚠️ ${leftName} ${reasonText}`);

  APP_STATE.phase = "waiting";
  setMatchState("ended");

  clearTimeout(CHAT_STATE.matchSearchTimer);
  CHAT_STATE.matchSearchTimer = setTimeout(() => {
    DOM.chatStatusBanner.style.display = "none";
    showSearchingOverlay();
    CHAT_STATE.matchSearchTimer = null;
    setMatchState("searching");
    evaluateWaitingMatch();
  }, 2200);
}

// Exit Chat Room & Return to Quiz Results
function leaveChatRoom() {
  sfx.playGlassClink();
  clearTimeout(CHAT_STATE.matchSearchTimer);
  clearTimeout(CHAT_STATE.partnerExitGraceTimer);
  CHAT_STATE.pendingExitReason = null;
  if (CHAT_STATE.pendingOffer) {
    clearOfferTimers(CHAT_STATE.pendingOffer);
    CHAT_STATE.pendingOffer = null;
  }
  clearIncomingInvite();
  clearRoomHandshake();

  if (CHAT_STATE.roomId && CHAT_STATE.partner) {
    sendRoomEvent({
      type: "PARTNER_EXIT"
    });
  }
  unsubscribeCurrentRoom();

  CHAT_STATE.partner = null;
  CHAT_STATE.roomId = null;
  CHAT_STATE.roomHandshake = null;
  APP_STATE.phase = "results";
  setMatchState("ended");

  // Return to results view layer 3
  switchResultLayer(3);
  updateLayer3OnlineCounts();
  showView(DOM.viewResults);
  showToast("已回到測驗結果頁面");
}

// ========================================================
// Modal, Toast & Share
// ========================================================
function showToast(message) {
  DOM.toastMessage.textContent = message;
  DOM.toast.classList.add("show");
  setTimeout(() => {
    DOM.toast.classList.remove("show");
  }, 2800);
}

function openShareModal() {
  const p = APP_STATE.primaryCocktail;
  const s = APP_STATE.secondaryCocktail;
  if (!p) return;

  const mobileUrl = getActiveMobileURL();
  const nickTitle = APP_STATE.nickname ? `${APP_STATE.nickname} 的` : "";
  const shareText = `🍸 【微醺靈魂調酒測驗】${nickTitle}測驗結果出爐！
我的靈魂調酒是：${p.name}（${p.archetype}）
代表金句：「${p.quote}」
視覺印象：${p.visualImpression}
代表原料：${p.ingredients}
性格特質：${p.personalityKeywords.join("、")}

次要調酒特質：${s ? `${s.name}（${s.archetype}）` : "無"}
最適合相處的夥伴：${p.compatibility.matches.map((m) => m.name).join("、")}

快來走進 BAR AURA，調製專屬於你的內在調酒靈魂！
測驗網址：${mobileUrl}`;

  DOM.shareTextPreview.value = shareText;
  DOM.modalOverlay.classList.add("active");
}

function closeShareModal() {
  DOM.modalOverlay.classList.remove("active");
}

function copyShareText() {
  const text = DOM.shareTextPreview.value;
  if (navigator.clipboard) {
    navigator.clipboard.writeText(text).then(() => {
      showToast("✅ 結果文字已成功複製到剪貼簿！");
      closeShareModal();
    });
  } else {
    DOM.shareTextPreview.select();
    document.execCommand("copy");
    showToast("✅ 結果文字已複製！");
    closeShareModal();
  }
}

function copyHomepageLink() {
  const url = getActiveMobileURL();
  if (navigator.clipboard) {
    navigator.clipboard.writeText(url).then(() => {
      showToast("✅ 手機測驗連結已複製到剪貼簿！");
    });
  } else {
    showToast("✅ 手機測驗連結已複製！");
  }
}

// ========================================================
// Event Listeners Initialization
// ========================================================
function initEvents() {
  DOM.btnStart.addEventListener("click", () => startQuiz(false));
  if (DOM.inputPlayerNickname) {
    try {
      const savedNick = sessionStorage.getItem("bar_aura_nickname");
      if (savedNick) DOM.inputPlayerNickname.value = savedNick;
    } catch (e) {}
    DOM.inputPlayerNickname.addEventListener("keydown", (e) => {
      if (e.key === "Enter") startQuiz(false);
    });
  }

  DOM.btnPrev.addEventListener("click", handlePreviousQuestion);
  DOM.btnCopyHomeLink.addEventListener("click", copyHomepageLink);

  // Custom Mobile URL Editor handlers
  const btnToggleCustom = document.getElementById("btn-toggle-custom-url");
  const customBox = document.getElementById("qr-custom-input-box");
  const inputCustom = document.getElementById("input-custom-url");
  const btnSaveCustom = document.getElementById("btn-save-custom-url");

  if (btnToggleCustom && customBox && inputCustom) {
    inputCustom.value = getActiveMobileURL();
    btnToggleCustom.addEventListener("click", () => {
      const isHidden = customBox.style.display === "none";
      customBox.style.display = isHidden ? "flex" : "none";
      if (isHidden) inputCustom.focus();
    });

    btnSaveCustom.addEventListener("click", () => {
      const val = inputCustom.value.trim();
      if (val) {
        localStorage.setItem("bar_aura_custom_url", val);
        renderHomepageQR("homepage-qr-canvas");
        customBox.style.display = "none";
        showToast("✅ 手機測驗網址已更新並重繪 QR Code！");
      }
    });
  }

  DOM.btnToggleAudio.addEventListener("click", () => {
    APP_STATE.audioEnabled = !APP_STATE.audioEnabled;
    DOM.audioStatusText.textContent = APP_STATE.audioEnabled ? "音效開啟" : "音效靜音";
    if (APP_STATE.audioEnabled) {
      sfx.playGlassClink();
      showToast("🔊 玻璃高腳杯敲杯音效已開啟");
    } else {
      showToast("🔇 已切換為靜音模式");
    }
  });

  DOM.tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const layer = parseInt(btn.getAttribute("data-layer"), 10);
      switchResultLayer(layer);
    });
  });

  // Layer buttons
  DOM.btnGoToFlaws.addEventListener("click", () => switchResultLayer(2));
  DOM.btnGoToMatches.addEventListener("click", () => switchResultLayer(3));
  DOM.btnBackToResults.addEventListener("click", () => switchResultLayer(1));
  DOM.btnBackToFlaws.addEventListener("click", () => switchResultLayer(2));
  DOM.btnRetake.addEventListener("click", () => startQuiz(true));
  DOM.btnDownloadCard.addEventListener("click", generateDownloadableCard);

  // Chatroom entry buttons (3 modes) & retry/cancel/invite buttons
  DOM.btnStartPartnerChat.addEventListener("click", () => startPartnerChat("compatible"));
  if (DOM.btnStartChallengingChat) {
    DOM.btnStartChallengingChat.addEventListener("click", () => startPartnerChat("challenging"));
  }
  if (DOM.btnStartOtherChat) {
    DOM.btnStartOtherChat.addEventListener("click", () => startPartnerChat("other"));
  }
  if (DOM.btnAcceptInvite) {
    DOM.btnAcceptInvite.addEventListener("click", acceptIncomingInvite);
  }
  if (DOM.btnDeclineInvite) {
    DOM.btnDeclineInvite.addEventListener("click", declineIncomingInvite);
  }
  if (DOM.btnRetryMatch) {
    DOM.btnRetryMatch.addEventListener("click", () => {
      if (CHAT_STATE.pendingOffer || CHAT_STATE.matchState !== "searching") return;
      sfx.playGlassClink();
      CHAT_STATE.recentlyRejected.clear();
      showSearchingOverlay();
      clearTimeout(CHAT_STATE.matchSearchTimer);
      CHAT_STATE.matchSearchTimer = null;
      setMatchState("searching");
      evaluateWaitingMatch();
    });
  }
  if (DOM.btnCancelRematch) {
    DOM.btnCancelRematch.addEventListener("click", () => {
      sfx.playGlassClink();
      cancelAndRematch();
    });
  }
  if (DOM.btnCancelMatch) {
    DOM.btnCancelMatch.addEventListener("click", leaveChatRoom);
  }

  // Topic Buttons click
  document.querySelectorAll(".topic-select-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const topicId = btn.getAttribute("data-topic");
      handleMyTopicClick(topicId);
    });
  });

  // Topic switch button 【我想換個話題】
  DOM.btnSwitchTopic.addEventListener("click", swapActiveTopic);

  // Toggle prompts tray
  DOM.btnTogglePrompts.addEventListener("click", () => {
    CHAT_STATE.isPromptsOpen = !CHAT_STATE.isPromptsOpen;
    DOM.chatPromptsTray.style.display = CHAT_STATE.isPromptsOpen ? "block" : "none";
    DOM.promptsToggleArrow.textContent = CHAT_STATE.isPromptsOpen ? "▲" : "▼";
  });

  // Send message
  DOM.btnSendChat.addEventListener("click", handleSendMessage);
  DOM.chatInputText.addEventListener("keydown", (e) => {
    if (e.key === "Enter") handleSendMessage();
  });

  // Leave chat button 【和你聊天很開心，我先離開了】
  DOM.btnLeaveChat.addEventListener("click", leaveChatRoom);

  // Share Modal
  DOM.btnShareModal.addEventListener("click", openShareModal);
  DOM.modalClose.addEventListener("click", closeShareModal);
  DOM.modalOverlay.addEventListener("click", (e) => {
    if (e.target === DOM.modalOverlay) closeShareModal();
  });
  DOM.btnCopyShareText.addEventListener("click", copyShareText);

  // Keyboard escape
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && DOM.modalOverlay.classList.contains("active")) {
      closeShareModal();
    }
  });

  // Notify peer & clear presence if tab is closed
  window.addEventListener("beforeunload", clearPresenceOnExit);
  window.addEventListener("pagehide", clearPresenceOnExit);
}

// Run on page load
document.addEventListener("DOMContentLoaded", () => {
  new EffervescenceCanvas("bg-bubbles-canvas");
  renderHomepageQR("homepage-qr-canvas");
  initRealtimeEngine();
  initEvents();
  console.log("BAR AURA Real-Player Lounge initialized!");
});
