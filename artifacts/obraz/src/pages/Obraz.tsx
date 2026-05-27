import React, { useState, useEffect } from "react";
import { motion, AnimatePresence, useMotionValue, useTransform } from "framer-motion";
import { Lock } from "lucide-react";

// Types
type Step = "welcome" | "step1" | "step2" | "step3" | "step4" | "step5" | "step6" | "loading" | "result";

const STYLES = [
  { id: 1, name: "Quiet Luxury", colors: "from-[#E2DAD8] to-[#A79892]" },
  { id: 2, name: "Structured Edge", colors: "from-[#2B1A14] to-[#4E1D10]" },
  { id: 3, name: "Soft Minimalism", colors: "from-[#F6F1EE] to-[#E2DAD8]" },
  { id: 4, name: "Power Tailoring", colors: "from-[#1a1a2e] to-[#16213e]" },
  { id: 5, name: "Romantic Drape", colors: "from-[#c9ada7] to-[#9a8c98]" },
  { id: 6, name: "Neo-Classic", colors: "from-[#4a4e69] to-[#22223b]" },
  { id: 7, name: "Effortless Street", colors: "from-[#2d3436] to-[#636e72]" },
  { id: 8, name: "Opulent Evening", colors: "from-[#2c2c54] to-[#474787]" },
  { id: 9, name: "Earthy Texture", colors: "from-[#5d4037] to-[#795548]" },
  { id: 10, name: "Coastal Ease", colors: "from-[#b2dfdb] to-[#80cbc4]" },
  { id: 11, name: "Bold Statement", colors: "from-[#bf360c] to-[#e64a19]" },
  { id: 12, name: "Monochrome Study", colors: "from-[#424242] to-[#212121]" },
  { id: 13, name: "Feminine Volume", colors: "from-[#f8bbd0] to-[#f48fb1]" },
  { id: 14, name: "Urban Utility", colors: "from-[#37474f] to-[#546e7a]" },
  { id: 15, name: "Polished Casual", colors: "from-[#a79892] to-[#6d4c41]" },
  { id: 16, name: "Asymmetric Modern", colors: "from-[#263238] to-[#37474f]" },
];

const ANIMATION = {
  transition: { duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] },
  pageInitial: { y: 16, opacity: 0 },
  pageAnimate: { y: 0, opacity: 1 },
  pageExit: { opacity: 0, transition: { duration: 0.3 } }
};

