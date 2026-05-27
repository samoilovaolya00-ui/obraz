import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, useMotionValue, animate } from "framer-motion";
import { Lock } from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────
type Step = "welcome" | "step1" | "step2" | "step3" | "step4" | "step5" | "step6" | "loading" | "result";

// ─── Style Cards ──────────────────────────────────────────────────────────────
const STYLES = [
  { id: 1,  name: "Тихая роскошь",       from: "#E8E3DF", to: "#A79892" },
  { id: 2,  name: "Строгий контраст",    from: "#3D2B24", to: "#1A0A05" },
  { id: 3,  name: "Мягкий минимализм",   from: "#F0EBE7", to: "#D8D0CC" },
  { id: 4,  name: "Силовой крой",        from: "#1a1a2e", to: "#0d0d1a" },
  { id: 5,  name: "Романтичный драп",    from: "#c9ada7", to: "#7a5c58" },
  { id: 6,  name: "Нео-классика",        from: "#4a4e69", to: "#22223b" },
  { id: 7,  name: "Городской стиль",     from: "#3a3a3a", to: "#1a1a1a" },
  { id: 8,  name: "Вечерний образ",      from: "#2c2c54", to: "#16163a" },
  { id: 9,  name: "Натуральная текстура",from: "#7a5c3d", to: "#4a3020" },
  { id: 10, name: "Прибрежная лёгкость", from: "#b2dfdb", to: "#5ba8a0" },
  { id: 11, name: "Акцентный образ",     from: "#bf360c", to: "#7a1e04" },
  { id: 12, name: "Монохромный этюд",    from: "#5a5a5a", to: "#1a1a1a" },
];

// ─── Feedback messages (Russian) ──────────────────────────────────────────────
const FB_GENDER: Record<string, string> = {
  "Женский": "Женский стиль — это искусство.",
  "Мужской": "Мужской стиль — это позиция.",
};
const FB_AGE: Record<string, string> = {
  "До 18":  "Мода как первый язык.",
  "18–24":  "Ваша стилевая эра начинается.",
  "25–32":  "Рафинирование встречает исследование.",
  "33–40":  "Вы знаете, чего хотите. Это редкость.",
  "40+":    "Тихая уверенность. Очень редакционно.",
};
const FB_INVEST: Record<string, string> = {
  "ДОСТУПНЫЙ":      "Умная куратура начинается здесь.",
  "ОСОЗНАННЫЙ":     "Качество превыше количества.",
  "ИНВЕСТИЦИОННЫЙ": "Вы инвестируете в долговечность.",
  "ЛЮКС":           "Мягкая роскошь обнаружена.",
};
const FB_INTENTION: Record<string, string> = {
  "Капсульный гардероб":  "Вневременная архитектура. Ваш фундамент.",
  "Ежедневный стиль":     "Изящество в обыденном.",
  "Рабочий образ":        "Сила в деталях.",
  "Вечерние выходы":      "Вы одеваетесь для воспоминаний.",
  "Путешествия":          "Гардероб, который движется вместе с вами.",
  "Сезонное обновление":  "Вы принимаете эволюцию.",
};
const LIKE_MSGS   = ["Элегантный выбор.", "Очень редакционно.", "Это многое говорит о вас.", "Ваша карта стиля формируется.", "Мягкая роскошь обнаружена."];
const DISLIKE_MSGS= ["Вы предпочитаете структуру.", "Контраст принят к сведению.", "Ваш вкус обретает чёткость.", "Интересно. Записано."];

const PAGE = {
  initial:    { opacity: 0, y: 20 },
  animate:    { opacity: 1, y: 0 },
  exit:       { opacity: 0, y: -16 },
  transition: { duration: 0.55, ease: [0.25, 0.46, 0.45, 0.94] as const },
};

