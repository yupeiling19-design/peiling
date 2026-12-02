// ========================================================
// 微醺靈魂調酒測驗 - Cocktail Soul Personality Quiz
// Exquisite Interactive Logic, Crystal Sound & Chatroom
// ========================================================

const APP_STATE = {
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
const DEFAULT_MOBILE_URL = "https://yinchen.tw/zh-TW/courses/ai/final-project?member=db741797-5ee5-48ce-b2ff-6573d33fb55f&lang=zh-Hant-TW#key=id13dVCyiQnjLSpHsIA8X0mxxe0ZKxSwH6OFzYytfk8";

function getActiveMobileURL() {
  const custom = localStorage.getItem("bar_aura_custom_url");
  if (custom && custom.trim().length > 0) {
    return custom.trim();
  }
  // If hosted on a real public web host (not local file and not localhost)
  if (window.location.protocol.startsWith("http") &&
      !window.location.hostname.includes("localhost") &&
      !window.location.hostname.includes("127.0.0.1")) {
    return window.location.href;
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
  topicSelectionModal: document.getElementById("topic-selection-modal"),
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
function startQuiz() {
  sfx.playGlassClink();
  APP_STATE.currentQuestionIndex = 0;
  APP_STATE.answers = [];
  APP_STATE.scores = { A: 0, B: 0, C: 0, D: 0, E: 0, F: 0 };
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

  // Apply Theme CSS Variables
  const root = document.documentElement;
  root.style.setProperty("--theme-color", primary.themeColor);
  root.style.setProperty("--theme-glow", primary.glowColor);
  root.style.setProperty("--theme-gradient", primary.themeGradient);
  root.style.setProperty("--badge-bg", primary.badgeBg);
  root.style.setProperty("--badge-border", primary.badgeBorder);

  // --- LAYER 1: 主要人格結果 ---
  DOM.glassSvgWrapper.innerHTML = getCocktailSVG(primary.code);
  DOM.resultArchetypeBadge.textContent = `🍸 ${primary.archetypeFull}`;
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
  ctx.fillText("✦ BAR AURA SPECIAL RESERVE // SOUL SPIRIT ✦", W / 2, 80);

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
// Dialogue Room & Cross-Tab Matching Engine
// ========================================================
const CHAT_STATE = {
  myUserId: "user_" + Math.random().toString(36).substring(2, 9),
  partner: null,
  activeTopicId: "love",
  alsoWantTopicId: "relations",
  topicChooser: "me", // "me" or "partner"
  isPromptsOpen: true,
  isMatching: false,
  broadcastChannel: null,
  simulatedTimer: null
};

// Initialize BroadcastChannel for local cross-tab real-time communication
function initBroadcastChannel() {
  if (typeof BroadcastChannel !== "undefined") {
    CHAT_STATE.broadcastChannel = new BroadcastChannel("bar_aura_lounge_channel");
    CHAT_STATE.broadcastChannel.onmessage = (event) => {
      handleChannelMessage(event.data);
    };
  }
}

function handleChannelMessage(data) {
  if (!data || !CHAT_STATE.partner) return;

  // Verify partner ID matches
  if (data.fromId !== CHAT_STATE.partner.id) return;

  switch (data.type) {
    case "TOPIC_SELECTED":
      // The other party chose a topic first!
      applyTopicDecision(data.topicId, "partner");
      break;

    case "TOPIC_SWITCH_REQUEST":
      // Other party clicked 【我想換個話題】
      swapActiveTopic();
      break;

    case "CHAT_MESSAGE":
      appendMessage(data.text, "theirs", CHAT_STATE.partner.name);
      sfx.playGlassClink();
      break;

    case "PARTNER_EXIT":
      handlePartnerExit();
      break;
  }
}

// Start partner chatroom flow
function startPartnerChat() {
  sfx.playGlassClink();
  showView(DOM.viewChatroom);

  // Clear previous messages
  DOM.chatMessagesBox.innerHTML = "";
  DOM.chatStatusBanner.style.display = "none";
  DOM.chatMatchingOverlay.style.display = "flex";
  DOM.topicSelectionModal.style.display = "none";

  CHAT_STATE.isMatching = true;
  CHAT_STATE.partner = null;

  // Begin matching search (2.2s delay to simulate authentic online bar scan)
  clearTimeout(CHAT_STATE.simulatedTimer);
  CHAT_STATE.simulatedTimer = setTimeout(() => {
    executeMatching();
  }, 2200);
}

// Execute matching: pick an online patron with a compatible cocktail
function executeMatching() {
  const p = APP_STATE.primaryCocktail;
  if (!p) return;

  // Pick one of the 2 compatible match cocktails
  const matches = p.compatibility.matches;
  const chosenMatch = matches[Math.floor(Math.random() * matches.length)];
  const partnerDrink = QUIZ_DATA.cocktails[chosenMatch.type];

  const patronNames = ["微醺旅人", "吧檯常客", "深宵調酒師", "夜行漫步者", "靈魂品鑑家"];
  const randomName = patronNames[Math.floor(Math.random() * patronNames.length)] + " (" + partnerDrink.name + ")";

  CHAT_STATE.partner = {
    id: "partner_" + Math.random().toString(36).substring(2, 9),
    name: randomName,
    cocktail: partnerDrink,
    isRealPeer: false
  };

  CHAT_STATE.isMatching = false;
  DOM.chatMatchingOverlay.style.display = "none";

  // Update header info
  DOM.chatPartnerName.textContent = partnerDrink.name;
  DOM.chatPartnerCocktail.textContent = `✦ ${partnerDrink.archetype}`;
  DOM.chatPartnerStatusDot.className = "status-dot online";
  DOM.chatPartnerStatusText.textContent = "在線微醺對話中";
  DOM.partnerAvatarGlass.innerHTML = "🍸";

  // Add system welcome message
  appendSystemNotice(`✦ 已成功為您連線【${partnerDrink.name}｜${partnerDrink.archetype}】✦`);
  appendSystemNotice(`契合優勢：${chosenMatch.reason}`);

  // Show Topic Selection Modal: 【你今天想討論的主題】
  openTopicSelectionModal();
}

function openTopicSelectionModal() {
  DOM.topicSelectionModal.style.display = "flex";
}

function applyTopicDecision(topicId, chooser) {
  CHAT_STATE.activeTopicId = topicId;
  CHAT_STATE.topicChooser = chooser;

  // The other party's topic goes to 【我也想聊聊】
  const allTopicKeys = Object.keys(QUIZ_DATA.chatTopics).filter((k) => k !== topicId && k !== "free");
  const fallbackAlsoTopic = allTopicKeys[Math.floor(Math.random() * allTopicKeys.length)];
  CHAT_STATE.alsoWantTopicId = fallbackAlsoTopic;

  const topicData = QUIZ_DATA.chatTopics[topicId] || QUIZ_DATA.chatTopics["love"];
  const alsoTopicData = QUIZ_DATA.chatTopics[fallbackAlsoTopic] || QUIZ_DATA.chatTopics["relations"];

  DOM.activeTopicDisplay.textContent = `${topicData.icon} ${topicData.name}`;
  DOM.alsoWantTopicBadge.textContent = `${alsoTopicData.icon} ${alsoTopicData.name}`;

  if (chooser === "me") {
    DOM.activeTopicChooserRole.textContent = "（由你決定主題並提問）";
    DOM.chatPromptsTray.style.display = "block";
    renderPromptsList(topicData);
  } else {
    DOM.activeTopicChooserRole.textContent = `（由對方【${CHAT_STATE.partner.name}】提問中）`;
    DOM.chatPromptsTray.style.display = "none";
  }

  DOM.topicSelectionModal.style.display = "none";
  appendSystemNotice(`✦ 本次討論主題確定為：【${topicData.name}】（由率先選擇者提問） ✦`);

  // If partner chose, simulate their prompt after 1.5s
  if (chooser === "partner") {
    simulatePartnerAsk(topicData);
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
      <span>${qText}</span>
    `;
    btn.addEventListener("click", () => {
      sfx.playGlassClink();
      appendMessage(qText, "mine", "你");
      DOM.chatPromptsTray.style.display = "none";

      // Broadcast if real peer
      if (CHAT_STATE.broadcastChannel && CHAT_STATE.partner && CHAT_STATE.partner.isRealPeer) {
        CHAT_STATE.broadcastChannel.postMessage({
          type: "CHAT_MESSAGE",
          fromId: CHAT_STATE.myUserId,
          text: qText
        });
      } else {
        // Simulate partner thoughtful reply
        simulatePartnerAnswer(topicData, qText);
      }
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
    DOM.chatInputText.focus();
    appendSystemNotice("✦ 已切換為自由輸入模式，請於下方輸入框打字交流 ✦");
  });
  DOM.promptsOptionsContainer.appendChild(freeBtn);
}

// Simulate partner answers based on cocktail personality
function simulatePartnerAnswer(topicData, questionText) {
  setTimeout(() => {
    const partner = CHAT_STATE.partner;
    if (!partner) return;

    let reply = "";
    const drinkCode = partner.cocktail.code;

    // Thoughtful, distinct answers matching each cocktail's persona
    if (topicData.id === "love") {
      if (drinkCode === "A") reply = "我覺得自由自在的相處最吸引我！如果喜歡一個人，我會很自然地讓對方知道，不想拐彎抹角～";
      else if (drinkCode === "B") reply = "我比較相信一見鍾情帶來的浪漫火花！喜歡對方時會悄悄觀察，希望對方也能感受到這份心意。";
      else if (drinkCode === "C") reply = "我更相信日久生情。兩個人做事有默契、彼此信任可靠，關係才能長久穩定。";
      else if (drinkCode === "D") reply = "我很重視相處時的舒適感。我通常會先細心觀察對方的反應，確認對方不反感才慢慢拉近距離。";
      else if (drinkCode === "E") reply = "我喜歡有反差魅力、思想不受框架限制的人！如果遇到心動的，我會直接出擊創造驚喜。";
      else reply = "我重視真實與坦率，絕不喜歡猜測或虛偽的客套。喜歡就坦蕩說清楚，彼此尊重。";
    } else if (topicData.id === "relations") {
      if (drinkCode === "A") reply = "我隨時都能跟新朋友聊開，但最珍惜能讓我做自己、完全沒有束縛的朋友。";
      else if (drinkCode === "B") reply = "我偏好有幾個能深聊、分享心事的摯友，重視彼此之間溫暖的情感連結。";
      else if (drinkCode === "C") reply = "我比較看重原則與邊界感。朋友做錯事我會理智溝通，有話說清楚才是健康的友情。";
      else if (drinkCode === "D") reply = "我很在乎大家的感受，通常會扮演溫和協調的角色，希望能照顧到每個人的情緒。";
      else reply = "我不喜歡一成不變的小圈圈，喜歡認識不同領域、有獨特思維的朋友！";
    } else if (topicData.id === "movie") {
      reply = "看電影時我最在乎角色的情感刻畫與反差轉折！這就像調酒一樣，層次越豐富越令人回味。你呢？";
    } else if (topicData.id === "interests") {
      reply = "平常閒暇時我喜歡探索不同的生活風格與手作！只要能帶來新鮮感的事物，我都很有興趣試試看。";
    } else if (topicData.id === "lifestyle") {
      reply = "我平時壓力大時最喜歡來一杯調酒放空，聽聽爵士音樂讓大腦完全沉澱～";
    } else {
      reply = "這真的是個很棒的角度！跟你聊這些讓我對這件事有了不一樣的看法呢。";
    }

    appendMessage(reply, "theirs", partner.name);
    sfx.playGlassClink();
  }, 1600);
}

// Simulate partner asking when partner is chooser
function simulatePartnerAsk(topicData) {
  setTimeout(() => {
    if (!CHAT_STATE.partner) return;
    const questions = topicData.questions;
    if (questions && questions.length > 0) {
      const q = questions[Math.floor(Math.random() * questions.length)];
      appendMessage(`✦ [話題提問]：${q}`, "theirs", CHAT_STATE.partner.name);
      sfx.playGlassClink();
    }
  }, 1200);
}

// Swap active topic with 【我也想聊聊】 topic (Requirement)
function swapActiveTopic() {
  sfx.playGlassClink();
  const oldActive = CHAT_STATE.activeTopicId;
  const newActive = CHAT_STATE.alsoWantTopicId;

  CHAT_STATE.activeTopicId = newActive;
  CHAT_STATE.alsoWantTopicId = oldActive;

  // Role swaps
  CHAT_STATE.topicChooser = CHAT_STATE.topicChooser === "me" ? "partner" : "me";

  const topicData = QUIZ_DATA.chatTopics[newActive] || QUIZ_DATA.chatTopics["love"];
  const alsoData = QUIZ_DATA.chatTopics[oldActive] || QUIZ_DATA.chatTopics["relations"];

  DOM.activeTopicDisplay.textContent = `${topicData.icon} ${topicData.name}`;
  DOM.alsoWantTopicBadge.textContent = `${alsoData.icon} ${alsoData.name}`;

  if (CHAT_STATE.topicChooser === "me") {
    DOM.activeTopicChooserRole.textContent = "（更換主題，由你提問）";
    DOM.chatPromptsTray.style.display = "block";
    renderPromptsList(topicData);
  } else {
    DOM.activeTopicChooserRole.textContent = `（更換主題，由對方提問）`;
    DOM.chatPromptsTray.style.display = "none";
    simulatePartnerAsk(topicData);
  }

  appendSystemNotice(`🔄 話題已更換為【${topicData.name}】，由換題方進行提問！`);

  // Broadcast if real peer
  if (CHAT_STATE.broadcastChannel && CHAT_STATE.partner && CHAT_STATE.partner.isRealPeer) {
    CHAT_STATE.broadcastChannel.postMessage({
      type: "TOPIC_SWITCH_REQUEST",
      fromId: CHAT_STATE.myUserId
    });
  }
}

// Append message bubble
function appendMessage(text, sender, authorName) {
  const row = document.createElement("div");
  row.className = `chat-msg-row ${sender}`;

  const timeStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  row.innerHTML = `
    <div class="chat-msg-bubble">${text}</div>
    <div class="chat-msg-meta">
      <span>${authorName}</span>
      <span>•</span>
      <span>${timeStr}</span>
    </div>
  `;

  DOM.chatMessagesBox.appendChild(row);
  DOM.chatMessagesBox.scrollTop = DOM.chatMessagesBox.scrollHeight;
}

// Append system notice bubble
function appendSystemNotice(text) {
  const row = document.createElement("div");
  row.className = "system-notice-row";
  row.innerHTML = `<span class="system-notice-bubble">${text}</span>`;
  DOM.chatMessagesBox.appendChild(row);
  DOM.chatMessagesBox.scrollTop = DOM.chatMessagesBox.scrollHeight;
}

// Send chat message
function handleSendMessage() {
  const text = DOM.chatInputText.value.trim();
  if (!text) return;

  sfx.playGlassClink();
  appendMessage(text, "mine", "你");
  DOM.chatInputText.value = "";

  if (CHAT_STATE.broadcastChannel && CHAT_STATE.partner && CHAT_STATE.partner.isRealPeer) {
    CHAT_STATE.broadcastChannel.postMessage({
      type: "CHAT_MESSAGE",
      fromId: CHAT_STATE.myUserId,
      text: text
    });
  } else {
    // Generate intelligent simulated response from partner
    setTimeout(() => {
      if (!CHAT_STATE.partner) return;
      const responses = [
        "哈哈真的！我也很有同感～",
        "這點真的很像你的調酒特質呢，很有個人風格！",
        "原來如此！我之前都沒這樣想過，滿有啟發的。",
        "和你聊天感覺很放鬆，很有默契～",
        "沒錯，在生活裡能遇到聊得來的人真的很難得。"
      ];
      const res = responses[Math.floor(Math.random() * responses.length)];
      appendMessage(res, "theirs", CHAT_STATE.partner.name);
      sfx.playGlassClink();
    }, 1200);
  }
}

// Partner Exit & Auto Re-matching (Requirement)
function handlePartnerExit() {
  DOM.chatStatusBanner.style.display = "flex";
  DOM.chatStatusBannerText.textContent = "對方已退出，正在為您重新配對適合相處的人...";
  appendSystemNotice("⚠️ 對方已退出對話室");

  clearTimeout(CHAT_STATE.simulatedTimer);
  CHAT_STATE.simulatedTimer = setTimeout(() => {
    DOM.chatStatusBanner.style.display = "none";
    executeMatching();
  }, 2500);
}

// Exit Chat Room & Return to Quiz Results
function leaveChatRoom() {
  sfx.playGlassClink();
  if (CHAT_STATE.broadcastChannel && CHAT_STATE.partner && CHAT_STATE.partner.isRealPeer) {
    CHAT_STATE.broadcastChannel.postMessage({
      type: "PARTNER_EXIT",
      fromId: CHAT_STATE.myUserId
    });
  }

  CHAT_STATE.partner = null;
  clearTimeout(CHAT_STATE.simulatedTimer);

  // Return to results view layer 3
  switchResultLayer(3);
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
  const shareText = `🍸 【微醺靈魂調酒測驗】測驗結果出爐！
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
  DOM.btnStart.addEventListener("click", startQuiz);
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
  DOM.btnRetake.addEventListener("click", () => startQuiz());
  DOM.btnDownloadCard.addEventListener("click", generateDownloadableCard);

  // Chatroom entry button (Layer 3 bottom)
  DOM.btnStartPartnerChat.addEventListener("click", startPartnerChat);

  // Topic Buttons click
  document.querySelectorAll(".topic-select-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      sfx.playGlassClink();
      const topicId = btn.getAttribute("data-topic");
      applyTopicDecision(topicId, "me");

      // Broadcast topic selection
      if (CHAT_STATE.broadcastChannel && CHAT_STATE.partner && CHAT_STATE.partner.isRealPeer) {
        CHAT_STATE.broadcastChannel.postMessage({
          type: "TOPIC_SELECTED",
          fromId: CHAT_STATE.myUserId,
          topicId: topicId
        });
      }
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

  // Notify peer if tab is closed
  window.addEventListener("beforeunload", () => {
    if (CHAT_STATE.broadcastChannel && CHAT_STATE.partner && CHAT_STATE.partner.isRealPeer) {
      CHAT_STATE.broadcastChannel.postMessage({
        type: "PARTNER_EXIT",
        fromId: CHAT_STATE.myUserId
      });
    }
  });
}

// Run on page load
document.addEventListener("DOMContentLoaded", () => {
  new EffervescenceCanvas("bg-bubbles-canvas");
  renderHomepageQR("homepage-qr-canvas");
  initBroadcastChannel();
  initEvents();
  console.log("BAR AURA Night Lounge Edition initialized successfully!");
});
