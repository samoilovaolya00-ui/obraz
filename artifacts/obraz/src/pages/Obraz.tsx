import React, { useState, useEffect } from "react";
import { motion, AnimatePresence, useMotionValue, useTransform } from "framer-motion";
import { Lock } from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────
type Step = "welcome" | "step1" | "step2" | "step3" | "step4" | "step5" | "step6" | "loading" | "result";

// ─── Style Cards Data ─────────────────────────────────────────────────────────
const STYLES = [
  { id: 1,  name: "Quiet Luxury",      from: "#E8E3DF", to: "#A79892", light: true  },
  { id: 2,  name: "Structured Edge",   from: "#3D2B24", to: "#1A0A05", light: false },
  { id: 3,  name: "Soft Minimalism",   from: "#F0EBE7", to: "#D8D0CC", light: true  },
  { id: 4,  name: "Power Tailoring",   from: "#1a1a2e", to: "#0d0d1a", light: false },
  { id: 5,  name: "Romantic Drape",    from: "#c9ada7", to: "#7a5c58", light: false },
  { id: 6,  name: "Neo-Classic",       from: "#4a4e69", to: "#22223b", light: false },
  { id: 7,  name: "Effortless Street", from: "#3a3a3a", to: "#1a1a1a", light: false },
  { id: 8,  name: "Opulent Evening",   from: "#2c2c54", to: "#16163a", light: false },
  { id: 9,  name: "Earthy Texture",    from: "#7a5c3d", to: "#4a3020", light: false },
  { id: 10, name: "Coastal Ease",      from: "#b2dfdb", to: "#80cbc4", light: true  },
  { id: 11, name: "Bold Statement",    from: "#bf360c", to: "#7a1e04", light: false },
  { id: 12, name: "Monochrome Study",  from: "#5a5a5a", to: "#1a1a1a", light: false },
];

// ─── Micro-feedback messages ──────────────────────────────────────────────────
const FB_STEP1: Record<string, string> = {
  "Myself — building a daily wardrobe":             "Personal style as a daily ritual.",
  "My professional self — leveling up at work":     "Power dressing meets intention.",
  "Special occasions — dressing for moments":       "You dress for memory, not routine.",
  "All of the above":                               "A complete style identity.",
};
const FB_STEP2: Record<string, string> = {
  "Under 18": "Fashion as a first language.",
  "18–24":    "Your style era is beginning.",
  "25–32":    "Refinement meets exploration.",
  "33–40":    "You know what you want. Rare.",
  "40+":      "Quiet confidence. Very editorial.",
};
const FB_STEP5: Record<string, string> = {
  "ACCESSIBLE": "Smart curation begins here.",
  "CONSIDERED": "Quality over quantity. Refined.",
  "INVESTMENT": "You invest in longevity.",
  "LUXURY":     "Soft luxury detected.",
};
const FB_STEP6: Record<string, string> = {
  "Capsule wardrobe":   "Timeless architecture. Your foundation.",
  "Everyday refinement":"Grace in the mundane.",
  "Workwear":           "Power dressing with intention.",
  "Events":             "You dress for memory.",
  "Travel":             "A wardrobe that moves with you.",
  "Seasonal refresh":   "You embrace evolution.",
};
const LOVE_MSGS = ["Elegant choice.", "Very editorial.", "This says a lot.", "Your fashion map is evolving.", "Soft luxury detected."];
const SKIP_MSGS = ["You prefer structure over noise.", "Contrast noted.", "Your taste is sharpening.", "Interesting. Noted."];
const MAYBE_MSGS = ["Nuance detected.", "Building your visual identity.", "Interesting combination."];

// ─── Shared animation preset ──────────────────────────────────────────────────
const PAGE = {
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  exit:    { opacity: 0, y: -14 },
  transition: { duration: 0.55, ease: [0.25, 0.46, 0.45, 0.94] as const },
};