export default function Obraz() {
  const [currentStep, setCurrentStep] = useState<Step>("welcome");
  
  // State for quiz
  const [identity, setIdentity] = useState<string>("");
  const [lifestyle, setLifestyle] = useState<string>("");
  const [boundaries, setBoundaries] = useState<string[]>([]);
  
  // Swipe deck
  const [swipeIndex, setSwipeIndex] = useState(0);
  const [likedStyles, setLikedStyles] = useState<string[]>([]);
  
  const [investment, setInvestment] = useState<string>("");
  const [intention, setIntention] = useState<string>("");

  const advanceTo = (step: Step) => {
    setTimeout(() => setCurrentStep(step), 300);
  };

  const handleStep1 = (val: string) => { setIdentity(val); advanceTo("step2"); };
  const handleStep2 = (val: string) => { setLifestyle(val); advanceTo("step3"); };
  
  const toggleBoundary = (b: string) => {
    setBoundaries(prev => prev.includes(b) ? prev.filter(x => x !== b) : [...prev, b]);
  };

  const handleStep4Reaction = (reaction: "love" | "save" | "skip" | "maybe") => {
    if (reaction === "love" || reaction === "save") {
      setLikedStyles(prev => [...prev, STYLES[swipeIndex].name]);
    }
    
    if (swipeIndex < STYLES.length - 1) {
      setSwipeIndex(prev => prev + 1);
    } else {
      advanceTo("step5");
    }
  };

  const handleStep5 = (val: string) => { setInvestment(val); advanceTo("step6"); };
  const handleStep6 = (val: string) => { setIntention(val); advanceTo("loading"); };

  return (
    <div className="min-h-[100dvh] w-full bg-[#FCFCFC] text-[#4E1D10] font-sans ambient-gradient overflow-hidden relative flex justify-center">
      {/* Ambient Orbs */}
      <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] rounded-full orb-1 pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[60vw] h-[60vw] rounded-full orb-2 pointer-events-none" />

      {/* Main Container */}
      <div className="w-full max-w-[420px] relative z-10 flex flex-col h-[100dvh]">
        <AnimatePresence mode="wait">
          {currentStep === "welcome" && (
            <WelcomeScreen key="welcome" onStart={() => setCurrentStep("step1")} />
          )}
          {currentStep === "step1" && (
            <Step1 key="step1" value={identity} onSelect={handleStep1} />
          )}
          {currentStep === "step2" && (
            <Step2 key="step2" value={lifestyle} onSelect={handleStep2} />
          )}
          {currentStep === "step3" && (
            <Step3 key="step3" selected={boundaries} onToggle={toggleBoundary} onNext={() => setCurrentStep("step4")} />
          )}
          {currentStep === "step4" && (
            <Step4 key="step4" currentIndex={swipeIndex} onReaction={handleStep4Reaction} />
          )}
          {currentStep === "step5" && (
            <Step5 key="step5" value={investment} onSelect={handleStep5} />
          )}
          {currentStep === "step6" && (
            <Step6 key="step6" value={intention} onSelect={handleStep6} />
          )}
          {currentStep === "loading" && (
            <LoadingScreen key="loading" onComplete={() => setCurrentStep("result")} />
          )}
          {currentStep === "result" && (
            <ResultScreen key="result" likedCount={likedStyles.length} likedStyles={likedStyles} onRestart={() => {
              setIdentity(""); setLifestyle(""); setBoundaries([]); setSwipeIndex(0); setLikedStyles([]); setInvestment(""); setIntention("");
              setCurrentStep("welcome");
            }} />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

// ---------------------------------------------------------
// Components
// ---------------------------------------------------------

function TopNav({ step, total = 6 }: { step: number; total?: number }) {
  const progress = (step / total) * 100;
  return (
    <div className="absolute top-0 w-full left-0 right-0 z-50">
      <div className="h-[1px] w-full bg-[#E2DAD8]">
        <motion.div 
          className="h-full bg-[#4E1D10]" 
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.4, ease: "easeOut" }}
        />
      </div>
      <div className="w-full flex justify-end px-6 pt-4">
        <span className="text-[11px] font-normal tracking-[0.1em] text-[#A79892]">
          {String(step).padStart(2, '0')} / {String(total).padStart(2, '0')}
        </span>
      </div>
    </div>
  );
}

function ObrazLogo({ color = "#FCFCFC", size = 48 }: { color?: string; size?: number }) {
  return (
    <span
      style={{
        fontFamily: "'Cormorant Garant', Georgia, serif",
        fontSize: size,
        fontWeight: 300,
        letterSpacing: "0.05em",
        color,
        lineHeight: 1,
        display: "inline-block",
      }}
    >
      obraz
    </span>
  );
}

function WelcomeScreen({ onStart }: { onStart: () => void }) {
  return (
    <motion.div
      className="flex flex-col flex-1 relative overflow-hidden"
      style={{ background: "radial-gradient(ellipse at 55% 28%, #7A4535 0%, #4E1D10 38%, #2B1A14 65%, #160A06 100%)" }}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.8 }}
    >
      {/* Ambient warm glow */}
      <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse at 50% 35%, rgba(167,115,80,0.18) 0%, transparent 65%)" }} />

      {/* Grain texture overlay */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.04]" style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E\")", backgroundSize: "200px 200px" }} />

      {/* Centered logo */}
      <div className="flex-1 flex flex-col items-center justify-center gap-5 px-8">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="flex flex-col items-center gap-4"
        >
          <ObrazLogo color="#FCFCFC" size={56} />
          <div className="h-[0.5px] w-16 bg-[rgba(252,252,252,0.25)]" />
          <p
            className="text-center leading-relaxed"
            style={{ fontFamily: "'Montserrat', sans-serif", fontSize: 12, fontWeight: 400, color: "rgba(252,252,252,0.55)", letterSpacing: "0.12em" }}
          >
            МЕСТО, ГДЕ МОДА ПЕРСОНАЛЬНА
          </p>
        </motion.div>
      </div>

      {/* Bottom CTA */}
      <motion.div
        className="px-8 pb-12"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
      >
        <button
          onClick={onStart}
          data-testid="button-begin"
          className="w-full h-[56px] text-[#2B1A14] text-[13px] font-semibold tracking-[0.08em] transition-all duration-300 hover:-translate-y-[1px] hover:shadow-[0_12px_30px_rgba(0,0,0,0.3)] active:scale-[0.98]"
          style={{
            fontFamily: "'Montserrat', sans-serif",
            background: "#F6F1EE",
            borderRadius: 10,
          }}
        >
          Begin Discovery
        </button>
        <p className="text-center mt-4 text-[11px] tracking-[0.1em]" style={{ color: "rgba(252,252,252,0.3)", fontFamily: "'Montserrat', sans-serif" }}>
          6 questions · 3 minutes
        </p>
      </motion.div>
    </motion.div>
  );
}