// ─── Main component ───────────────────────────────────────────────────────────
export default function Obraz() {
  const [step, setStep]           = useState<Step>("welcome");
  const [feedback, setFeedback]   = useState<string | null>(null);
  const [fbKey,   setFbKey]       = useState(0);

  const [gender,     setGender]     = useState("");
  const [age,        setAge]        = useState("");
  const [boundaries, setBoundaries] = useState<string[]>([]);
  const [swipeIdx,   setSwipeIdx]   = useState(0);
  const [liked,      setLiked]      = useState<string[]>([]);
  const [investment, setInvestment] = useState("");
  const [intention,  setIntention]  = useState("");
  const [msgIdx,     setMsgIdx]     = useState(0);

  const flash = (msg: string) => {
    setFeedback(msg);
    setFbKey(k => k + 1);
    setTimeout(() => setFeedback(null), 2200);
  };
  const go = (s: Step, delay = 400) => setTimeout(() => setStep(s), delay);

  const onGender    = (v: string) => { setGender(v);     flash(FB_GENDER[v] ?? "Принято."); go("step2"); };
  const onAge       = (v: string) => { setAge(v);        flash(FB_AGE[v]    ?? "Принято."); go("step3"); };
  const onBoundary  = (b: string) => setBoundaries(p => p.includes(b) ? p.filter(x => x !== b) : [...p, b]);
  const onStep3Next = () => {
    const n = boundaries.length;
    flash(n === 0 ? "Без ограничений. Смелый выбор." : n <= 2 ? "Избирательная точность." : "Структура формирует эстетику.");
    go("step4");
  };
  const onSwipe = (r: "like" | "dislike") => {
    if (r === "like") {
      setLiked(p => [...p, STYLES[swipeIdx].name]);
      flash(LIKE_MSGS[msgIdx % LIKE_MSGS.length]);
    } else {
      flash(DISLIKE_MSGS[msgIdx % DISLIKE_MSGS.length]);
    }
    setMsgIdx(i => i + 1);
    swipeIdx < STYLES.length - 1 ? setSwipeIdx(i => i + 1) : go("step5");
  };
  const onInvestment = (v: string) => { setInvestment(v); flash(FB_INVEST[v]    ?? "Принято."); go("step6"); };
  const onIntention  = (v: string) => { setIntention(v);  flash(FB_INTENTION[v] ?? "Формируем профиль."); go("loading"); };

  const restart = () => {
    setGender(""); setAge(""); setBoundaries([]); setSwipeIdx(0);
    setLiked([]); setInvestment(""); setIntention(""); setMsgIdx(0);
    setStep("welcome");
  };

  return (
    <div className="min-h-[100dvh] w-full bg-[#F6F1EE] overflow-hidden relative flex justify-center">
      <div className="w-full max-w-[420px] relative z-10 flex flex-col h-[100dvh]">
        <AnimatePresence mode="wait">
          {step === "welcome" && <WelcomeScreen key="welcome" onStart={() => setStep("step1")} />}
          {step === "step1"   && <Step1 key="step1" onSelect={onGender} />}
          {step === "step2"   && <Step2 key="step2" onSelect={onAge} />}
          {step === "step3"   && <Step3 key="step3" selected={boundaries} onToggle={onBoundary} onNext={onStep3Next} />}
          {step === "step4"   && <Step4 key="step4" currentIndex={swipeIdx} onReaction={onSwipe} />}
          {step === "step5"   && <Step5 key="step5" onSelect={onInvestment} />}
          {step === "step6"   && <Step6 key="step6" onSelect={onIntention} />}
          {step === "loading" && <LoadingScreen key="loading" onComplete={() => setStep("result")} />}
          {step === "result"  && <ResultScreen key="result" likedCount={liked.length} likedStyles={liked} onRestart={restart} />}
        </AnimatePresence>

        {/* ── Micro-feedback — centered, large, glowing ── */}
        <AnimatePresence>
          {feedback && (
            <motion.div key={fbKey}
              initial={{ opacity: 0, scale: 0.88, filter: "blur(8px)" }}
              animate={{ opacity: 1, scale: 1,    filter: "blur(0px)" }}
              exit={{    opacity: 0, scale: 0.92,  filter: "blur(6px)" }}
              transition={{ duration: 0.42, ease: [0.25, 0.46, 0.45, 0.94] }}
              className="fixed left-1/2 -translate-x-1/2 z-[300] pointer-events-none w-[calc(100%-48px)] max-w-[340px]"
              style={{ top: "36%" }}>
              <div className="px-7 py-4 rounded-[16px] text-center"
                style={{
                  background: "rgba(22,10,6,0.92)",
                  color: "#F6F1EE",
                  backdropFilter: "blur(24px)",
                  boxShadow: "0 0 60px rgba(78,29,16,0.35), 0 12px 48px rgba(0,0,0,0.3)",
                  fontFamily: "'Cormorant Garant',serif",
                  fontSize: 20,
                  fontWeight: 300,
                  letterSpacing: "0.03em",
                  lineHeight: 1.35,
                }}>
                {feedback}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

// ─── Shared components ────────────────────────────────────────────────────────

function ObrazLogo({ dark = false, height = 28 }: { dark?: boolean; height?: number }) {
  return (
    <img src="/obraz/obraz-logo.png" alt="obraz"
      style={{ height, width: "auto", filter: dark ? "brightness(0) opacity(0.8)" : "brightness(0) invert(1)" }} />
  );
}

function TopNav({ step, total = 6 }: { step: number; total?: number }) {
  return (
    <div className="absolute top-0 left-0 right-0 z-50">
      <div className="h-[1.5px] w-full" style={{ background: "rgba(43,26,20,0.07)" }}>
        <motion.div className="h-full bg-[#4E1D10]" initial={{ width: 0 }} animate={{ width: `${(step / total) * 100}%` }} transition={{ duration: 0.5, ease: "easeOut" }} />
      </div>
      <div className="flex justify-between items-center px-6 pt-4 pb-1">
        <ObrazLogo dark height={16} />
        <span style={{ fontFamily: "'Montserrat',sans-serif", fontSize: 10, color: "#B8AFA9", letterSpacing: "0.12em" }}>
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
        animate={{ background: ["radial-gradient(ellipse at 25% 20%, rgba(167,152,146,0.09) 0%, transparent 55%)","radial-gradient(ellipse at 75% 75%, rgba(167,152,146,0.09) 0%, transparent 55%)","radial-gradient(ellipse at 25% 20%, rgba(167,152,146,0.09) 0%, transparent 55%)"] }}
        transition={{ duration: 9, repeat: Infinity, ease: "linear" }} />
      <motion.div className="absolute inset-0 pointer-events-none"
        animate={{ background: ["radial-gradient(ellipse at 80% 15%, rgba(226,218,216,0.11) 0%, transparent 45%)","radial-gradient(ellipse at 15% 85%, rgba(226,218,216,0.11) 0%, transparent 45%)","radial-gradient(ellipse at 80% 15%, rgba(226,218,216,0.11) 0%, transparent 45%)"] }}
        transition={{ duration: 13, repeat: Infinity, ease: "linear", delay: 4 }} />
    </>
  );
}

// ─── iOS Scroll Wheel Picker ──────────────────────────────────────────────────
function ScrollPicker({ options, defaultIndex = 2, onCommit }: { options: string[]; defaultIndex?: number; onCommit: (v: string) => void }) {
  const ITEM_H = 68;
  const VISIBLE = 5;
  const CENTER = Math.floor(VISIBLE / 2) * ITEM_H;
  const [activeIdx, setActiveIdx] = useState(defaultIndex);
  const y = useMotionValue(CENTER - defaultIndex * ITEM_H);

  useEffect(() => {
    return y.on("change", latest => {
      const idx = Math.max(0, Math.min(options.length - 1, Math.round((CENTER - latest) / ITEM_H)));
      setActiveIdx(idx);
    });
  }, [y, CENTER, options.length]);

  const snapTo = (idx: number) => {
    const ci = Math.max(0, Math.min(options.length - 1, idx));
    animate(y, CENTER - ci * ITEM_H, { type: "spring", stiffness: 280, damping: 32 });
    setActiveIdx(ci);
  };

  return (
    <div className="relative select-none" style={{ height: VISIBLE * ITEM_H, overflow: "hidden" }}>
      {/* Gradient masks */}
      <div className="absolute inset-x-0 top-0 z-10 pointer-events-none" style={{ height: CENTER + 8, background: "linear-gradient(to bottom, #F6F1EE 50%, transparent)" }} />
      <div className="absolute inset-x-0 bottom-0 z-10 pointer-events-none" style={{ height: CENTER + 8, background: "linear-gradient(to top, #F6F1EE 50%, transparent)" }} />
      {/* Selection band */}
      <div className="absolute inset-x-6 z-10 pointer-events-none rounded-[12px]" style={{ top: CENTER, height: ITEM_H, background: "rgba(43,26,20,0.055)", border: "0.5px solid rgba(43,26,20,0.08)" }} />
      {/* Draggable list */}
      <motion.div drag="y"
        dragConstraints={{ top: CENTER - (options.length - 1) * ITEM_H, bottom: CENTER }}
        dragElastic={0.08}
        style={{ y }}
        onDragEnd={() => snapTo(activeIdx)}
        className="absolute w-full cursor-grab active:cursor-grabbing">
        {options.map((opt, i) => {
          const d = Math.abs(i - activeIdx);
          const isActive = d === 0;
          return (
            <motion.div key={opt} onClick={() => snapTo(i)}
              style={{ height: ITEM_H, display: "flex", alignItems: "center", justifyContent: "center" }}
              animate={{ scale: isActive ? 1 : Math.max(0.72, 1 - d * 0.1), opacity: isActive ? 1 : Math.max(0.18, 1 - d * 0.28) }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}>
              <span style={{ fontFamily: "'Cormorant Garant',serif", fontSize: isActive ? 46 : 34, fontWeight: 300, color: isActive ? "#2B1A14" : "#A79892", letterSpacing: "0.04em", transition: "font-size 0.2s, color 0.2s" }}>
                {opt}
              </span>
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
}

// ─── Welcome Screen ───────────────────────────────────────────────────────────
function WelcomeScreen({ onStart }: { onStart: () => void }) {
  return (
    <motion.div className="flex flex-col flex-1 relative overflow-hidden"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.9 }}>
      <div className="absolute inset-0" style={{ backgroundImage: "url('/obraz/splash-photo.png')", backgroundSize: "cover", backgroundPosition: "center 20%", filter: "brightness(0.78) saturate(1.1)" }} />
      <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 25%, rgba(22,10,6,0.6) 100%)" }} />
      <div className="relative flex-1 flex flex-col items-center justify-center gap-5 px-8">
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.1, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="flex flex-col items-center gap-5">
          <ObrazLogo height={48} />
          <div style={{ width: 48, height: 0.5, background: "rgba(252,252,252,0.3)" }} />
          <p style={{ fontFamily: "'Montserrat',sans-serif", fontSize: 11, color: "rgba(252,252,252,0.6)", letterSpacing: "0.15em", textAlign: "center" }}>
            МЕСТО, ГДЕ МОДА ПЕРСОНАЛЬНА
          </p>
        </motion.div>
      </div>
      <motion.div className="relative px-8 pb-12" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.85, delay: 0.55 }}>
        <button onClick={onStart} data-testid="button-begin"
          className="w-full h-[56px] transition-all active:scale-[0.98]"
          style={{ fontFamily: "'Montserrat',sans-serif", fontSize: 13, fontWeight: 600, letterSpacing: "0.09em", color: "#2B1A14", background: "rgba(246,241,238,0.96)", borderRadius: 12, backdropFilter: "blur(10px)", boxShadow: "0 16px 48px rgba(0,0,0,0.22)" }}>
          Начать
        </button>
        <p style={{ textAlign: "center", marginTop: 14, fontSize: 11, letterSpacing: "0.09em", color: "rgba(252,252,252,0.35)", fontFamily: "'Montserrat',sans-serif" }}>
          6 шагов · 3 минуты
        </p>
      </motion.div>
    </motion.div>
  );
}

// ─── Step 1 — Gender Selection ────────────────────────────────────────────────
function Step1({ onSelect }: { onSelect: (v: string) => void }) {
  return (
    <motion.div className="flex-1 flex flex-col relative overflow-hidden bg-[#F6F1EE]" {...PAGE}>
      <AmbientLayer />
      {/* Header */}
      <div className="relative z-10 flex flex-col items-center justify-center flex-1 px-6 gap-10">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="text-center">
          <ObrazLogo dark height={22} />
          <h2 className="mt-6" style={{ fontFamily: "'Cormorant Garant',serif", fontSize: 32, fontWeight: 300, color: "#2B1A14", lineHeight: 1.25, letterSpacing: "0.01em" }}>
            Ваш стиль<br />начинается здесь
          </h2>
        </motion.div>

        {/* Gender cards — side by side full-height panels */}
        <div className="w-full flex gap-3">
          {[
            { label: "Женский", bg: "#EDE6E1", border: "#D8CFC9", fg: "#2B1A14", sub: "Women" },
            { label: "Мужской", bg: "#2B1A14", border: "#4E1D10", fg: "#F6F1EE", sub: "Men"  },
          ].map((c, i) => (
            <motion.button key={c.label}
              data-testid={`gender-${c.label.toLowerCase()}`}
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.18 + i * 0.08 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => onSelect(c.label)}
              className="flex-1 h-[200px] rounded-[20px] flex flex-col items-center justify-end pb-8 cursor-pointer"
              style={{ background: c.bg, border: `1px solid ${c.border}`, boxShadow: "0 4px 30px rgba(43,26,20,0.07)" }}>
              <span style={{ fontFamily: "'Cormorant Garant',serif", fontSize: 30, fontWeight: 300, color: c.fg, letterSpacing: "0.04em" }}>{c.label}</span>
              <span style={{ fontFamily: "'Montserrat',sans-serif", fontSize: 10, color: c.fg === "#F6F1EE" ? "rgba(246,241,238,0.4)" : "rgba(43,26,20,0.35)", letterSpacing: "0.12em", marginTop: 4 }}>{c.sub}</span>
            </motion.button>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

// ─── Step 2 — Age Scroll Wheel ────────────────────────────────────────────────
function Step2({ onSelect }: { onSelect: (v: string) => void }) {
  const options = ["До 18", "18–24", "25–32", "33–40", "40+"];
  const [chosen, setChosen] = useState(options[2]);

  return (
    <motion.div className="flex-1 flex flex-col pt-[72px] px-6 pb-8 relative overflow-hidden bg-[#F6F1EE]" {...PAGE}>
      <AmbientLayer />
      <TopNav step={2} />
      <div className="relative z-10 mt-2 mb-1">
        <div style={{ fontFamily: "'Montserrat',sans-serif", fontSize: 10, letterSpacing: "0.22em", color: "#B0A49E", marginBottom: 10 }}>ЭТАП</div>
        <h2 style={{ fontFamily: "'Cormorant Garant',serif", fontSize: 28, fontWeight: 300, color: "#2B1A14", lineHeight: 1.25 }}>
          Ваш жизненный<br />этап.
        </h2>
      </div>
      <div className="relative z-10 flex-1 flex flex-col justify-center">
        <ScrollPicker options={options} defaultIndex={2} onCommit={v => setChosen(v)} />
      </div>
      <motion.div className="relative z-10" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
        <button data-testid="button-confirm-age" onClick={() => onSelect(chosen)}
          className="w-full h-[52px] transition-all hover:-translate-y-[1px] active:scale-[0.98]"
          style={{ fontFamily: "'Montserrat',sans-serif", fontSize: 13, fontWeight: 600, letterSpacing: "0.07em", background: "#2B1A14", color: "#F6F1EE", borderRadius: 12, boxShadow: "0 8px 28px rgba(43,26,20,0.2)" }}>
          Это мой этап
        </button>
      </motion.div>
    </motion.div>
  );
}

// ─── Step 3 — Floating Chips ──────────────────────────────────────────────────
function Step3({ selected, onToggle, onNext }: { selected: string[]; onToggle: (v: string) => void; onNext: () => void }) {
  const chips = ["Без каблуков","Закрытые плечи","Закрытые ноги","Без декольте","Оверсайз фасоны","Натуральные ткани","Только нейтральное","Офисный дресс-код","Без принтов","Длина миди"];
  const floatY  = [3,5,4,6,3,5,4,5,3,6];
  const floatD  = [3.2,2.8,3.6,2.6,3.4,3.0,2.9,3.5,2.7,3.1];
  const floatDl = [0,0.8,1.6,0.4,1.2,0,2.0,0.6,1.4,0.2];

  return (
    <motion.div className="flex-1 flex flex-col pt-[72px] px-5 pb-8 relative overflow-hidden bg-[#F6F1EE]" {...PAGE}>
      <AmbientLayer />
      <TopNav step={3} />
      <div className="relative z-10 mt-2 mb-4">
        <div style={{ fontFamily: "'Montserrat',sans-serif", fontSize: 10, letterSpacing: "0.22em", color: "#B0A49E", marginBottom: 10 }}>ОГРАНИЧЕНИЯ</div>
        <h2 style={{ fontFamily: "'Cormorant Garant',serif", fontSize: 28, fontWeight: 300, color: "#2B1A14", lineHeight: 1.25, marginBottom: 4 }}>Ваши стилевые<br />границы.</h2>
        <p style={{ fontFamily: "'Montserrat',sans-serif", fontSize: 12, color: "#B0A49E", letterSpacing: "0.04em" }}>Выберите всё, что подходит.</p>
      </div>
      <div className="relative z-10 flex flex-wrap gap-[10px] flex-1 content-start">
        {chips.map((chip, i) => {
          const sel = selected.includes(chip);
          return (
            <motion.button key={chip} data-testid={`chip-${i}`}
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1, y: [0, -floatY[i%10], 0] }}
              transition={{ opacity: { delay: i * 0.04, duration: 0.4 }, scale: { delay: i * 0.04 }, y: { delay: floatDl[i%10], duration: floatD[i%10], repeat: Infinity, ease: "easeInOut" } }}
              whileTap={{ scale: 0.93 }}
              onClick={() => onToggle(chip)}
              style={{ height: 40, paddingLeft: 18, paddingRight: 18, borderRadius: 99, fontFamily: "'Montserrat',sans-serif", fontSize: 12, letterSpacing: "0.04em", fontWeight: sel ? 600 : 400, background: sel ? "#2B1A14" : "rgba(252,252,252,0.8)", color: sel ? "#F6F1EE" : "#4E1D10", border: sel ? "1px solid #2B1A14" : "1px solid #DDD6D2", backdropFilter: "blur(8px)", cursor: "pointer", display: "flex", alignItems: "center" }}>
              {chip}
            </motion.button>
          );
        })}
      </div>
      <div className="relative z-10 mt-5">
        {selected.length > 0 ? (
          <motion.button data-testid="button-continue" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} onClick={onNext}
            className="w-full h-[52px] transition-all hover:-translate-y-[1px] active:scale-[0.98]"
            style={{ fontFamily: "'Montserrat',sans-serif", fontSize: 13, fontWeight: 600, letterSpacing: "0.07em", background: "#2B1A14", color: "#F6F1EE", borderRadius: 12, boxShadow: "0 8px 28px rgba(43,26,20,0.2)" }}>
            Применить ({selected.length})
          </motion.button>
        ) : (
          <button data-testid="button-skip" onClick={onNext}
            style={{ width: "100%", textAlign: "center", padding: "14px 0", fontFamily: "'Montserrat',sans-serif", fontSize: 12, letterSpacing: "0.08em", color: "#B0A49E", cursor: "pointer", background: "none", border: "none" }}>
            Без ограничений
          </button>
        )}
      </div>
    </motion.div>
  );
}

// ─── Step 4 — Swipe Deck (Like / Dislike only) ────────────────────────────────
function Step4({ currentIndex, onReaction }: { currentIndex: number; onReaction: (r: "like" | "dislike") => void }) {
  const style  = STYLES[currentIndex];
  const x      = useMotionValue(0);
  const rotate = useMotionValue(0);

  useEffect(() => {
    const unsub = x.on("change", v => { rotate.set(v * 0.06); });
    return unsub;
  }, [x, rotate]);

  const opLike    = useMotionValue(0);
  const opDislike = useMotionValue(0);
  useEffect(() => {
    const u1 = x.on("change", v => { opLike.set(Math.max(0, v / 90)); opDislike.set(Math.max(0, -v / 90)); });
    return u1;
  }, [x, opLike, opDislike]);

  return (
    <motion.div className="flex-1 flex flex-col pt-[72px] pb-6 relative overflow-hidden bg-[#F6F1EE]" {...PAGE}>
      <TopNav step={4} />
      <div className="px-6 mt-2 mb-3">
        <div style={{ fontFamily: "'Montserrat',sans-serif", fontSize: 10, letterSpacing: "0.22em", color: "#B0A49E", marginBottom: 8 }}>ВКУС</div>
        <h2 style={{ fontFamily: "'Cormorant Garant',serif", fontSize: 24, fontWeight: 300, color: "#2B1A14" }}>Ваш стилевой словарь.</h2>
      </div>
      {/* Deck progress */}
      <div className="mx-6 mb-4" style={{ height: 2, borderRadius: 99, background: "#E2DAD8" }}>
        <motion.div animate={{ width: `${((currentIndex + 1) / STYLES.length) * 100}%` }} transition={{ duration: 0.3 }}
          style={{ height: "100%", borderRadius: 99, background: "#4E1D10" }} />
      </div>

      <div className="relative flex-1 flex flex-col items-center px-6">
        {/* Background ghost card */}
        {currentIndex + 1 < STYLES.length && (
          <div className="absolute top-4 w-full max-w-[340px] h-[380px] rounded-[22px] opacity-40"
            style={{ background: `linear-gradient(135deg, ${STYLES[currentIndex+1].from}, ${STYLES[currentIndex+1].to})`, transform: "scale(0.93)", zIndex: 0, boxShadow: "0 8px 32px rgba(0,0,0,0.06)" }} />
        )}

        <AnimatePresence mode="popLayout">
          {style && (
            <motion.div key={style.id} data-testid="swipe-card"
              className="w-full max-w-[340px] h-[380px] rounded-[22px] absolute top-0 overflow-hidden flex items-end cursor-grab active:cursor-grabbing"
              style={{ x, rotate, background: `linear-gradient(135deg, ${style.from}, ${style.to})`, boxShadow: "0 24px 64px rgba(43,26,20,0.18)", zIndex: 1 }}
              drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={0.14}
              onDragEnd={(_, { offset, velocity }) => {
                const swipe = Math.abs(offset.x) > 70 || Math.abs(velocity.x) > 400;
                if (swipe) { offset.x > 0 ? onReaction("like") : onReaction("dislike"); }
                else { animate(x, 0, { type: "spring", stiffness: 400, damping: 35 }); }
              }}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.85, opacity: 0, transition: { duration: 0.22 } }}
              transition={{ type: "spring", stiffness: 260, damping: 26 }}>
              {/* Like / Dislike indicators */}
              <motion.div className="absolute top-6 left-6 px-4 py-[5px] rounded-[6px]"
                style={{ opacity: opLike, border: "2px solid rgba(255,255,255,0.9)", color: "#fff", fontSize: 13, fontWeight: 700, letterSpacing: "0.12em", transform: "rotate(-12deg)" }}>
                НРАВИТСЯ
              </motion.div>
              <motion.div className="absolute top-6 right-6 px-4 py-[5px] rounded-[6px]"
                style={{ opacity: opDislike, border: "2px solid rgba(255,255,255,0.9)", color: "#fff", fontSize: 13, fontWeight: 700, letterSpacing: "0.12em", transform: "rotate(12deg)" }}>
                ПРОПУСТИТЬ
              </motion.div>
              <div className="w-full px-6 pb-6 pt-14" style={{ background: "linear-gradient(to top, rgba(0,0,0,0.52) 0%, transparent)" }}>
                <span style={{ fontFamily: "'Cormorant Garant',serif", fontSize: 20, fontWeight: 300, color: "#fff", letterSpacing: "0.06em" }}>{style.name}</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Two action buttons */}
        <div className="absolute bottom-0 flex gap-5 items-center">
          <motion.button data-testid="button-dislike" whileTap={{ scale: 0.88 }} onClick={() => onReaction("dislike")}
            style={{ width: 60, height: 60, borderRadius: 99, background: "rgba(252,252,252,0.92)", border: "1px solid #E2DAD8", backdropFilter: "blur(8px)", fontSize: 26, color: "#A79892", cursor: "pointer", boxShadow: "0 4px 16px rgba(43,26,20,0.06)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            ×
          </motion.button>
          <motion.button data-testid="button-like" whileTap={{ scale: 0.88 }} onClick={() => onReaction("like")}
            style={{ width: 60, height: 60, borderRadius: 99, background: "#4E1D10", fontSize: 24, color: "#F6F1EE", cursor: "pointer", boxShadow: "0 10px 32px rgba(78,29,16,0.32)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            ♡
          </motion.button>
        </div>
      </div>
      <div className="absolute bottom-6 right-6" style={{ fontFamily: "'Montserrat',sans-serif", fontSize: 10, letterSpacing: "0.12em", color: "#B0A49E" }}>
        {String(currentIndex+1).padStart(2,"0")} / {String(STYLES.length).padStart(2,"0")}
      </div>
    </motion.div>
  );
}

// ─── Step 5 — Accordion Investment ───────────────────────────────────────────
function Step5({ onSelect }: { onSelect: (v: string) => void }) {
  const [expanded, setExpanded] = useState<string | null>(null);
  const tiers = [
    { id:"ДОСТУПНЫЙ",      title:"Доступный",       sub:"До $100",      brands:"Arket · COS · & Other Stories",    bg:"#F0EBE7", border:"#DDD6D2", dark:false },
    { id:"ОСОЗНАННЫЙ",     title:"Осознанный",      sub:"$100–$300",     brands:"Sandro · Ba&sh · Reiss",           bg:"#E2DAD8", border:"#CEC6C2", dark:false },
    { id:"ИНВЕСТИЦИОННЫЙ", title:"Инвестиционный",  sub:"$300–$800",     brands:"Theory · Toteme · Max Mara",       bg:"#2B1A14", border:"#4E1D10", dark:true  },
    { id:"ЛЮКС",           title:"Люкс",            sub:"$800+",         brands:"The Row · Jil Sander · Lemaire",   bg:"#160A06", border:"#2B1A14", dark:true  },
  ];

  return (
    <motion.div className="flex-1 flex flex-col pt-[72px] px-5 pb-8 relative overflow-hidden bg-[#F6F1EE]" {...PAGE}>
      <AmbientLayer />
      <TopNav step={5} />
      <div className="relative z-10 mt-2 mb-5">
        <div style={{ fontFamily: "'Montserrat',sans-serif", fontSize: 10, letterSpacing: "0.22em", color: "#B0A49E", marginBottom: 10 }}>БЮДЖЕТ</div>
        <h2 style={{ fontFamily: "'Cormorant Garant',serif", fontSize: 28, fontWeight: 300, color: "#2B1A14", lineHeight: 1.25 }}>Уровень инвестиций<br />в ваш стиль.</h2>
      </div>
      <div className="relative z-10 flex flex-col gap-[10px]">
        {tiers.map((t, i) => {
          const open = expanded === t.id;
          const fg = t.dark ? "#F6F1EE" : "#2B1A14";
          const muted = t.dark ? "rgba(246,241,238,0.42)" : "#A79892";
          return (
            <motion.div key={t.id} data-testid={`tier-${i}`}
              initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.04 + i*0.07 }}
              className="rounded-[16px] overflow-hidden cursor-pointer"
              style={{ background: t.bg, border: `1px solid ${t.border}`, boxShadow: open ? "0 10px 36px rgba(43,26,20,0.12)" : "0 2px 12px rgba(43,26,20,0.04)" }}>
              <div className="flex items-center justify-between px-6 h-[68px]" onClick={() => setExpanded(open ? null : t.id)}>
                <div>
                  <div style={{ fontFamily: "'Montserrat',sans-serif", fontSize: 13, fontWeight: 600, letterSpacing: "0.06em", color: fg }}>{t.title}</div>
                  {!open && <div style={{ fontFamily: "'Montserrat',sans-serif", fontSize: 11, color: muted, marginTop: 2, letterSpacing: "0.03em" }}>{t.sub} за вещь</div>}
                </div>
                <motion.div animate={{ rotate: open ? 45 : 0 }} transition={{ duration: 0.26 }}
                  style={{ width: 28, height: 28, borderRadius: 99, display: "flex", alignItems: "center", justifyContent: "center", background: t.dark ? "rgba(246,241,238,0.1)" : "rgba(43,26,20,0.06)", color: muted, fontSize: 18 }}>+</motion.div>
              </div>
              <AnimatePresence initial={false}>
                {open && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }} style={{ overflow: "hidden" }}>
                    <div className="px-6 pb-6">
                      <div style={{ height: 0.5, width: "100%", marginBottom: 14, background: t.dark ? "rgba(252,252,252,0.1)" : "#E2DAD8" }} />
                      <div style={{ fontFamily: "'Montserrat',sans-serif", fontSize: 11, color: muted, letterSpacing: "0.05em", marginBottom: 8 }}>{t.brands}</div>
                      <div style={{ fontFamily: "'Cormorant Garant',serif", fontSize: 28, fontWeight: 300, color: fg, letterSpacing: "0.04em", marginBottom: 16 }}>{t.sub} за вещь</div>
                      <button data-testid={`button-select-tier-${i}`} onClick={e => { e.stopPropagation(); onSelect(t.id); }}
                        className="w-full transition-all hover:-translate-y-[1px] active:scale-[0.98]"
                        style={{ height: 46, borderRadius: 10, fontFamily: "'Montserrat',sans-serif", fontSize: 12, fontWeight: 600, letterSpacing: "0.08em", background: t.dark ? "#F6F1EE" : "#2B1A14", color: t.dark ? "#2B1A14" : "#F6F1EE", cursor: "pointer", border: "none", boxShadow: t.dark ? "0 6px 20px rgba(0,0,0,0.16)" : "0 6px 20px rgba(43,26,20,0.2)" }}>
                        Выбрать этот уровень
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

// ─── Step 6 — Editorial Word Grid ────────────────────────────────────────────
function Step6({ onSelect }: { onSelect: (v: string) => void }) {
  const [sel, setSel] = useState<string | null>(null);
  const words = [
    { label:"Капсульный гардероб", size:28, weight:300 },
    { label:"Рабочий образ",       size:38, weight:300 },
    { label:"Ежедневный стиль",    size:22, weight:400 },
    { label:"Вечерние выходы",     size:42, weight:300 },
    { label:"Путешествия",         size:32, weight:300 },
    { label:"Сезонное обновление", size:20, weight:400 },
  ];
  return (
    <motion.div className="flex-1 flex flex-col pt-[72px] px-6 pb-8 relative overflow-hidden bg-[#F6F1EE]" {...PAGE}>
      <AmbientLayer />
      <TopNav step={6} />
      <div className="relative z-10 mt-2 mb-3">
        <div style={{ fontFamily: "'Montserrat',sans-serif", fontSize: 10, letterSpacing: "0.22em", color: "#B0A49E", marginBottom: 10 }}>НАМЕРЕНИЕ</div>
        <h2 style={{ fontFamily: "'Cormorant Garant',serif", fontSize: 28, fontWeight: 300, color: "#2B1A14", lineHeight: 1.25 }}>Что вы<br />создаёте?</h2>
      </div>
      <div className="relative z-10 flex-1 flex flex-col justify-center" style={{ borderTop: "0.5px solid #E2DAD8", marginTop: 12 }}>
        {words.map((w, i) => {
          const isSel = sel === w.label;
          return (
            <motion.button key={w.label} data-testid={`word-${i}`}
              initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.06 + i * 0.07 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => { setSel(w.label); setTimeout(() => onSelect(w.label), 380); }}
              style={{ textAlign: "left", padding: "10px 0", borderBottom: `0.5px solid ${isSel ? "#4E1D10" : "#E2DAD8"}`, borderTop: "none", borderLeft: "none", borderRight: "none", fontFamily: "'Cormorant Garant',serif", fontSize: w.size, fontWeight: w.weight, color: isSel ? "#2B1A14" : "#C0B8B4", letterSpacing: "0.02em", lineHeight: 1.15, cursor: "pointer", background: "none", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              {w.label}
              {isSel && <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ fontSize: 16, color: "#4E1D10", marginLeft: 8 }}>✓</motion.span>}
            </motion.button>
          );
        })}
      </div>
    </motion.div>
  );
}

// ─── Loading Screen ───────────────────────────────────────────────────────────
function LoadingScreen({ onComplete }: { onComplete: () => void }) {
  const phrases = ["Анализируем ваш визуальный язык","Определяем стилевые паттерны","Собираем ваш fashion-портрет","Формируем персональный Obraz","Финальные штрихи…"];
  useEffect(() => { const t = setTimeout(onComplete, 4200); return () => clearTimeout(t); }, [onComplete]);

  return (
    <motion.div className="flex-1 flex flex-col relative overflow-hidden"
      style={{ background: "#160A06" }}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.9 } }}>
      <motion.div className="absolute pointer-events-none rounded-full"
        style={{ width: "70vw", height: "70vw", top: "-15%", left: "-15%", background: "#4E1D10", filter: "blur(90px)" }}
        animate={{ x: [0,20,0], y: [0,-30,0], opacity: [0.25,0.45,0.25] }}
        transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }} />
      <motion.div className="absolute pointer-events-none rounded-full"
        style={{ width: "55vw", height: "55vw", bottom: "-10%", right: "-10%", background: "#2B1A14", filter: "blur(80px)" }}
        animate={{ x: [0,-15,0], y: [0,20,0], opacity: [0.3,0.55,0.3] }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut", delay: 2 }} />
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-8 text-center">
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <ObrazLogo height={40} />
        </motion.div>
        <motion.h2 initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          style={{ fontFamily: "'Cormorant Garant',serif", fontSize: 24, fontWeight: 300, color: "#F6F1EE", letterSpacing: "0.04em", marginTop: 20, marginBottom: 32, lineHeight: 1.3 }}>
          Создаём ваш<br />персональный Obraz
        </motion.h2>
        <div className="flex flex-col gap-[14px] text-left w-full max-w-[280px]">
          {phrases.map((p, i) => (
            <motion.div key={p} initial={{ opacity: 0, x: -14 }} animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6 + i * 0.55, duration: 0.7 }} className="flex items-center gap-3">
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.6 + i * 0.55, type: "spring" }}
                style={{ width: 6, height: 6, borderRadius: 99, background: "#A79892", flexShrink: 0 }} />
              <span style={{ fontFamily: "'Montserrat',sans-serif", fontSize: 12, letterSpacing: "0.05em", color: "rgba(246,241,238,0.48)" }}>{p}</span>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

// ─── Result Screen — Cinematic Editorial ─────────────────────────────────────
function MetricRing({ value, label, delay }: { value: number; label: string; delay: number }) {
  const r = 34;
  const circ = 2 * Math.PI * r;
  return (
    <div className="flex flex-col items-center gap-2">
      <svg width="84" height="84" viewBox="0 0 84 84">
        <circle cx="42" cy="42" r={r} fill="none" stroke="rgba(78,29,16,0.09)" strokeWidth="3" />
        <motion.circle cx="42" cy="42" r={r} fill="none" stroke="#4E1D10" strokeWidth="3"
          strokeDasharray={circ} initial={{ strokeDashoffset: circ }}
          animate={{ strokeDashoffset: circ * (1 - value / 100) }}
          transition={{ duration: 1.3, delay, ease: [0.25, 0.46, 0.45, 0.94] }}
          strokeLinecap="round" style={{ transformOrigin:"42px 42px", transform:"rotate(-90deg)" }} />
        <text x="42" y="47" textAnchor="middle" fill="#4E1D10" fontSize="15" fontFamily="Cormorant Garant,serif" fontWeight="300">{value}%</text>
      </svg>
      <span style={{ fontFamily: "'Montserrat',sans-serif", fontSize: 10, color: "#A79892", textAlign: "center", letterSpacing: "0.07em", lineHeight: 1.4, maxWidth: 80 }}>{label}</span>
    </div>
  );
}

function SpectrumBar({ left, right, value, delay }: { left: string; right: string; value: number; delay: number }) {
  return (
    <div className="mb-5">
      <div className="flex justify-between mb-[6px]">
        <span style={{ fontFamily: "'Montserrat',sans-serif", fontSize: 10, color: "#A79892", letterSpacing: "0.07em" }}>{left}</span>
        <span style={{ fontFamily: "'Montserrat',sans-serif", fontSize: 10, color: "#A79892", letterSpacing: "0.07em" }}>{right}</span>
      </div>
      <div style={{ height: 1, width: "100%", background: "#E2DAD8", position: "relative" }}>
        <motion.div initial={{ left: "50%" }} animate={{ left: `${value}%` }} transition={{ duration: 1.1, delay, ease: [0.25, 0.46, 0.45, 0.94] }}
          style={{ position: "absolute", top: "50%", transform: "translate(-50%, -50%)", width: 9, height: 9, borderRadius: 99, background: "#4E1D10" }} />
      </div>
    </div>
  );
}

function ResultScreen({ likedCount, likedStyles, onRestart }: { likedCount: number; likedStyles: string[]; onRestart: () => void }) {
  const score = Math.min(97, 78 + Math.floor(likedCount * 1.5));
  const [displayScore, setDisplayScore] = useState(0);
  useEffect(() => {
    let s = 0;
    const inc = score / (1100 / 16);
    const t = setInterval(() => { s += inc; if (s >= score) { setDisplayScore(score); clearInterval(t); } else setDisplayScore(Math.floor(s)); }, 16);
    return () => clearInterval(t);
  }, [score]);

  const darkC     = likedStyles.filter(s => ["Строгий контраст","Силовой крой","Монохромный этюд","Нео-классика","Городской стиль"].includes(s)).length;
  const softC     = likedStyles.filter(s => ["Тихая роскошь","Мягкий минимализм","Натуральная текстура"].includes(s)).length;
  const romanticC = likedStyles.filter(s => ["Романтичный драп","Вечерний образ"].includes(s)).length;
  const boldC     = likedStyles.filter(s => ["Акцентный образ","Прибрежная лёгкость"].includes(s)).length;
  const max = Math.max(darkC, softC, romanticC, boldC);

  let archetype = "Мягкая структура";
  let archetypeSub = "Вы балансируете между точным кроем и сдержанной женственностью.";
  if (max > 1) {
    if (max === darkC)     { archetype = "Структурная мощь";        archetypeSub = "Ваше присутствие определяется чёткими линиями и бескомпромиссной эстетикой."; }
    else if (max === softC) { archetype = "Тихая утончённость";     archetypeSub = "Вы тяготеете к изысканной простоте и качественным текстурам."; }
    else if (max === romanticC){ archetype = "Романтическая архитектура"; archetypeSub = "Вы сочетаете текучие формы и структурную элегантность."; }
    else if (max === boldC) { archetype = "Редакционная дерзость";  archetypeSub = "Вы принимаете нестандартное с уверенностью и изяществом."; }
  }

  const spectrumValues = {
    minimal:   darkC > softC ? 25 : 65,
    classic:   darkC > boldC ? 28 : 72,
    structure: darkC > romanticC ? 22 : 68,
    neutral:   softC > boldC ? 38 : 72,
  };

  const dnaItems = [
    { label:"Текстура",  bg:"linear-gradient(135deg,#c9ada7,#7a5c58)" },
    { label:"Силуэт",    bg:"linear-gradient(135deg,#2B1A14,#4E1D10)" },
    { label:"Цвет",      bg:"linear-gradient(135deg,#E8E3DF,#A79892)" },
    { label:"Материал",  bg:"linear-gradient(135deg,#4a4e69,#22223b)" },
    { label:"Акцент",    bg:"linear-gradient(135deg,#F6F1EE,#DDD6D2)" },
  ];

  const outfits = [{ name:"Пальто оверсайз",price:"₽28 000" },{ name:"Широкие брюки",price:"₽14 000" },{ name:"Шёлковая блуза",price:"₽9 000" }];
  const locked  = ["AI-стилист","Конструктор образов","Капсульный гардероб","Fashion-радар","Персональные подборки"];

  return (
    <motion.div className="flex-1 flex flex-col overflow-y-auto" style={{ background: "#F6F1EE", scrollbarWidth: "none" }}
      initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { duration: 1.1 } }}>

      {/* ── Hero ── */}
      <div className="relative overflow-hidden" style={{ background: "linear-gradient(160deg, #2B1A14 0%, #160A06 100%)", paddingTop: 60, paddingBottom: 48, paddingLeft: 28, paddingRight: 28 }}>
        <motion.div className="absolute pointer-events-none rounded-full"
          style={{ width: "80vw", height: "80vw", top: "-30%", right: "-20%", background: "#4E1D10", filter: "blur(90px)", opacity: 0.45 }}
          animate={{ scale: [1,1.08,1], opacity: [0.4,0.6,0.4] }} transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }} />
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <ObrazLogo height={22} />
        </motion.div>
        <motion.h1 initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
          style={{ fontFamily: "'Cormorant Garant',serif", fontSize: 38, fontWeight: 300, color: "#F6F1EE", letterSpacing: "0.02em", lineHeight: 1.2, marginTop: 20, marginBottom: 4 }}>
          Ваш Obraz<br />готов.
        </motion.h1>
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }} className="mt-5">
          <div style={{ fontFamily: "'Montserrat',sans-serif", fontSize: 10, letterSpacing: "0.18em", color: "rgba(246,241,238,0.4)", marginBottom: 6 }}>ВАШ АРХЕТИП</div>
          <div style={{ fontFamily: "'Cormorant Garant',serif", fontSize: 26, fontWeight: 300, color: "#F6F1EE", letterSpacing: "0.04em", lineHeight: 1.2 }} data-testid="archetype-name">{archetype}</div>
          <div style={{ height: 0.5, background: "rgba(252,252,252,0.12)", margin: "12px 0" }} />
          <p style={{ fontFamily: "'Montserrat',sans-serif", fontSize: 12, color: "rgba(246,241,238,0.55)", lineHeight: 1.7, letterSpacing: "0.03em" }} data-testid="archetype-desc">{archetypeSub}</p>
        </motion.div>
        {/* Score ring in hero */}
        <motion.div initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 1.1 }}
          className="absolute top-14 right-7">
          <MetricRing value={score} label={"Совпадение\nсо стилем"} delay={1.2} />
        </motion.div>
      </div>

      <div className="px-6 pt-8 pb-12 flex flex-col gap-10">

        {/* ── Style DNA ── */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 }}>
          <div style={{ fontFamily: "'Montserrat',sans-serif", fontSize: 10, letterSpacing: "0.18em", color: "#A79892", marginBottom: 14 }}>СТИЛЕВОЙ ДНК</div>
          <div className="flex gap-3 overflow-x-auto pb-2" style={{ scrollbarWidth: "none" }}>
            {dnaItems.map((d, i) => (
              <motion.div key={d.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.0 + i * 0.08 }}
                style={{ minWidth: 100, height: 130, borderRadius: 14, background: d.bg, position: "relative", overflow: "hidden", flexShrink: 0 }}>
                <motion.div animate={{ y: [0, -5, 0] }} transition={{ duration: 4 + i * 0.6, repeat: Infinity, ease: "easeInOut", delay: i * 0.4 }}
                  style={{ position: "absolute", inset: 0, background: "inherit" }} />
                <div style={{ position: "absolute", bottom: 10, left: 10, fontFamily: "'Montserrat',sans-serif", fontSize: 10, letterSpacing: "0.1em", color: "rgba(255,255,255,0.7)" }}>{d.label}</div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* ── Spectrum ── */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.2 }}>
          <div style={{ fontFamily: "'Montserrat',sans-serif", fontSize: 10, letterSpacing: "0.18em", color: "#A79892", marginBottom: 16 }}>СТИЛЕВОЙ СПЕКТР</div>
          <SpectrumBar left="Минимализм" right="Акцентность" value={spectrumValues.minimal}  delay={1.3} />
          <SpectrumBar left="Классика"   right="Трендовость" value={spectrumValues.classic}   delay={1.5} />
          <SpectrumBar left="Структура"  right="Расслабленность" value={spectrumValues.structure} delay={1.7} />
          <SpectrumBar left="Нейтральность" right="Выразительность" value={spectrumValues.neutral}   delay={1.9} />
        </motion.div>

        {/* ── Outfit Preview ── */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.4 }}>
          <div style={{ fontFamily: "'Montserrat',sans-serif", fontSize: 10, letterSpacing: "0.18em", color: "#A79892", marginBottom: 14 }}>ВАШ ПЕРВЫЙ EDIT</div>
          <div className="flex gap-4 overflow-x-auto pb-2" style={{ scrollbarWidth: "none" }}>
            {outfits.map((item, i) => (
              <motion.div key={i} animate={{ y: [0, -6, 0] }} transition={{ duration: 4 + i * 0.8, repeat: Infinity, ease: "easeInOut", delay: i * 0.5 }}
                style={{ minWidth: 136, borderRadius: 16, border: "1px solid #E2DAD8", background: "#FCFCFC", padding: 8, boxShadow: "0 8px 32px rgba(43,26,20,0.06)", flexShrink: 0 }}>
                <div style={{ width: "100%", height: 165, borderRadius: 10, background: `linear-gradient(135deg, ${i===0?"#3D2B24,#A79892":i===1?"#2B1A14,#E8E3DF":"#E8E3DF,#A79892"})`, marginBottom: 10 }} />
                <div style={{ fontFamily: "'Montserrat',sans-serif", fontSize: 11, fontWeight: 600, color: "#4E1D10", paddingLeft: 4, marginBottom: 3 }}>{item.name}</div>
                <div style={{ fontFamily: "'Montserrat',sans-serif", fontSize: 11, color: "#B0A49E", paddingLeft: 4 }}>{item.price}</div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* ── Metrics ── */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.6 }}>
          <div style={{ fontFamily: "'Montserrat',sans-serif", fontSize: 10, letterSpacing: "0.18em", color: "#A79892", marginBottom: 16 }}>СОВМЕСТИМОСТЬ</div>
          <div className="flex justify-around">
            <MetricRing value={Math.min(97, score + 2)}  label={"Совпадение\nгардероба"} delay={1.7} />
            <MetricRing value={Math.min(95, score - 3)}  label={"Актуальность\nобраза"}   delay={1.9} />
            <MetricRing value={Math.min(99, score + 5)}  label={"Стилевая\nсинергия"}     delay={2.1} />
          </div>
        </motion.div>

        {/* ── Locked features ── */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.8 }}>
          <div style={{ fontFamily: "'Montserrat',sans-serif", fontSize: 10, letterSpacing: "0.18em", color: "#A79892", marginBottom: 12 }}>ПОЛНЫЙ OBRAZ</div>
          <div className="flex flex-col gap-[1px]" style={{ filter: "blur(2px)", opacity: 0.7 }}>
            {locked.map((f, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 0", borderBottom: "0.5px solid #E2DAD8" }}>
                <span style={{ fontFamily: "'Montserrat',sans-serif", fontSize: 13, color: "#4E1D10" }}>{f}</span>
                <Lock size={14} color="#B0A49E" />
              </div>
            ))}
          </div>
        </motion.div>

        {/* ── CTA ── */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 2.0 }} className="flex flex-col items-center gap-3 pt-2 pb-4">
          <motion.button data-testid="button-enter-obraz"
            whileHover={{ scale: 1.02, boxShadow: "0 16px 56px rgba(78,29,16,0.38)" }}
            whileTap={{ scale: 0.97 }}
            animate={{ boxShadow: ["0 10px 36px rgba(78,29,16,0.28)", "0 16px 48px rgba(78,29,16,0.4)", "0 10px 36px rgba(78,29,16,0.28)"] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
            className="w-full h-[58px]"
            style={{ fontFamily: "'Cormorant Garant',serif", fontSize: 20, fontWeight: 300, letterSpacing: "0.06em", background: "#2B1A14", color: "#F6F1EE", borderRadius: 14, cursor: "pointer", border: "none" }}>
            Открыть мой Obraz
          </motion.button>
          <button data-testid="button-restart" onClick={onRestart}
            style={{ fontFamily: "'Montserrat',sans-serif", fontSize: 11, letterSpacing: "0.08em", color: "#B0A49E", background: "none", border: "none", cursor: "pointer", padding: "8px 0" }}>
            Начать заново
          </button>
        </motion.div>

      </div>
    </motion.div>
  );
}