// ─── Main component ───────────────────────────────────────────────────────────
export default function Obraz() {
  const [currentStep, setCurrentStep] = useState<Step>("welcome");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [feedbackKey, setFeedbackKey] = useState(0);

  const [identity,   setIdentity]   = useState("");
  const [lifestyle,  setLifestyle]  = useState("");
  const [boundaries, setBoundaries] = useState<string[]>([]);
  const [swipeIndex, setSwipeIndex] = useState(0);
  const [likedStyles,setLikedStyles]= useState<string[]>([]);
  const [investment, setInvestment] = useState("");
  const [intention,  setIntention]  = useState("");
  const [msgIdx,     setMsgIdx]     = useState(0);

  const flash = (msg: string) => {
    setFeedback(msg);
    setFeedbackKey(k => k + 1);
    setTimeout(() => setFeedback(null), 1900);
  };
  const go = (step: Step, delay = 380) => setTimeout(() => setCurrentStep(step), delay);

  const onStep1 = (v: string) => { setIdentity(v);   flash(FB_STEP1[v] ?? "Noted."); go("step2"); };
  const onStep2 = (v: string) => { setLifestyle(v);  flash(FB_STEP2[v] ?? "Noted."); go("step3"); };
  const onStep3 = () => {
    const n = boundaries.length;
    flash(n === 0 ? "No limits. The boldest choice." : n <= 2 ? "Selective precision." : n <= 5 ? "Structure shapes your aesthetic." : "Defined boundaries. Very intentional.");
    go("step4");
  };
  const onStep4 = (r: "love" | "save" | "skip" | "maybe") => {
    if (r === "love" || r === "save") {
      setLikedStyles(p => [...p, STYLES[swipeIndex].name]);
      flash(LOVE_MSGS[msgIdx % LOVE_MSGS.length]);
    } else if (r === "skip") {
      flash(SKIP_MSGS[msgIdx % SKIP_MSGS.length]);
    } else {
      flash(MAYBE_MSGS[msgIdx % MAYBE_MSGS.length]);
    }
    setMsgIdx(i => i + 1);
    swipeIndex < STYLES.length - 1 ? setSwipeIndex(i => i + 1) : go("step5");
  };
  const onStep5 = (v: string) => { setInvestment(v); flash(FB_STEP5[v] ?? "Noted."); go("step6"); };
  const onStep6 = (v: string) => { setIntention(v);  flash(FB_STEP6[v] ?? "Building your profile."); go("loading"); };

  const restart = () => {
    setIdentity(""); setLifestyle(""); setBoundaries([]); setSwipeIndex(0);
    setLikedStyles([]); setInvestment(""); setIntention(""); setMsgIdx(0);
    setCurrentStep("welcome");
  };

  return (
    <div className="min-h-[100dvh] w-full bg-[#F6F1EE] text-[#4E1D10] overflow-hidden relative flex justify-center">
      <div className="w-full max-w-[420px] relative z-10 flex flex-col h-[100dvh]">
        <AnimatePresence mode="wait">
          {currentStep === "welcome" && <WelcomeScreen key="welcome" onStart={() => setCurrentStep("step1")} />}
          {currentStep === "step1"   && <Step1 key="step1" onSelect={onStep1} />}
          {currentStep === "step2"   && <Step2 key="step2" onSelect={onStep2} />}
          {currentStep === "step3"   && <Step3 key="step3" selected={boundaries} onToggle={b => setBoundaries(p => p.includes(b) ? p.filter(x => x !== b) : [...p, b])} onNext={onStep3} />}
          {currentStep === "step4"   && <Step4 key="step4" currentIndex={swipeIndex} onReaction={onStep4} />}
          {currentStep === "step5"   && <Step5 key="step5" onSelect={onStep5} />}
          {currentStep === "step6"   && <Step6 key="step6" onSelect={onStep6} />}
          {currentStep === "loading" && <LoadingScreen key="loading" onComplete={() => setCurrentStep("result")} />}
          {currentStep === "result"  && <ResultScreen key="result" likedCount={likedStyles.length} likedStyles={likedStyles} onRestart={restart} />}
        </AnimatePresence>

        {/* ── Micro-feedback toast ── */}
        <AnimatePresence>
          {feedback && (
            <motion.div
              key={feedbackKey}
              initial={{ opacity: 0, y: 14, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0,  filter: "blur(0px)" }}
              exit={{    opacity: 0, y: -10, filter: "blur(4px)" }}
              transition={{ duration: 0.38, ease: [0.25, 0.46, 0.45, 0.94] }}
              className="fixed bottom-[88px] left-1/2 -translate-x-1/2 z-[200] pointer-events-none w-max max-w-[300px]"
            >
              <div className="px-5 py-[10px] rounded-full text-[11px] font-medium tracking-[0.08em] text-center"
                style={{ background: "rgba(43,26,20,0.9)", color: "#F6F1EE", backdropFilter: "blur(16px)", boxShadow: "0 8px 32px rgba(0,0,0,0.22)", fontFamily: "'Montserrat',sans-serif" }}>
                {feedback}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

// ─── Shared sub-components ────────────────────────────────────────────────────

function ObrazLogo({ color = "#FCFCFC", size = 48 }: { color?: string; size?: number }) {
  return (
    <span style={{ fontFamily: "'Cormorant Garant',Georgia,serif", fontSize: size, fontWeight: 300, letterSpacing: "0.05em", color, lineHeight: 1, display: "inline-block" }}>
      obraz
    </span>
  );
}

function TopNav({ step, total = 6 }: { step: number; total?: number }) {
  return (
    <div className="absolute top-0 left-0 right-0 z-50">
      <div className="h-[1.5px] w-full bg-[rgba(43,26,20,0.06)]">
        <motion.div className="h-full bg-[#4E1D10]" initial={{ width: 0 }} animate={{ width: `${(step / total) * 100}%` }} transition={{ duration: 0.5, ease: "easeOut" }} />
      </div>
      <div className="flex justify-between items-center px-6 pt-4 pb-1">
        <ObrazLogo color="#C0B0A8" size={14} />
        <span className="text-[10px] tracking-[0.12em] text-[#C0B0A8]" style={{ fontFamily: "'Montserrat',sans-serif" }}>
          {String(step).padStart(2,"0")} / {String(total).padStart(2,"0")}
        </span>
      </div>
    </div>
  );
}

function AmbientLayer() {
  return (
    <>
      <motion.div className="absolute inset-0 pointer-events-none"
        animate={{ background: [
          "radial-gradient(ellipse at 25% 20%, rgba(167,152,146,0.09) 0%, transparent 55%)",
          "radial-gradient(ellipse at 75% 75%, rgba(167,152,146,0.09) 0%, transparent 55%)",
          "radial-gradient(ellipse at 25% 20%, rgba(167,152,146,0.09) 0%, transparent 55%)",
        ]}}
        transition={{ duration: 9, repeat: Infinity, ease: "linear" }}
      />
      <motion.div className="absolute inset-0 pointer-events-none"
        animate={{ background: [
          "radial-gradient(ellipse at 80% 15%, rgba(226,218,216,0.11) 0%, transparent 45%)",
          "radial-gradient(ellipse at 15% 85%, rgba(226,218,216,0.11) 0%, transparent 45%)",
          "radial-gradient(ellipse at 80% 15%, rgba(226,218,216,0.11) 0%, transparent 45%)",
        ]}}
        transition={{ duration: 13, repeat: Infinity, ease: "linear", delay: 4 }}
      />
    </>
  );
}

// ─── Welcome screen ───────────────────────────────────────────────────────────
function WelcomeScreen({ onStart }: { onStart: () => void }) {
  return (
    <motion.div className="flex flex-col flex-1 relative overflow-hidden"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.8 }}>
      <div className="absolute inset-0" style={{ backgroundImage: "url('/obraz/splash-brand.png')", backgroundSize: "310%", backgroundPosition: "91% 52%", filter: "blur(6px) brightness(0.82) saturate(1.1)", transform: "scale(1.04)", transformOrigin: "center" }} />
      <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 30%, rgba(40,20,10,0.55) 100%)" }} />
      <div className="relative flex-1 flex flex-col items-center justify-center gap-5 px-8">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease: [0.25, 0.46, 0.45, 0.94] }} className="flex flex-col items-center gap-4">
          <ObrazLogo color="#FCFCFC" size={56} />
          <div className="h-[0.5px] w-16 bg-[rgba(252,252,252,0.35)]" />
          <p className="text-center" style={{ fontFamily: "'Montserrat',sans-serif", fontSize: 11, color: "rgba(252,252,252,0.65)", letterSpacing: "0.14em" }}>
            МЕСТО, ГДЕ МОДА ПЕРСОНАЛЬНА
          </p>
        </motion.div>
      </div>
      <motion.div className="relative px-8 pb-12" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.5 }}>
        <button onClick={onStart} data-testid="button-begin"
          className="w-full h-[56px] text-[#2B1A14] text-[13px] font-semibold tracking-[0.08em] transition-all duration-300 hover:-translate-y-[1px] active:scale-[0.98]"
          style={{ fontFamily: "'Montserrat',sans-serif", background: "rgba(246,241,238,0.96)", borderRadius: 10, backdropFilter: "blur(8px)", boxShadow: "0 12px 40px rgba(0,0,0,0.18)" }}>
          Begin Discovery
        </button>
        <p className="text-center mt-4 text-[11px] tracking-[0.1em]" style={{ color: "rgba(252,252,252,0.38)", fontFamily: "'Montserrat',sans-serif" }}>
          6 questions · 3 minutes
        </p>
      </motion.div>
    </motion.div>
  );
}

