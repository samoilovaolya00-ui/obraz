import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, useAnimation, useMotionValue, useTransform } from "framer-motion";
import { Heart, X, CheckCircle, Lock, LockKeyhole } from "lucide-react";

// --- Types ---
type QuizState = "welcome" | "step1" | "step2" | "step3" | "step4" | "step5" | "step6" | "loading" | "result";

interface StyleCard {
  id: string;
  name: string;
  color: string;
}

const STYLE_CARDS: StyleCard[] = [
  { id: "1", name: "Minimalist White", color: "#d1d5db" },
  { id: "2", name: "Dark Academia", color: "#45322e" },
  { id: "3", name: "Streetwear Edge", color: "#374151" },
  { id: "4", name: "Cottagecore Soft", color: "#86997f" },
  { id: "5", name: "Business Classic", color: "#1e3a8a" },
  { id: "6", name: "Y2K Revival", color: "#db2777" },
  { id: "7", name: "Elevated Casual", color: "#d6d3d1" },
  { id: "8", name: "Boho Free Spirit", color: "#c2410c" },
  { id: "9", name: "Power Dressing", color: "#4E1D10" },
  { id: "10", name: "Athleisure", color: "#475569" },
  { id: "11", name: "Preppy Clean", color: "#166534" },
  { id: "12", name: "Grunge Rebel", color: "#1c1917" },
];

const BUDGET_CLUSTERS = [
  { id: "budget", name: "Budget Smart", emoji: "💚", brands: "Zara, H&M, ASOS", range: "up to ~$50/item", color: "#166534" },
  { id: "mid", name: "Mid-Range", emoji: "🔵", brands: "& Other Stories, Mango, Reiss", range: "$50–$150/item", color: "#1e3a8a" },
  { id: "investment", name: "Investment Pieces", emoji: "🟡", brands: "COS, Sandro, Theory", range: "$150–$400/item", color: "#ca8a04" },
  { id: "luxury", name: "Luxury", emoji: "🔴", brands: "Jacquemus, Toteme, The Row", range: "$400+/item", color: "#b91c1c" },
];