function OptionCard({ label, selected, onClick, index }: { label: string; selected: boolean; onClick: () => void; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.04, ease: [0.25, 0.46, 0.45, 0.94] }}
      onClick={onClick}
      className={`w-full p-5 rounded-[12px] border cursor-pointer transition-all duration-300 ${
        selected 
          ? "border-[#4E1D10] bg-[#F6F1EE] shadow-[0_4px_24px_rgba(78,29,16,0.02)] scale-[0.98]" 
          : "border-[#E2DAD8] bg-[#FCFCFC] shadow-[0_4px_24px_rgba(78,29,16,0.04)] hover:shadow-[0_8px_30px_rgba(78,29,16,0.06)]"
      }`}
      data-testid={`card-${label.replace(/\s+/g, '-').toLowerCase()}`}
    >
      <span className={`text-[14px] font-medium ${selected ? "text-[#2B1A14]" : "text-[#4E1D10]"}`}>{label}</span>
    </motion.div>
  );
}

function Step1({ value, onSelect }: { value: string; onSelect: (val: string) => void }) {
  const options = ["Myself — building a daily wardrobe", "My professional self — leveling up at work", "Special occasions — dressing for moments", "All of the above"];
  return (
    <motion.div className="flex-1 flex flex-col pt-24 px-6 relative" initial={ANIMATION.pageInitial} animate={ANIMATION.pageAnimate} exit={ANIMATION.pageExit} transition={ANIMATION.transition}>
      <TopNav step={1} />
      <div className="mb-2 text-[11px] font-normal tracking-[0.15em] text-[#A79892]">IDENTITY</div>
      <h2 className="text-[18px] md:text-[20px] font-semibold text-[#4E1D10] mb-8 leading-[1.6] tracking-[0.04em]">Who are we styling for?</h2>
      <div className="flex flex-col gap-3">
        {options.map((opt, i) => (
          <OptionCard key={opt} label={opt} selected={value === opt} onClick={() => onSelect(opt)} index={i} />
        ))}
      </div>
    </motion.div>
  );
}

function Step2({ value, onSelect }: { value: string; onSelect: (val: string) => void }) {
  const options = ["Under 18", "18–24", "25–32", "33–40", "40+"];
  return (
    <motion.div className="flex-1 flex flex-col pt-24 px-6 relative" initial={ANIMATION.pageInitial} animate={ANIMATION.pageAnimate} exit={ANIMATION.pageExit} transition={ANIMATION.transition}>
      <TopNav step={2} />
      <div className="mb-2 text-[11px] font-normal tracking-[0.15em] text-[#A79892]">LIFESTYLE</div>
      <h2 className="text-[18px] md:text-[20px] font-semibold text-[#4E1D10] mb-8 leading-[1.6] tracking-[0.04em]">Select your lifestyle stage.</h2>
      <div className="flex flex-col gap-3">
        {options.map((opt, i) => (
          <OptionCard key={opt} label={opt} selected={value === opt} onClick={() => onSelect(opt)} index={i} />
        ))}
      </div>
    </motion.div>
  );
}