// ─── Step 1 — Atmospheric stacked identity cards ──────────────────────────────
function Step1({ onSelect }: { onSelect: (v: string) => void }) {
  const cards = [
    { label: "Myself — building a daily wardrobe",           bg: "#EEE8E4", fg: "#2B1A14", border: "#DDD6D2" },
    { label: "My professional self — leveling up at work",   bg: "#2B1A14", fg: "#F6F1EE", border: "#4E1D10" },
    { label: "Special occasions — dressing for moments",     bg: "#A79892", fg: "#F6F1EE", border: "#8C7E79" },
    { label: "All of the above",                             bg: "#F6F1EE", fg: "#4E1D10", border: "#E2DAD8" },
  ];
  return (
    <motion.div className="flex-1 flex flex-col pt-[72px] px-5 pb-8 relative overflow-hidden bg-[#F6F1EE]"
      {...PAGE}>
      <AmbientLayer />
      <TopNav step={1} />
      <div className="relative z-10 mb-6 mt-2">
        <div className="text-[10px] tracking-[0.22em] text-[#B0A49E] mb-3" style={{ fontFamily: "'Montserrat',sans-serif" }}>IDENTITY</div>
        <h2 className="text-[28px] font-light text-[#2B1A14] leading-[1.25]" style={{ fontFamily: "'Cormorant Garant',serif" }}>
          Who are we<br />styling for?
        </h2>
      </div>
      <div className="relative z-10 flex flex-col gap-[10px] flex-1 justify-center">
        {cards.map((c, i) => (
          <motion.button
            key={c.label} data-testid={`card-identity-${i}`}
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.05 + i * 0.07, ease: [0.25, 0.46, 0.45, 0.94] }}
            whileTap={{ scale: 0.97 }}
            onClick={() => onSelect(c.label)}
            className="w-full min-h-[82px] rounded-[16px] px-6 py-5 text-left flex items-center justify-between cursor-pointer"
            style={{ background: c.bg, border: `1px solid ${c.border}`, boxShadow: "0 2px 20px rgba(43,26,20,0.04)" }}>
            <span className="text-[13px] font-normal leading-[1.45] max-w-[230px]" style={{ color: c.fg, fontFamily: "'Montserrat',sans-serif" }}>
              {c.label}
            </span>
            <div className="w-[32px] h-[32px] rounded-full flex-shrink-0 ml-3 flex items-center justify-center"
              style={{ background: c.fg === "#F6F1EE" ? "rgba(246,241,238,0.14)" : "rgba(43,26,20,0.07)" }}>
              <span style={{ color: c.fg, fontSize: 18, lineHeight: 1 }}>›</span>
            </div>
          </motion.button>
        ))}
      </div>
    </motion.div>
  );
}