export default function Onboarding() {
  const [state, setState] = useState<QuizState>("welcome");
  
  // Quiz Answers
  const [identity, setIdentity] = useState<string | null>(null);
  const [age, setAge] = useState<string | null>(null);
  const [boundaries, setBoundaries] = useState<string[]>([]);
  const [likedCards, setLikedCards] = useState<StyleCard[]>([]);
  const [budget, setBudget] = useState<string | null>(null);
  const [goal, setGoal] = useState<string | null>(null);
  
  // Encouragement overlay
  const [encouragement, setEncouragement] = useState<string | null>(null);

  const showEncouragement = (text: string, nextState?: QuizState) => {
    setEncouragement(text);
    setTimeout(() => {
      setEncouragement(null);
      if (nextState) setState(nextState);
    }, 1000);
  };

  const getProgress = () => {
    switch (state) {
      case "step1": return 16;
      case "step2": return 33;
      case "step3": return 50;
      case "step4": return 66;
      case "step5": return 83;
      case "step6": return 100;
      default: return 0;
    }
  };

  const currentStepNum = parseInt(state.replace('step', '')) || 0;

  return (
    <div className="min-h-[100dvh] w-full flex justify-center bg-background overflow-hidden font-sans relative selection:bg-primary selection:text-white">
      {/* Background Blobs */}
      <div className="fixed inset-0 pointer-events-none opacity-20 overflow-hidden">
        <motion.div 
          className="absolute w-[300px] h-[300px] rounded-full blur-3xl mix-blend-multiply bg-[#4E1D10]"
          animate={{ x: [0, 100, 0], y: [0, 50, 0], scale: [1, 1.2, 1] }}
          transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
          style={{ top: '10%', left: '10%' }}
        />
        <motion.div 
          className="absolute w-[250px] h-[250px] rounded-full blur-3xl mix-blend-multiply bg-[#A79892]"
          animate={{ x: [0, -80, 0], y: [0, -60, 0], scale: [1, 1.5, 1] }}
          transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
          style={{ bottom: '20%', right: '10%' }}
        />
      </div>

      {/* Main Container */}
      <main className="w-full max-w-[420px] relative flex flex-col z-10">
        
        {/* Progress Bar */}
        {(state !== "welcome" && state !== "loading" && state !== "result") && (
          <div className="w-full px-6 pt-8 pb-4">
            <div className="h-2 w-full bg-card rounded-full border-2 border-black overflow-hidden relative">
              <motion.div 
                className="absolute top-0 left-0 bottom-0 bg-primary border-r-2 border-black"
                initial={{ width: 0 }}
                animate={{ width: `${getProgress()}%` }}
                transition={{ duration: 0.5, ease: "easeInOut" }}
              />
            </div>
            <div className="mt-2 text-center text-[10px] font-bold tracking-widest text-primary/60 uppercase">
              Step {currentStepNum} of 6
            </div>
          </div>
        )}

        {/* Content Area */}
        <div className="flex-1 w-full px-6 pb-12 flex flex-col justify-center relative">
          <AnimatePresence mode="wait">
            
            {state === "welcome" && (
              <WelcomeScreen key="welcome" onStart={() => setState("step1")} />
            )}

            {state === "step1" && (
              <Step1 key="step1" onSelect={(v) => { setIdentity(v); showEncouragement("Love it. Let's find your identity.", "step2"); }} />
            )}

            {state === "step2" && (
              <Step2 key="step2" onSelect={(v) => { setAge(v); showEncouragement("Perfect. Age is just a number.", "step3"); }} />
            )}

            {state === "step3" && (
              <Step3 key="step3" 
                boundaries={boundaries} 
                setBoundaries={setBoundaries} 
                onNext={() => { showEncouragement("Got it. Setting your boundaries.", "step4"); }} 
              />
            )}

            {state === "step4" && (
              <Step4 key="step4" 
                onComplete={(liked) => { setLikedCards(liked); setState("step5"); }} 
              />
            )}

            {state === "step5" && (
              <Step5 key="step5" onSelect={(v) => { setBudget(v); showEncouragement("Smart spender. We love that.", "step6"); }} />
            )}

            {state === "step6" && (
              <Step6 key="step6" onSelect={(v) => { setGoal(v); showEncouragement("Your vision is clear.", "loading"); }} />
            )}

            {state === "loading" && (
              <LoadingScreen key="loading" onComplete={() => setState("result")} />
            )}

            {state === "result" && (
              <ResultScreen key="result" likedCards={likedCards} budgetId={budget} onRestart={() => {
                setState("welcome");
                setIdentity(null); setAge(null); setBoundaries([]); setLikedCards([]); setBudget(null); setGoal(null);
              }} />
            )}

          </AnimatePresence>
        </div>

        {/* Encouragement Overlay */}
        <AnimatePresence>
          {encouragement && (
            <motion.div 
              initial={{ opacity: 0, y: 20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.9 }}
              className="absolute inset-0 z-50 flex items-center justify-center p-6 bg-background/80 backdrop-blur-sm"
            >
              <div className="bg-primary text-background px-6 py-4 rounded-2xl border-4 border-black shadow-lg text-center font-semibold text-lg max-w-[80%]">
                {encouragement}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </main>
    </div>
  );
}

// --- Screens ---

function WelcomeScreen({ onStart }: { onStart: () => void }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="flex flex-col items-center text-center space-y-8 py-10"
    >
      <div className="bg-card px-8 py-12 rounded-3xl border-4 border-black shadow-lg flex flex-col items-center w-full">
        <h1 className="text-5xl font-bold tracking-tighter text-primary mb-2">AURA</h1>
        <p className="text-sm font-semibold text-[#A79892] uppercase tracking-widest mb-6">Your AI stylist. Built around you.</p>
        
        <p className="text-base text-primary/80 mb-10 leading-relaxed font-medium">
          Answer 6 questions and get your personalized wardrobe in minutes.
        </p>

        <button 
          data-testid="button-start"
          onClick={onStart}
          className="w-full bg-primary text-background text-lg font-bold py-4 rounded-full border-4 border-black shadow-sm active:shadow-none active:translate-y-1 transition-all hover:bg-primary/90"
        >
          Build My Style
        </button>
      </div>
    </motion.div>
  );
}

// Reusable Option Card
function OptionCard({ children, selected, onClick, testId }: { children: React.ReactNode, selected?: boolean, onClick: () => void, testId?: string }) {
  return (
    <motion.button
      data-testid={testId}
      whileTap={{ scale: 0.97 }}
      onClick={onClick}
      className={`w-full text-left p-5 rounded-2xl border-3 border-black shadow-md transition-colors ${selected ? 'bg-primary text-background shadow-lg translate-y-[-2px]' : 'bg-card text-primary hover:bg-card/80'}`}
    >
      <div className="font-semibold text-base">{children}</div>
    </motion.button>
  );
}

function Step1({ onSelect }: { onSelect: (v: string) => void }) {
  const options = [
    { id: 'myself', label: '👤 Myself — building a daily wardrobe' },
    { id: 'work', label: '💼 Work — leveling up my professional look' },
    { id: 'events', label: '🎭 Events — dressing for big moments' },
    { id: 'all', label: '🌐 All of it — I want it all' },
  ];
  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
      <h2 className="text-3xl font-bold text-primary leading-tight">Who are you dressing for?</h2>
      <div className="space-y-4">
        {options.map(opt => (
          <OptionCard key={opt.id} onClick={() => onSelect(opt.id)} testId={`option-identity-${opt.id}`}>
            {opt.label}
          </OptionCard>
        ))}
      </div>
    </motion.div>
  );
}