function Step3({ selected, onToggle, onNext }: { selected: string[]; onToggle: (val: string) => void; onNext: () => void }) {
  const options = ["No heels", "Covered arms", "Covered legs", "No deep necklines", "Prefer oversized", "Natural fabrics", "Neutral colors only", "Office-ready"];
  return (
    <motion.div className="flex-1 flex flex-col pt-24 px-6 relative" initial={ANIMATION.pageInitial} animate={ANIMATION.pageAnimate} exit={ANIMATION.pageExit} transition={ANIMATION.transition}>
      <TopNav step={3} />
      <div className="mb-2 text-[11px] font-normal tracking-[0.15em] text-[#A79892]">BOUNDARIES</div>
      <h2 className="text-[18px] md:text-[20px] font-semibold text-[#4E1D10] mb-2 leading-[1.6] tracking-[0.04em]">Define your style limits.</h2>
      <p className="text-[13px] font-normal text-[#A79892] mb-8">Select all that apply.</p>
      
      <div className="flex flex-wrap gap-2 mb-12">
        {options.map((opt, i) => {
          const isSelected = selected.includes(opt);
          return (
            <motion.button
              key={opt}
              data-testid={`chip-${opt.replace(/\s+/g, '-').toLowerCase()}`}
              initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.03 }}
              onClick={() => onToggle(opt)}
              className={`h-[28px] px-4 rounded-full text-[13px] font-normal border transition-colors duration-200 ${
                isSelected ? "bg-[#4E1D10] text-[#FCFCFC] border-[#4E1D10]" : "bg-transparent text-[#4E1D10] border-[#E2DAD8] hover:border-[#A79892]"
              }`}
            >
              {opt}
            </motion.button>
          );
        })}
      </div>

      <div className="mt-auto mb-8 flex justify-center">
        {selected.length > 0 ? (
          <button data-testid="button-continue" onClick={onNext} className="w-full h-[56px] rounded-[10px] bg-[#4E1D10] text-[#FCFCFC] text-[14px] font-semibold transition-all duration-300 hover:-translate-y-[1px] hover:shadow-[0_8px_20px_rgba(78,29,16,0.15)] active:scale-[0.98]">
            Continue
          </button>
        ) : (
          <button data-testid="button-skip" onClick={onNext} className="text-[#A79892] text-[13px] font-normal hover:text-[#4E1D10] transition-colors p-2">
            Skip
          </button>
        )}
      </div>
    </motion.div>
  );
}