// ─── Step 2 — Editorial drum / focus selector ─────────────────────────────────
function Step2({ onSelect }: { onSelect: (v: string) => void }) {
  const options = ["Under 18", "18–24", "25–32", "33–40", "40+"];
  const [focused, setFocused] = useState(2);

  return (
    <motion.div className="flex-1 flex flex-col pt-[72px] px-6 pb-8 relative overflow-hidden bg-[#F6F1EE]"
      {...PAGE}>
      <AmbientLayer />
      <TopNav step={2} />
      <div className="relative z-10 mb-2 mt-2">
        <div className="text-[10px] tracking-[0.22em] text-[#B0A49E] mb-3" style={{ fontFamily: "'Montserrat',sans-serif" }}>CHAPTER</div>
        <h2 className="text-[28px] font-light text-[#2B1A14] leading-[1.25]" style={{ fontFamily: "'Cormorant Garant',serif" }}>
          Your lifestyle<br />chapter.
        </h2>
      </div>

      {/* Drum picker */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center gap-[2px]">
        {/* Focus line */}
        <div className="absolute left-6 right-6 h-[1px] pointer-events-none" style={{ background: "rgba(78,29,16,0.1)", top: "50%", transform: "translateY(-28px)" }} />
        <div className="absolute left-6 right-6 h-[1px] pointer-events-none" style={{ background: "rgba(78,29,16,0.1)", top: "50%", transform: "translateY(28px)" }} />

        {options.map((opt, i) => {
          const dist = Math.abs(i - focused);
          const isActive = i === focused;
          return (
            <motion.button key={opt}
              animate={{ scale: isActive ? 1 : 0.75 - dist * 0.04, opacity: isActive ? 1 : Math.max(0.15, 0.6 - dist * 0.18) }}
              transition={{ type: "spring", stiffness: 320, damping: 28 }}
              onClick={() => setFocused(i)}
              className="cursor-pointer select-none leading-none py-[6px]"
              style={{ fontFamily: "'Cormorant Garant',serif", fontSize: isActive ? 54 : 40, fontWeight: 300, color: isActive ? "#2B1A14" : "#A79892", letterSpacing: "0.04em" }}>
              {opt}
            </motion.button>
          );
        })}
      </div>

      <motion.div className="relative z-10" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
        <button data-testid="button-confirm-stage"
          onClick={() => onSelect(options[focused])}
          className="w-full h-[52px] rounded-[12px] font-medium tracking-[0.07em] text-[13px] transition-all hover:-translate-y-[1px] active:scale-[0.98]"
          style={{ background: "#2B1A14", color: "#F6F1EE", fontFamily: "'Montserrat',sans-serif", boxShadow: "0 8px 28px rgba(43,26,20,0.18)" }}>
          This is my chapter
        </button>
      </motion.div>
    </motion.div>
  );
}

// ─── Step 3 — Floating drifting chips ────────────────────────────────────────
function Step3({ selected, onToggle, onNext }: { selected: string[]; onToggle: (v: string) => void; onNext: () => void }) {
  const chips = ["No heels", "Covered arms", "Covered legs", "No deep necklines", "Prefer oversized", "Natural fabrics", "Neutral colors only", "Office-ready", "No prints", "Midi lengths only"];
  const floatDelays = [0, 0.8, 1.6, 0.4, 1.2, 0, 2.0, 0.6, 1.4, 0.2];
  const floatDurations = [3.2, 2.8, 3.6, 2.6, 3.4, 3.0, 2.9, 3.5, 2.7, 3.1];

  return (
    <motion.div className="flex-1 flex flex-col pt-[72px] px-5 pb-8 relative overflow-hidden bg-[#F6F1EE]"
      {...PAGE}>
      <AmbientLayer />
      <TopNav step={3} />
      <div className="relative z-10 mt-2 mb-5">
        <div className="text-[10px] tracking-[0.22em] text-[#B0A49E] mb-3" style={{ fontFamily: "'Montserrat',sans-serif" }}>BOUNDARIES</div>
        <h2 className="text-[28px] font-light text-[#2B1A14] leading-[1.25] mb-1" style={{ fontFamily: "'Cormorant Garant',serif" }}>
          Define your<br />aesthetic limits.
        </h2>
        <p className="text-[12px] text-[#B0A49E] tracking-[0.04em]" style={{ fontFamily: "'Montserrat',sans-serif" }}>Select all that apply.</p>
      </div>

      <div className="relative z-10 flex flex-wrap gap-[10px] flex-1 content-start">
        {chips.map((chip, i) => {
          const isSel = selected.includes(chip);
          return (
            <motion.button
              key={chip} data-testid={`chip-${chip.replace(/\s+/g,"-").toLowerCase()}`}
              initial={{ opacity: 0, scale: 0.85, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: [0, -5, 0] }}
              transition={{ opacity: { delay: i * 0.04, duration: 0.4 }, scale: { delay: i * 0.04, duration: 0.4 }, y: { delay: floatDelays[i % 10], duration: floatDurations[i % 10], repeat: Infinity, ease: "easeInOut" } }}
              whileTap={{ scale: 0.93 }}
              onClick={() => onToggle(chip)}
              className="h-[40px] px-[18px] rounded-full text-[12px] cursor-pointer transition-colors duration-200"
              style={{
                fontFamily: "'Montserrat',sans-serif",
                fontWeight: isSel ? 600 : 400,
                background: isSel ? "#2B1A14" : "rgba(252,252,252,0.7)",
                color: isSel ? "#F6F1EE" : "#4E1D10",
                border: isSel ? "1px solid #2B1A14" : "1px solid #DDD6D2",
                backdropFilter: "blur(8px)",
                letterSpacing: "0.04em",
              }}>
              {chip}
            </motion.button>
          );
        })}
      </div>

      <div className="relative z-10 mt-6">
        {selected.length > 0 ? (
          <motion.button data-testid="button-continue"
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            onClick={onNext}
            className="w-full h-[52px] rounded-[12px] font-medium tracking-[0.07em] text-[13px] transition-all hover:-translate-y-[1px] active:scale-[0.98]"
            style={{ background: "#2B1A14", color: "#F6F1EE", fontFamily: "'Montserrat',sans-serif", boxShadow: "0 8px 28px rgba(43,26,20,0.18)" }}>
            Apply limits ({selected.length})
          </motion.button>
        ) : (
          <button data-testid="button-skip" onClick={onNext}
            className="w-full text-center py-4 text-[12px] tracking-[0.08em] transition-colors"
            style={{ color: "#B0A49E", fontFamily: "'Montserrat',sans-serif" }}>
            No limits — skip
          </button>
        )}
      </div>
    </motion.div>
  );
}

// ─── Step 4 — Cinematic swipe deck ───────────────────────────────────────────
function Step4({ currentIndex, onReaction }: { currentIndex: number; onReaction: (r: "love" | "save" | "skip" | "maybe") => void }) {
  const style = STYLES[currentIndex];
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-160, 160], [-14, 14]);
  const opacityLove = useTransform(x, [20, 100], [0, 1]);
  const opacitySkip = useTransform(x, [-20, -100], [0, 1]);
  const progress = ((currentIndex + 1) / STYLES.length) * 100;

  return (
    <motion.div className="flex-1 flex flex-col pt-[72px] pb-6 relative overflow-hidden bg-[#F6F1EE]"
      {...PAGE}>
      <TopNav step={4} />
      <div className="px-6 mt-2 mb-4">
        <div className="text-[10px] tracking-[0.22em] text-[#B0A49E] mb-1" style={{ fontFamily: "'Montserrat',sans-serif" }}>TASTE</div>
        <h2 className="text-[22px] font-light text-[#2B1A14]" style={{ fontFamily: "'Cormorant Garant',serif" }}>
          Build your style vocabulary.
        </h2>
      </div>

      {/* Progress bar for deck */}
      <div className="mx-6 h-[2px] rounded-full bg-[#E2DAD8] mb-4">
        <motion.div className="h-full rounded-full bg-[#4E1D10]" animate={{ width: `${progress}%` }} transition={{ duration: 0.3 }} />
      </div>

      <div className="relative flex-1 flex flex-col items-center px-6">
        {/* Background card (next) */}
        {currentIndex + 1 < STYLES.length && (
          <div className="absolute top-3 w-full max-w-[340px] h-[400px] rounded-[20px] scale-[0.93] opacity-50"
            style={{ background: `linear-gradient(135deg, ${STYLES[currentIndex + 1].from}, ${STYLES[currentIndex + 1].to})`, zIndex: 0 }} />
        )}

        {/* Active swipe card */}
        <AnimatePresence mode="popLayout">
          {style && (
            <motion.div
              key={style.id} data-testid="swipe-card"
              className="w-full max-w-[340px] h-[400px] rounded-[20px] absolute top-0 overflow-hidden cursor-grab active:cursor-grabbing flex items-end"
              style={{ x, rotate, zIndex: 1, background: `linear-gradient(135deg, ${style.from}, ${style.to})`, boxShadow: "0 20px 60px rgba(43,26,20,0.15)" }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.18}
              onDragEnd={(_, { offset }) => {
                if (offset.x > 80) onReaction("love");
                else if (offset.x < -80) onReaction("skip");
              }}
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.88, opacity: 0, transition: { duration: 0.25 } }}
              transition={{ type: "spring", stiffness: 280, damping: 28 }}>

              {/* LOVE indicator */}
              <motion.div style={{ opacity: opacityLove }}
                className="absolute top-7 left-7 border-2 border-white text-white text-[13px] font-semibold tracking-[0.12em] px-4 py-[5px] rounded-[6px] rotate-[-12deg]">
                LOVE
              </motion.div>
              {/* SKIP indicator */}
              <motion.div style={{ opacity: opacitySkip }}
                className="absolute top-7 right-7 border-2 border-white text-white text-[13px] font-semibold tracking-[0.12em] px-4 py-[5px] rounded-[6px] rotate-[12deg]">
                SKIP
              </motion.div>

              {/* Card label */}
              <div className="w-full px-6 pb-6 pt-12"
                style={{ background: "linear-gradient(to top, rgba(0,0,0,0.5) 0%, transparent 100%)" }}>
                <span className="text-white text-[18px] font-light tracking-[0.06em]" style={{ fontFamily: "'Cormorant Garant',serif" }}>
                  {style.name}
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Action buttons */}
        <div className="absolute bottom-0 flex gap-4 items-center">
          <motion.button data-testid="button-reaction-skip" whileTap={{ scale: 0.9 }}
            onClick={() => onReaction("skip")}
            className="w-[52px] h-[52px] rounded-full flex items-center justify-center text-[22px] text-[#A79892]"
            style={{ background: "rgba(252,252,252,0.9)", border: "1px solid #E2DAD8", backdropFilter: "blur(8px)", boxShadow: "0 4px 16px rgba(43,26,20,0.06)" }}>
            ×
          </motion.button>
          <motion.button data-testid="button-reaction-maybe" whileTap={{ scale: 0.9 }}
            onClick={() => onReaction("maybe")}
            className="w-[44px] h-[44px] rounded-full flex items-center justify-center text-[18px] text-[#A79892]"
            style={{ background: "rgba(252,252,252,0.9)", border: "1px solid #E2DAD8", backdropFilter: "blur(8px)" }}>
            ◎
          </motion.button>
          <motion.button data-testid="button-reaction-love" whileTap={{ scale: 0.9 }}
            onClick={() => onReaction("love")}
            className="w-[52px] h-[52px] rounded-full flex items-center justify-center text-[22px]"
            style={{ background: "#4E1D10", color: "#F6F1EE", boxShadow: "0 8px 24px rgba(78,29,16,0.3)" }}>
            ♡
          </motion.button>
          <motion.button data-testid="button-reaction-save" whileTap={{ scale: 0.9 }}
            onClick={() => onReaction("save")}
            className="w-[44px] h-[44px] rounded-full flex items-center justify-center text-[18px]"
            style={{ background: "#2B1A14", color: "#F6F1EE", boxShadow: "0 6px 16px rgba(43,26,20,0.22)" }}>
            ✦
          </motion.button>
        </div>
      </div>

      <div className="absolute bottom-6 right-6 text-[10px] tracking-[0.12em] text-[#B0A49E]" style={{ fontFamily: "'Montserrat',sans-serif" }}>
        {String(currentIndex + 1).padStart(2,"0")} / {String(STYLES.length).padStart(2,"0")}
      </div>
    </motion.div>
  );
}