function Step2({ onSelect }: { onSelect: (v: string) => void }) {
  const options = ['Under 18', '18–24', '25–32', '33–40', '40+'];
  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
      <h2 className="text-3xl font-bold text-primary leading-tight">How old are you?</h2>
      <div className="space-y-4">
        {options.map(opt => (
          <OptionCard key={opt} onClick={() => onSelect(opt)} testId={`option-age-${opt}`}>
            {opt}
          </OptionCard>
        ))}
      </div>
    </motion.div>
  );
}

function Step3({ boundaries, setBoundaries, onNext }: { boundaries: string[], setBoundaries: (b: string[]) => void, onNext: () => void }) {
  const options = [
    'No crop tops', 'Modest coverage', 'Comfortable fit only', 
    'No loud prints', 'Sustainable brands only', 'No fast fashion', 
    'Size-inclusive only', 'Budget-conscious'
  ];

  const toggle = (opt: string) => {
    if (boundaries.includes(opt)) {
      setBoundaries(boundaries.filter(b => b !== opt));
    } else {
      setBoundaries([...boundaries, opt]);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6 flex flex-col h-full">
      <h2 className="text-3xl font-bold text-primary leading-tight">What are your style non-negotiables?</h2>
      <div className="flex-1 overflow-y-auto pr-2 space-y-3 pb-24">
        {options.map(opt => (
          <OptionCard key={opt} selected={boundaries.includes(opt)} onClick={() => toggle(opt)} testId={`option-boundary-${opt}`}>
            {boundaries.includes(opt) && <CheckCircle className="inline-block w-4 h-4 mr-2 mb-0.5" />}
            {opt}
          </OptionCard>
        ))}
      </div>
      <div className="absolute bottom-8 left-6 right-6">
        {boundaries.length > 0 ? (
          <button onClick={onNext} className="w-full bg-primary text-background text-lg font-bold py-4 rounded-full border-4 border-black shadow-sm active:shadow-none active:translate-y-1 transition-all">
            Continue →
          </button>
        ) : (
          <button onClick={onNext} className="w-full text-primary text-center font-bold py-4 underline underline-offset-4 opacity-60">
            Skip
          </button>
        )}
      </div>
    </motion.div>
  );
}

function Step4({ onComplete }: { onComplete: (liked: StyleCard[]) => void }) {
  const [index, setIndex] = useState(0);
  const [liked, setLiked] = useState<StyleCard[]>([]);

  const handleDragEnd = (event: any, info: any) => {
    if (info.offset.x > 80) {
      setLiked([...liked, STYLE_CARDS[index]]);
      nextCard();
    } else if (info.offset.x < -80) {
      nextCard();
    }
  };

  const nextCard = () => {
    if (index < STYLE_CARDS.length - 1) {
      setIndex(index + 1);
    } else {
      onComplete(liked);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4 flex flex-col h-full relative">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-primary">Swipe to build your taste profile.</h2>
        <p className="text-xs text-primary/60 mt-1 font-semibold">Swipe right if you love it. Swipe left to skip.</p>
      </div>

      <div className="flex-1 relative flex items-center justify-center min-h-[400px]">
        <AnimatePresence>
          {STYLE_CARDS.map((card, i) => {
            if (i !== index) return null;
            return (
              <motion.div
                key={card.id}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                onDragEnd={handleDragEnd}
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ x: index > i ? 200 : -200, opacity: 0, transition: { duration: 0.2 } }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                className="absolute w-full max-w-[320px] aspect-[3/4] rounded-3xl border-4 border-black shadow-lg overflow-hidden flex flex-col justify-end bg-card touch-none"
                style={{ backgroundColor: card.color }}
              >
                {/* Visual Indicators for Swipe (optional enhancement, skipping complex useTransform for simplicity here) */}
                <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/80 to-transparent pointer-events-none" />
                <div className="relative z-10 p-6 flex justify-between items-end">
                  <h3 className="text-2xl font-bold text-white leading-tight">{card.name}</h3>
                  <div className="flex gap-2">
                     <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white"><X className="w-5 h-5"/></div>
                     <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white"><Heart className="w-5 h-5"/></div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      <div className="text-center font-bold text-primary/40 tracking-widest">
        {index + 1} / {STYLE_CARDS.length}
      </div>
    </motion.div>
  );
}

function Step5({ onSelect }: { onSelect: (v: string) => void }) {
  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
      <h2 className="text-3xl font-bold text-primary leading-tight">Which brands match your budget energy?</h2>
      <div className="space-y-4">
        {BUDGET_CLUSTERS.map(cluster => (
          <motion.button
            key={cluster.id}
            whileTap={{ scale: 0.97 }}
            onClick={() => onSelect(cluster.id)}
            className="w-full text-left p-5 rounded-2xl border-3 border-black shadow-md transition-colors bg-card hover:bg-card/80 text-primary relative overflow-hidden"
          >
            <div className="flex items-start gap-4 relative z-10">
              <div className="text-3xl">{cluster.emoji}</div>
              <div>
                <div className="font-bold text-lg">{cluster.name}</div>
                <div className="text-sm font-semibold opacity-80 mt-1">{cluster.brands}</div>
                <div className="text-xs font-bold mt-2 inline-block px-2 py-1 bg-background/50 rounded-md border-2 border-black/10">
                  {cluster.range}
                </div>
              </div>
            </div>
          </motion.button>
        ))}
      </div>
    </motion.div>
  );
}

function Step6({ onSelect }: { onSelect: (v: string) => void }) {
  const options = [
    { id: 'clean', label: '🧹 Clean out and start fresh' },
    { id: 'fill', label: '➕ Fill the gaps in what I have' },
    { id: 'build', label: '🎯 Build one signature look' },
    { id: 'elevate', label: '✨ Elevate everything' },
  ];
  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
      <h2 className="text-3xl font-bold text-primary leading-tight">What's your wardrobe goal this season?</h2>
      <div className="space-y-4">
        {options.map(opt => (
          <OptionCard key={opt.id} onClick={() => onSelect(opt.id)} testId={`option-goal-${opt.id}`}>
            {opt.label}
          </OptionCard>
        ))}
      </div>
    </motion.div>
  );
}

function LoadingScreen({ onComplete }: { onComplete: () => void }) {
  const items = [
    "Analyzing your identity",
    "Mapping your taste profile",
    "Checking style boundaries",
    "Curating brand matches",
    "Crafting your wardrobe plan"
  ];

  useEffect(() => {
    const t = setTimeout(() => {
      onComplete();
    }, 2500);
    return () => clearTimeout(t);
  }, [onComplete]);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col justify-center py-10 h-full">
      <h2 className="text-3xl font-bold text-primary mb-10 text-center animate-pulse">Building your AURA...</h2>
      <div className="space-y-4 max-w-[280px] mx-auto w-full">
        {items.map((item, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.4 }}
            className="flex items-center gap-3 font-semibold text-primary"
          >
            <div className="w-6 h-6 rounded-full border-2 border-primary flex items-center justify-center bg-primary text-background">
              <CheckCircle className="w-4 h-4" />
            </div>
            {item}
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

function ResultScreen({ likedCards, budgetId, onRestart }: { likedCards: StyleCard[], budgetId: string | null, onRestart: () => void }) {
  
  // Calculations
  const getArchetype = () => {
    if (likedCards.length === 0) return "The Elevated Everyday";
    // Simple logic based on first liked or dominant color vibe
    const names = likedCards.map(c => c.name.toLowerCase());
    if (names.some(n => n.includes('dark') || n.includes('grunge') || n.includes('power'))) return "The Dark Romantic";
    if (names.some(n => n.includes('minimal') || n.includes('clean'))) return "The Clean Minimalist";
    if (names.some(n => n.includes('boho') || n.includes('y2k') || n.includes('street'))) return "The Eclectic Curator";
    if (names.some(n => n.includes('classic') || n.includes('preppy'))) return "The Modern Classic";
    return "The Elevated Everyday";
  };

  const archetype = getArchetype();
  const score = Math.min(98, 85 + Math.floor(likedCards.length * 1.25));
  const clusterColor = BUDGET_CLUSTERS.find(c => c.id === budgetId)?.color || '#1e3a8a';
  const clusterRange = BUDGET_CLUSTERS.find(c => c.id === budgetId)?.range || '$$';

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="pt-6 pb-20 space-y-10 overflow-visible">
      
      <div className="text-center pt-8">
        <motion.h1 initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.2 }} className="text-4xl font-bold text-primary">Your AURA is ready.</motion.h1>
      </div>

      {/* Section 1 */}
      <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.4 }} className="bg-primary text-background p-6 rounded-3xl border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
        <div className="text-xs font-bold opacity-60 tracking-widest mb-1">YOUR ARCHETYPE</div>
        <div className="text-3xl font-black mb-6">{archetype}</div>
        <div className="space-y-2">
          <div className="flex justify-between text-sm font-bold">
            <span>Style Match</span>
            <span>{score}%</span>
          </div>
          <div className="h-3 w-full bg-black/20 rounded-full overflow-hidden">
            <motion.div initial={{ width: 0 }} animate={{ width: `${score}%` }} transition={{ delay: 0.8, duration: 1 }} className="h-full bg-background rounded-full" />
          </div>
        </div>
      </motion.div>

      {/* Section 2 */}
      <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.6 }} className="space-y-4">
        <h3 className="font-bold text-lg text-primary">Your first 3 pieces</h3>
        <div className="flex gap-4 overflow-x-auto pb-4 snap-x pr-4 -mr-6">
          {["Tailored Blazer", "Wide-Leg Trousers", "Silk Blouse"].map((item, i) => (
            <div key={i} className="min-w-[140px] shrink-0 bg-card rounded-2xl border-3 border-black shadow-sm overflow-hidden snap-start">
              <div className="h-32 w-full" style={{ backgroundColor: clusterColor, opacity: 0.8 }} />
              <div className="p-3">
                <div className="font-bold text-sm leading-tight text-primary">{item}</div>
                <div className="text-xs font-semibold opacity-60 mt-1">{clusterRange}</div>
                <button className="mt-3 text-xs font-bold flex items-center gap-1 border-2 border-black rounded-full px-2 py-1 hover:bg-black/5">
                  <Heart className="w-3 h-3" /> Save
                </button>
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Section 3 */}
      {likedCards.length > 0 && (
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.8 }} className="space-y-4">
          <h3 className="font-bold text-lg text-primary">Your taste DNA</h3>
          <div className="flex flex-wrap gap-2">
            {likedCards.map(c => (
              <span key={c.id} className="text-xs font-bold px-3 py-1.5 rounded-full border-2 border-black bg-card shadow-sm">
                {c.name}
              </span>
            ))}
          </div>
        </motion.div>
      )}

      {/* Section 4 */}
      <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 1 }} className="space-y-4">
        <h3 className="font-bold text-lg text-primary flex items-center gap-2">Unlock in the app <LockKeyhole className="w-4 h-4" /></h3>
        <div className="bg-card/50 rounded-2xl border-3 border-black p-4 space-y-3">
          {["Full 30-piece wardrobe plan", "Daily outfit suggestions", "Style evolution tracker", "Personal shopper AI"].map((f, i) => (
            <div key={i} className="flex items-center gap-3 opacity-60">
              <Lock className="w-4 h-4 shrink-0" />
              <div className="font-semibold text-sm blur-[1px]">{f}</div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Section 5 */}
      <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 1.2 }} className="bg-primary text-background p-8 rounded-3xl border-4 border-black text-center space-y-6">
        <h2 className="text-2xl font-bold leading-tight">Your personalized wardrobe is ready. Download AURA to unlock it.</h2>
        <p className="text-sm font-semibold opacity-80 bg-black/20 inline-block px-3 py-1 rounded-full">Use code AURA for 3 months free.</p>
        
        <button className="w-full bg-background text-primary text-lg font-black py-4 rounded-full border-4 border-primary shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] active:shadow-none active:translate-y-1 transition-all mt-4">
          Download AURA →
        </button>
      </motion.div>

      <div className="text-center pb-8">
        <button onClick={onRestart} className="text-sm font-bold underline underline-offset-4 text-primary opacity-60">Retake quiz</button>
      </div>

    </motion.div>
  );
}