function Step4({ currentIndex, onReaction }: { currentIndex: number; onReaction: (r: "love"| "save"| "skip"| "maybe") => void }) {
  const currentStyle = STYLES[currentIndex];
  
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-150, 150], [-12, 12]);
  const opacityLove = useTransform(x, [0, 100], [0, 1]);
  const opacitySkip = useTransform(x, [0, -100], [0, 1]);

  return (
    <motion.div className="flex-1 flex flex-col pt-24 px-6 relative" initial={ANIMATION.pageInitial} animate={ANIMATION.pageAnimate} exit={ANIMATION.pageExit} transition={ANIMATION.transition}>
      <TopNav step={4} />
      <div className="mb-2 text-[11px] font-normal tracking-[0.15em] text-[#A79892]">TASTE</div>
      <h2 className="text-[18px] md:text-[20px] font-semibold text-[#4E1D10] mb-2 leading-[1.6] tracking-[0.04em]">Swipe to build your style vocabulary.</h2>
      <p className="text-[13px] font-normal text-[#A79892] mb-6">16 looks. Your reactions matter.</p>

      <div className="relative flex-1 flex flex-col items-center">
        <AnimatePresence mode="popLayout">
          {currentStyle && (
            <motion.div
              key={currentStyle.id}
              data-testid="swipe-card"
              className={`w-full max-w-[320px] h-[420px] rounded-[16px] absolute top-0 bg-gradient-to-br ${currentStyle.colors} shadow-[0_16px_40px_rgba(78,29,16,0.1)] overflow-hidden cursor-grab active:cursor-grabbing flex items-end`}
              style={{ x, rotate }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              onDragEnd={(e, { offset }) => {
                if (offset.x > 80) onReaction("love");
                else if (offset.x < -80) onReaction("skip");
              }}
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
            >
              {/* Swipe indicators */}
              <motion.div style={{ opacity: opacityLove }} className="absolute top-8 left-8 border-2 border-white text-white font-bold tracking-widest text-xl px-4 py-1 rounded-[8px] rotate-[-15deg]">LOVE</motion.div>
              <motion.div style={{ opacity: opacitySkip }} className="absolute top-8 right-8 border-2 border-white text-white font-bold tracking-widest text-xl px-4 py-1 rounded-[8px] rotate-[15deg]">SKIP</motion.div>

              <div className="w-full h-1/4 bg-gradient-to-t from-[rgba(43,26,20,0.7)] to-transparent flex items-end p-6">
                <span className="text-white font-semibold text-[16px] tracking-wide">{currentStyle.name}</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="absolute top-[440px] flex gap-4 mt-6">
          <button data-testid="button-reaction-skip" onClick={() => onReaction("skip")} className="w-[50px] h-[50px] rounded-full border border-[#E2DAD8] flex items-center justify-center text-[#A79892] hover:bg-[#FCFCFC] transition-colors shadow-sm text-lg">×</button>
          <button data-testid="button-reaction-maybe" onClick={() => onReaction("maybe")} className="w-[50px] h-[50px] rounded-full border border-[#E2DAD8] flex items-center justify-center text-[#A79892] hover:bg-[#FCFCFC] transition-colors shadow-sm text-lg">◎</button>
          <button data-testid="button-reaction-love" onClick={() => onReaction("love")} className="w-[50px] h-[50px] rounded-full bg-[#4E1D10] text-[#FCFCFC] flex items-center justify-center hover:scale-105 transition-transform shadow-md text-lg">♡</button>
          <button data-testid="button-reaction-save" onClick={() => onReaction("save")} className="w-[50px] h-[50px] rounded-full bg-[#2B1A14] text-[#FCFCFC] flex items-center justify-center hover:scale-105 transition-transform shadow-md text-lg">✦</button>
        </div>
      </div>
      <div className="absolute bottom-8 right-8 text-[11px] font-normal tracking-[0.1em] text-[#A79892]">
        {String(currentIndex + 1).padStart(2, '0')} / 16
      </div>
    </motion.div>
  );
}

function Step5({ value, onSelect }: { value: string; onSelect: (val: string) => void }) {
  const tiers = [
    { label: "ACCESSIBLE", brands: "Arket, COS, & Other Stories", price: "Up to $100 per piece" },
    { label: "CONSIDERED", brands: "Sandro, Ba&sh, Reiss", price: "$100–$300 per piece" },
    { label: "INVESTMENT", brands: "Theory, Toteme, Max Mara", price: "$300–$800 per piece" },
    { label: "LUXURY", brands: "The Row, Jil Sander, Lemaire", price: "$800+ per piece" },
  ];
  return (
    <motion.div className="flex-1 flex flex-col pt-24 px-6 relative" initial={ANIMATION.pageInitial} animate={ANIMATION.pageAnimate} exit={ANIMATION.pageExit} transition={ANIMATION.transition}>
      <TopNav step={5} />
      <div className="mb-2 text-[11px] font-normal tracking-[0.15em] text-[#A79892]">INVESTMENT</div>
      <h2 className="text-[18px] md:text-[20px] font-semibold text-[#4E1D10] mb-2 leading-[1.6] tracking-[0.04em]">Choose your fashion investment level.</h2>
      <p className="text-[13px] font-normal text-[#A79892] mb-8">Defined by brand clusters.</p>
      
      <div className="flex flex-col gap-3">
        {tiers.map((tier, i) => {
          const selected = value === tier.label;
          return (
            <motion.div
              key={tier.label}
              data-testid={`card-tier-${tier.label.toLowerCase()}`}
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: i * 0.04 }}
              onClick={() => onSelect(tier.label)}
              className={`w-full p-4 rounded-[12px] border cursor-pointer transition-all duration-300 ${
                selected 
                  ? "border-[#4E1D10] bg-[#F6F1EE] shadow-[0_4px_24px_rgba(78,29,16,0.02)] scale-[0.98]" 
                  : "border-[#E2DAD8] bg-[#FCFCFC] shadow-[0_8px_40px_rgba(78,29,16,0.06)] hover:shadow-[0_8px_30px_rgba(78,29,16,0.06)] -translate-y-[2px]"
              }`}
            >
              <div className={`text-[14px] font-semibold tracking-wide mb-1 ${selected ? "text-[#2B1A14]" : "text-[#4E1D10]"}`}>{tier.label}</div>
              <div className="text-[13px] text-[#A79892] mb-1">{tier.brands}</div>
              <div className="text-[12px] text-[#A79892]">{tier.price}</div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}

function Step6({ value, onSelect }: { value: string; onSelect: (val: string) => void }) {
  const options = ["Capsule wardrobe", "Everyday refinement", "Workwear", "Events", "Travel", "Seasonal refresh"];
  return (
    <motion.div className="flex-1 flex flex-col pt-24 px-6 relative" initial={ANIMATION.pageInitial} animate={ANIMATION.pageAnimate} exit={ANIMATION.pageExit} transition={ANIMATION.transition}>
      <TopNav step={6} />
      <div className="mb-2 text-[11px] font-normal tracking-[0.15em] text-[#A79892]">INTENTION</div>
      <h2 className="text-[18px] md:text-[20px] font-semibold text-[#4E1D10] mb-8 leading-[1.6] tracking-[0.04em]">What is your wardrobe intention?</h2>
      <div className="flex flex-col gap-3">
        {options.map((opt, i) => (
          <OptionCard key={opt} label={opt} selected={value === opt} onClick={() => onSelect(opt)} index={i} />
        ))}
      </div>
    </motion.div>
  );
}

function LoadingScreen({ onComplete }: { onComplete: () => void }) {
  const items = [
    "Reading visual preferences",
    "Mapping silhouette affinity",
    "Detecting style patterns",
    "Building your wardrobe profile",
    "Preparing your Obraz edit"
  ];
  
  useEffect(() => {
    const timer = setTimeout(() => {
      onComplete();
    }, 3500);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <motion.div className="flex-1 flex flex-col items-center justify-center px-8 text-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.8 } }}>
      <ObrazLogo color="#A79892" size={22} />
      <h2 className="text-[20px] font-semibold text-[#4E1D10] tracking-[0.04em] mb-6 mt-4">Analyzing your fashion language</h2>
      <div className="h-[1px] w-16 bg-[#E2DAD8] mb-8" />
      
      <div className="flex flex-col gap-4 text-left w-full max-w-[240px]">
        {items.map((item, i) => (
          <motion.div 
            key={item}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: i * 0.5, duration: 0.8 }}
            className="flex items-center gap-3"
          >
            <div className="w-[8px] h-[8px] rounded-full bg-[#4E1D10]" />
            <span className="text-[13px] text-[#A79892]">{item}</span>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

function ResultScreen({ likedCount, likedStyles, onRestart }: { likedCount: number; likedStyles: string[]; onRestart: () => void }) {
  // Score calc
  const score = Math.min(97, 80 + Math.floor(likedCount * 1.2));
  const [displayScore, setDisplayScore] = useState(0);
  
  useEffect(() => {
    let start = 0;
    const end = score;
    const duration = 1200;
    const increment = end / (duration / 16);
    const timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        setDisplayScore(end);
        clearInterval(timer);
      } else {
        setDisplayScore(Math.floor(start));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [score]);

  // Archetype logic
  const darkCount = likedStyles.filter(s => ["Structured Edge", "Power Tailoring", "Monochrome Study", "Neo-Classic", "Urban Utility"].includes(s)).length;
  const softCount = likedStyles.filter(s => ["Quiet Luxury", "Soft Minimalism", "Polished Casual", "Earthy Texture"].includes(s)).length;
  const romanticCount = likedStyles.filter(s => ["Romantic Drape", "Feminine Volume", "Opulent Evening"].includes(s)).length;
  const boldCount = likedStyles.filter(s => ["Bold Statement", "Asymmetric Modern", "Effortless Street"].includes(s)).length;
  
  let archetype = "Structured Softness";
  let description = "You balance precise tailoring with understated femininity.";
  
  const max = Math.max(darkCount, softCount, romanticCount, boldCount);
  if (max > 2) {
    if (max === darkCount) {
      archetype = "Structured Power";
      description = "Your presence is defined by sharp lines and uncompromising aesthetics.";
    } else if (max === softCount) {
      archetype = "Effortless Quiet";
      description = "You gravitate towards refined simplicity and high-quality textures.";
    } else if (max === romanticCount) {
      archetype = "Romantic Architecture";
      description = "You blend fluid shapes with structured elegance seamlessly.";
    } else if (max === boldCount) {
      archetype = "Editorial Edge";
      description = "You embrace the unconventional with confidence and poise.";
    }
  }

  // Previews
  const previews = [
    { name: "Tailored Overcoat", price: "$350" },
    { name: "Wide-Leg Trousers", price: "$180" },
    { name: "Silk Shell Top", price: "$120" }
  ];

  return (
    <motion.div className="flex-1 flex flex-col pt-12 pb-8 px-6 bg-[#F6F1EE] overflow-y-auto custom-scroll" initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { duration: 1 } }}>
      <div className="mb-8"><ObrazLogo color="#4E1D10" size={26} /></div>
      
      <div className="mb-10">
        <h1 className="text-[28px] md:text-[32px] font-semibold text-[#4E1D10] tracking-[0.04em] leading-tight">
          <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>Your Obraz</motion.span><br/>
          <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>is ready.</motion.span>
        </h1>
      </div>

      {/* Archetype */}
      <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.8 }} className="p-6 rounded-[12px] bg-[#2B1A14] text-[#FCFCFC] mb-6 shadow-[0_8px_40px_rgba(78,29,16,0.06)] -translate-y-[2px]">
        <div className="text-[11px] text-[#A79892] tracking-[0.15em] mb-2">YOUR ARCHETYPE</div>
        <div className="text-[22px] font-semibold mb-4 tracking-[0.04em]" data-testid="text-archetype-name">{archetype}</div>
        <div className="h-[1px] w-full bg-[#E2DAD8] opacity-20 mb-4" />
        <div className="text-[13px] text-[#E2DAD8] leading-[1.6]" data-testid="text-archetype-description">{description}</div>
      </motion.div>

      {/* Score */}
      <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 1 }} className="p-6 rounded-[12px] border border-[#4E1D10] bg-[#F6F1EE] mb-10 flex flex-col items-center">
        <div className="text-[11px] text-[#A79892] tracking-[0.15em] mb-2">STYLE MATCH</div>
        <div className="text-[48px] font-semibold text-[#4E1D10] mb-1" data-testid="text-score">{displayScore}%</div>
        <div className="text-[12px] text-[#A79892]">Based on your taste signals.</div>
      </motion.div>

      {/* Wardrobe Preview */}
      <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 1.2 }} className="mb-10">
        <div className="text-[11px] text-[#A79892] tracking-[0.15em] mb-4">YOUR FIRST EDIT</div>
        <div className="flex gap-4 overflow-x-auto pb-4 snap-x snap-mandatory hide-scrollbar">
          {previews.map((item, i) => (
            <div key={i} className="min-w-[140px] snap-center rounded-[12px] border border-[#E2DAD8] bg-[#FCFCFC] shadow-[0_8px_40px_rgba(78,29,16,0.06)] p-2">
              <div className="w-full h-[180px] rounded-[8px] bg-gradient-to-br from-[#2B1A14] to-[#A79892] mb-3" />
              <div className="text-[13px] font-semibold text-[#4E1D10] mb-1 px-1">{item.name}</div>
              <div className="text-[12px] text-[#A79892] px-1">{item.price}</div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Premium Features */}
      <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 1.4 }} className="mb-12">
        <div className="text-[11px] text-[#A79892] tracking-[0.15em] mb-4 flex items-center gap-2">FULL <ObrazLogo color="#A79892" size={13} /> INTELLIGENCE</div>
        <div className="flex flex-col">
          {["AI Outfit Builder", "Capsule Planner", "Daily Styling", "Smart Shopping Radar"].map((feat, i) => (
            <div key={i} className="flex justify-between items-center py-4 border-b border-[#E2DAD8] blur-[3px]">
              <span className="text-[14px] text-[#4E1D10]">{feat}</span>
              <Lock className="w-4 h-4 text-[#A79892]" />
            </div>
          ))}
        </div>
      </motion.div>

      {/* CTA */}
      <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 1.6 }} className="mt-auto flex flex-col items-center gap-4 pt-4 pb-4">
        <button data-testid="button-enter-obraz" className="w-full h-[56px] rounded-[10px] bg-[#2B1A14] text-[#FCFCFC] text-[14px] font-semibold transition-all hover:scale-[0.98] shadow-lg">
          Enter Obraz
        </button>
        <button data-testid="button-restart" onClick={onRestart} className="text-[12px] text-[#A79892] hover:text-[#4E1D10] transition-colors">
          Restart discovery
        </button>
      </motion.div>

    </motion.div>
  );
}