// ─── Step 5 — Tap-to-expand investment accordion ──────────────────────────────
function Step5({ onSelect }: { onSelect: (v: string) => void }) {
  const [expanded, setExpanded] = useState<string | null>(null);
  const tiers = [
    { id: "ACCESSIBLE", title: "Accessible",  sub: "Up to $100",   brands: "Arket · COS · & Other Stories",     bg: "#F0EBE7", border: "#DDD6D2", dark: false },
    { id: "CONSIDERED", title: "Considered",  sub: "$100–$300",    brands: "Sandro · Ba&sh · Reiss",            bg: "#E2DAD8", border: "#CEC6C2", dark: false },
    { id: "INVESTMENT", title: "Investment",  sub: "$300–$800",    brands: "Theory · Toteme · Max Mara",        bg: "#2B1A14", border: "#4E1D10", dark: true  },
    { id: "LUXURY",     title: "Luxury",      sub: "$800+",        brands: "The Row · Jil Sander · Lemaire",   bg: "#160A06", border: "#2B1A14", dark: true  },
  ];

  return (
    <motion.div className="flex-1 flex flex-col pt-[72px] px-5 pb-8 relative overflow-hidden bg-[#F6F1EE]"
      {...PAGE}>
      <AmbientLayer />
      <TopNav step={5} />
      <div className="relative z-10 mt-2 mb-6">
        <div className="text-[10px] tracking-[0.22em] text-[#B0A49E] mb-3" style={{ fontFamily: "'Montserrat',sans-serif" }}>INVESTMENT</div>
        <h2 className="text-[28px] font-light text-[#2B1A14] leading-[1.25]" style={{ fontFamily: "'Cormorant Garant',serif" }}>
          Your fashion<br />investment level.
        </h2>
      </div>

      <div className="relative z-10 flex flex-col gap-[10px]">
        {tiers.map((t, i) => {
          const isOpen = expanded === t.id;
          const textColor = t.dark ? "#F6F1EE" : "#2B1A14";
          const mutedColor = t.dark ? "rgba(246,241,238,0.45)" : "#A79892";

          return (
            <motion.div key={t.id} data-testid={`card-tier-${t.id.toLowerCase()}`}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.04 + i * 0.07 }}
              className="rounded-[16px] overflow-hidden cursor-pointer"
              style={{ background: t.bg, border: `1px solid ${t.border}`, boxShadow: isOpen ? "0 8px 32px rgba(43,26,20,0.1)" : "0 2px 12px rgba(43,26,20,0.04)" }}>

              {/* Collapsed header */}
              <div className="flex items-center justify-between px-6 h-[68px]" onClick={() => setExpanded(isOpen ? null : t.id)}>
                <div>
                  <div className="text-[14px] font-medium tracking-[0.06em]" style={{ color: textColor, fontFamily: "'Montserrat',sans-serif" }}>{t.title}</div>
                  {!isOpen && <div className="text-[11px] tracking-[0.04em] mt-[2px]" style={{ color: mutedColor, fontFamily: "'Montserrat',sans-serif" }}>{t.sub} per piece</div>}
                </div>
                <motion.div animate={{ rotate: isOpen ? 45 : 0 }} transition={{ duration: 0.28 }}
                  className="w-[28px] h-[28px] rounded-full flex items-center justify-center text-[16px]"
                  style={{ background: t.dark ? "rgba(246,241,238,0.1)" : "rgba(43,26,20,0.06)", color: mutedColor }}>
                  +
                </motion.div>
              </div>

              {/* Expanded content */}
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }}
                    style={{ overflow: "hidden" }}>
                    <div className="px-6 pb-6">
                      <div className="h-[0.5px] w-full mb-4" style={{ background: t.dark ? "rgba(252,252,252,0.1)" : "#E2DAD8" }} />
                      <div className="text-[12px] mb-2 tracking-[0.06em]" style={{ color: mutedColor, fontFamily: "'Montserrat',sans-serif" }}>{t.brands}</div>
                      <div className="text-[26px] font-light mb-5" style={{ color: textColor, fontFamily: "'Cormorant Garant',serif", letterSpacing: "0.04em" }}>{t.sub} per piece</div>
                      <button
                        data-testid={`button-select-${t.id.toLowerCase()}`}
                        onClick={(e) => { e.stopPropagation(); onSelect(t.id); }}
                        className="w-full h-[46px] rounded-[10px] text-[12px] font-semibold tracking-[0.08em] transition-all hover:-translate-y-[1px] active:scale-[0.98]"
                        style={{ background: t.dark ? "#F6F1EE" : "#2B1A14", color: t.dark ? "#2B1A14" : "#F6F1EE", fontFamily: "'Montserrat',sans-serif", boxShadow: t.dark ? "0 6px 20px rgba(0,0,0,0.15)" : "0 6px 20px rgba(43,26,20,0.2)" }}>
                        Choose this tier
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}

// ─── Step 6 — Editorial large-type intention selector ─────────────────────────
function Step6({ onSelect }: { onSelect: (v: string) => void }) {
  const [selected, setSelected] = useState<string | null>(null);
  const words = [
    { label: "Capsule wardrobe",   size: 30, weight: 300 },
    { label: "Workwear",           size: 40, weight: 300 },
    { label: "Everyday refinement",size: 22, weight: 400 },
    { label: "Events",             size: 46, weight: 300 },
    { label: "Travel",             size: 34, weight: 300 },
    { label: "Seasonal refresh",   size: 24, weight: 400 },
  ];

  return (
    <motion.div className="flex-1 flex flex-col pt-[72px] px-6 pb-8 relative overflow-hidden bg-[#F6F1EE]"
      {...PAGE}>
      <AmbientLayer />
      <TopNav step={6} />
      <div className="relative z-10 mt-2 mb-3">
        <div className="text-[10px] tracking-[0.22em] text-[#B0A49E] mb-3" style={{ fontFamily: "'Montserrat',sans-serif" }}>INTENTION</div>
        <h2 className="text-[28px] font-light text-[#2B1A14] leading-[1.25]" style={{ fontFamily: "'Cormorant Garant',serif" }}>
          What are you<br />building toward?
        </h2>
      </div>

      <div className="relative z-10 flex-1 flex flex-col justify-center gap-0 border-t border-[#E2DAD8] mt-4">
        {words.map((w, i) => {
          const isSel = selected === w.label;
          return (
            <motion.button
              key={w.label} data-testid={`word-${w.label.replace(/\s+/g,"-").toLowerCase()}`}
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.06 + i * 0.07, ease: [0.25, 0.46, 0.45, 0.94] }}
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                setSelected(w.label);
                setTimeout(() => onSelect(w.label), 380);
              }}
              className="text-left py-[10px] border-b cursor-pointer transition-colors duration-200"
              style={{
                fontFamily: "'Cormorant Garant',serif",
                fontSize: w.size,
                fontWeight: w.weight,
                color: isSel ? "#2B1A14" : "#C0B8B4",
                borderColor: isSel ? "#4E1D10" : "#E2DAD8",
                letterSpacing: "0.02em",
                lineHeight: 1.15,
              }}>
              {w.label}
              {isSel && (
                <motion.span initial={{ opacity: 0, x: -4 }} animate={{ opacity: 1, x: 0 }}
                  className="ml-3 text-[16px]" style={{ color: "#4E1D10" }}>
                  ✓
                </motion.span>
              )}
            </motion.button>
          );
        })}
      </div>
    </motion.div>
  );
}

// ─── Loading screen ───────────────────────────────────────────────────────────
function LoadingScreen({ onComplete }: { onComplete: () => void }) {
  const items = ["Reading visual preferences", "Mapping silhouette affinity", "Detecting style patterns", "Building your wardrobe profile", "Preparing your Obraz edit"];

  useEffect(() => {
    const t = setTimeout(onComplete, 4000);
    return () => clearTimeout(t);
  }, [onComplete]);

  return (
    <motion.div className="flex-1 flex flex-col relative overflow-hidden"
      style={{ background: "#160A06" }}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.8 } }}>

      {/* Animated warm orbs */}
      <motion.div className="absolute pointer-events-none rounded-full"
        style={{ width: "70vw", height: "70vw", top: "-20%", left: "-15%", background: "#4E1D10", filter: "blur(80px)" }}
        animate={{ x: [0, 20, 0], y: [0, -30, 0], opacity: [0.3, 0.5, 0.3] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }} />
      <motion.div className="absolute pointer-events-none rounded-full"
        style={{ width: "60vw", height: "60vw", bottom: "-10%", right: "-10%", background: "#2B1A14", filter: "blur(70px)" }}
        animate={{ x: [0, -15, 0], y: [0, 20, 0], opacity: [0.4, 0.6, 0.4] }}
        transition={{ duration: 11, repeat: Infinity, ease: "easeInOut", delay: 2 }} />

      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-8 text-center">
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <ObrazLogo color="rgba(246,241,238,0.4)" size={18} />
        </motion.div>
        <motion.h2 className="text-[22px] font-light mt-5 mb-8 leading-[1.3]"
          style={{ fontFamily: "'Cormorant Garant',serif", color: "#F6F1EE", letterSpacing: "0.04em" }}
          initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          Analyzing your<br />fashion language
        </motion.h2>

        <div className="flex flex-col gap-[14px] text-left w-full max-w-[260px]">
          {items.map((item, i) => (
            <motion.div key={item} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6 + i * 0.5, duration: 0.7 }}
              className="flex items-center gap-3">
              <motion.div className="w-[6px] h-[6px] rounded-full flex-shrink-0"
                style={{ background: "#A79892" }}
                initial={{ scale: 0 }} animate={{ scale: 1 }}
                transition={{ delay: 0.6 + i * 0.5, type: "spring" }} />
              <span className="text-[12px] tracking-[0.06em]" style={{ color: "rgba(246,241,238,0.5)", fontFamily: "'Montserrat',sans-serif" }}>
                {item}
              </span>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

// ─── Result screen ────────────────────────────────────────────────────────────
function ResultScreen({ likedCount, likedStyles, onRestart }: { likedCount: number; likedStyles: string[]; onRestart: () => void }) {
  const score = Math.min(97, 80 + Math.floor(likedCount * 1.2));
  const [displayScore, setDisplayScore] = useState(0);

  useEffect(() => {
    let start = 0;
    const increment = score / (1200 / 16);
    const t = setInterval(() => {
      start += increment;
      if (start >= score) { setDisplayScore(score); clearInterval(t); }
      else setDisplayScore(Math.floor(start));
    }, 16);
    return () => clearInterval(t);
  }, [score]);

  const darkCount     = likedStyles.filter(s => ["Structured Edge","Power Tailoring","Monochrome Study","Neo-Classic","Urban Utility"].includes(s)).length;
  const softCount     = likedStyles.filter(s => ["Quiet Luxury","Soft Minimalism","Polished Casual","Earthy Texture"].includes(s)).length;
  const romanticCount = likedStyles.filter(s => ["Romantic Drape","Feminine Volume","Opulent Evening"].includes(s)).length;
  const boldCount     = likedStyles.filter(s => ["Bold Statement","Asymmetric Modern","Effortless Street"].includes(s)).length;
  const max = Math.max(darkCount, softCount, romanticCount, boldCount);

  let archetype = "Structured Softness";
  let description = "You balance precise tailoring with understated femininity.";
  if (max > 2) {
    if (max === darkCount)     { archetype = "Structured Power";     description = "Your presence is defined by sharp lines and uncompromising aesthetics."; }
    else if (max === softCount) { archetype = "Effortless Quiet";    description = "You gravitate towards refined simplicity and high-quality textures."; }
    else if (max === romanticCount){ archetype = "Romantic Architecture"; description = "You blend fluid shapes with structured elegance seamlessly."; }
    else if (max === boldCount) { archetype = "Editorial Edge";      description = "You embrace the unconventional with confidence and poise."; }
  }

  const previews = [{ name: "Tailored Overcoat", price: "$350" }, { name: "Wide-Leg Trousers", price: "$180" }, { name: "Silk Shell Top", price: "$120" }];

  return (
    <motion.div className="flex-1 flex flex-col pt-12 pb-8 px-6 bg-[#F6F1EE] overflow-y-auto"
      style={{ scrollbarWidth: "none" }}
      initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { duration: 1 } }}>
      <div className="mb-8"><ObrazLogo color="#4E1D10" size={26} /></div>

      <div className="mb-8">
        <h1 className="font-light text-[#4E1D10] leading-tight" style={{ fontFamily: "'Cormorant Garant',serif", fontSize: 36, letterSpacing: "0.02em" }}>
          <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>Your Obraz</motion.span><br />
          <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>is ready.</motion.span>
        </h1>
      </div>

      <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.8 }}
        className="p-6 rounded-[16px] bg-[#2B1A14] text-[#FCFCFC] mb-5">
        <div className="text-[10px] tracking-[0.18em] text-[#A79892] mb-2" style={{ fontFamily: "'Montserrat',sans-serif" }}>YOUR ARCHETYPE</div>
        <div className="text-[24px] font-light mb-3" data-testid="text-archetype-name"
          style={{ fontFamily: "'Cormorant Garant',serif", letterSpacing: "0.04em" }}>{archetype}</div>
        <div className="h-[0.5px] w-full bg-white opacity-[0.08] mb-3" />
        <div className="text-[12px] leading-[1.7] text-[#D8D0CC]" data-testid="text-archetype-description"
          style={{ fontFamily: "'Montserrat',sans-serif" }}>{description}</div>
      </motion.div>

      <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 1 }}
        className="p-6 rounded-[16px] border border-[#E2DAD8] bg-[#FCFCFC] mb-8 flex flex-col items-center">
        <div className="text-[10px] tracking-[0.18em] text-[#A79892] mb-1" style={{ fontFamily: "'Montserrat',sans-serif" }}>STYLE MATCH</div>
        <div className="font-light text-[#4E1D10]" data-testid="text-score"
          style={{ fontFamily: "'Cormorant Garant',serif", fontSize: 56, letterSpacing: "0.02em", lineHeight: 1 }}>{displayScore}%</div>
        <div className="text-[11px] text-[#B0A49E] mt-1" style={{ fontFamily: "'Montserrat',sans-serif" }}>Based on your taste signals.</div>
      </motion.div>

      <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 1.2 }} className="mb-8">
        <div className="text-[10px] tracking-[0.18em] text-[#A79892] mb-4" style={{ fontFamily: "'Montserrat',sans-serif" }}>YOUR FIRST EDIT</div>
        <div className="flex gap-4 overflow-x-auto pb-3" style={{ scrollbarWidth: "none" }}>
          {previews.map((item, i) => (
            <div key={i} className="min-w-[140px] rounded-[14px] border border-[#E2DAD8] bg-[#FCFCFC] p-2">
              <div className="w-full h-[170px] rounded-[10px] mb-3" style={{ background: `linear-gradient(135deg, #2B1A14, #A79892)` }} />
              <div className="text-[12px] font-medium text-[#4E1D10] mb-1 px-1" style={{ fontFamily: "'Montserrat',sans-serif" }}>{item.name}</div>
              <div className="text-[11px] text-[#B0A49E] px-1" style={{ fontFamily: "'Montserrat',sans-serif" }}>{item.price}</div>
            </div>
          ))}
        </div>
      </motion.div>

      <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 1.4 }} className="mb-10">
        <div className="flex items-center gap-2 mb-4">
          <span className="text-[10px] tracking-[0.18em] text-[#A79892]" style={{ fontFamily: "'Montserrat',sans-serif" }}>FULL</span>
          <ObrazLogo color="#A79892" size={13} />
          <span className="text-[10px] tracking-[0.18em] text-[#A79892]" style={{ fontFamily: "'Montserrat',sans-serif" }}>INTELLIGENCE</span>
        </div>
        {["AI Outfit Builder", "Capsule Planner", "Daily Styling", "Smart Shopping Radar"].map((feat, i) => (
          <div key={i} className="flex justify-between items-center py-4 border-b border-[#E2DAD8]" style={{ filter: "blur(2.5px)" }}>
            <span className="text-[13px] text-[#4E1D10]" style={{ fontFamily: "'Montserrat',sans-serif" }}>{feat}</span>
            <Lock className="w-4 h-4 text-[#B0A49E]" />
          </div>
        ))}
      </motion.div>

      <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 1.6 }}
        className="mt-auto flex flex-col items-center gap-3 pt-2 pb-2">
        <button data-testid="button-enter-obraz"
          className="w-full h-[54px] rounded-[12px] text-[13px] font-semibold tracking-[0.08em] transition-all hover:-translate-y-[1px] active:scale-[0.98]"
          style={{ background: "#2B1A14", color: "#F6F1EE", fontFamily: "'Montserrat',sans-serif", boxShadow: "0 10px 30px rgba(43,26,20,0.22)" }}>
          Enter Obraz
        </button>
        <button data-testid="button-restart" onClick={onRestart}
          className="text-[11px] tracking-[0.08em] py-2 transition-colors"
          style={{ color: "#B0A49E", fontFamily: "'Montserrat',sans-serif" }}>
          Restart discovery
        </button>
      </motion.div>
    </motion.div>
  );
}
