import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Shield, CheckCircle, BarChart3, Lock } from "lucide-react";

export default function Quiz() {
  const [phase, setPhase] = useState<1 | 2 | 3 | 4>(1);
  const [step, setStep] = useState(1);
  const [encouragement, setEncouragement] = useState<string | null>(null);

  // Quiz state
  const [goalName, setGoalName] = useState("");
  const [goalPrice, setGoalPrice] = useState(0);
  const [customGoal, setCustomGoal] = useState("");
  const [customPrice, setCustomPrice] = useState("");
  const [showCustomGoal, setShowCustomGoal] = useState(false);
  const [monthlyIncome, setMonthlyIncome] = useState(0);
  const [frequency, setFrequency] = useState("");
  const [moneyLeak, setMoneyLeak] = useState("");
  const [barrier, setBarrier] = useState("");

  const handleNextPhase = (next: 1 | 2 | 3 | 4) => {
    setPhase(next);
  };

  const handleAnswer = (val: any, field: string) => {
    let msg = "";
    if (step === 1) {
      if (val === "custom") {
        setShowCustomGoal(true);
        return;
      }
      setGoalName(val.name);
      setGoalPrice(val.price);
      msg = "Nice choice! 🔥 Let's keep going.";
    } else if (step === 2) {
      setMonthlyIncome(val);
      msg = "Every cent counts. You're doing great!";
    } else if (step === 3) {
      setFrequency(val);
      msg = "Got it! You're nearly halfway.";
    } else if (step === 4) {
      setMoneyLeak(val);
      msg = "Money leaks found. We'll fix that.";
    } else if (step === 5) {
      setBarrier(val);
      msg = "Almost there! Calculating your plan...";
    }

    setEncouragement(msg);
    setTimeout(() => {
      setEncouragement(null);
      if (step < 5) {
        setStep(step + 1);
      } else {
        handleNextPhase(3);
      }
    }, 1200);
  };

  const handleCustomGoalSubmit = () => {
    if (customGoal && customPrice) {
      setGoalName(customGoal);
      setGoalPrice(Number(customPrice));
      setEncouragement("Nice choice! 🔥 Let's keep going.");
      setTimeout(() => {
        setEncouragement(null);
        setShowCustomGoal(false);
        setStep(2);
      }, 1200);
    }
  };

  return (
    <div className="min-h-[100dvh] w-full flex justify-center bg-background overflow-hidden relative font-sans text-foreground">
      {/* Background blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-[300px] h-[300px] bg-primary rounded-full mix-blend-screen filter blur-[80px] opacity-40 pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[400px] h-[400px] bg-accent rounded-full mix-blend-screen filter blur-[100px] opacity-40 pointer-events-none" />
      <div className="absolute top-[40%] left-[20%] w-[250px] h-[250px] bg-secondary rounded-full mix-blend-screen filter blur-[70px] opacity-30 pointer-events-none" />

      <main className="w-full max-w-[420px] h-full flex flex-col relative z-10 px-6 py-8">
        <header className="w-full flex justify-center mb-8">
          <span className="font-bold text-xl tracking-tighter lowercase">plink</span>
        </header>

        <AnimatePresence mode="wait">
          {phase === 1 && (
            <Phase1 key="phase1" onStart={() => handleNextPhase(2)} />
          )}
          {phase === 2 && (
            <Phase2
              key="phase2"
              step={step}
              showCustomGoal={showCustomGoal}
              customGoal={customGoal}
              setCustomGoal={setCustomGoal}
              customPrice={customPrice}
              setCustomPrice={setCustomPrice}
              handleCustomGoalSubmit={handleCustomGoalSubmit}
              handleAnswer={handleAnswer}
              encouragement={encouragement}
            />
          )}
          {phase === 3 && (
            <Phase3 key="phase3" onComplete={() => handleNextPhase(4)} />
          )}
          {phase === 4 && (
            <Phase4
              key="phase4"
              goalName={goalName}
              goalPrice={goalPrice}
              monthlyIncome={monthlyIncome}
              frequency={frequency}
              moneyLeak={moneyLeak}
              onRetake={() => {
                setStep(1);
                setGoalName("");
                setGoalPrice(0);
                setMonthlyIncome(0);
                setFrequency("");
                setMoneyLeak("");
                setBarrier("");
                handleNextPhase(1);
              }}
            />
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

function Phase1({ onStart }: { onStart: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="flex flex-col flex-1"
    >
      <div className="flex-1 flex flex-col justify-center">
        <h1 className="font-serif italic text-5xl md:text-6xl leading-[1.1] mb-6 text-white">
          Teens can pay for their dreams too!
        </h1>
        <p className="text-lg text-white/80 mb-10 leading-relaxed">
          Answer 5 quick questions and get your 30-day savings plan in the app.
        </p>

        <div className="space-y-4 mb-12">
          <div className="flex items-center gap-4 bg-white/5 p-3 rounded-2xl border border-white/10">
            <div className="bg-primary/20 p-2 rounded-full">
              <Shield className="w-5 h-5 text-primary" />
            </div>
            <span className="font-medium">No spreadsheets</span>
          </div>
          <div className="flex items-center gap-4 bg-white/5 p-3 rounded-2xl border border-white/10">
            <div className="bg-primary/20 p-2 rounded-full">
              <CheckCircle className="w-5 h-5 text-primary" />
            </div>
            <span className="font-medium">No adult lectures</span>
          </div>
          <div className="flex items-center gap-4 bg-white/5 p-3 rounded-2xl border border-white/10">
            <div className="bg-primary/20 p-2 rounded-full">
              <BarChart3 className="w-5 h-5 text-primary" />
            </div>
            <span className="font-medium">Your real money</span>
          </div>
        </div>
      </div>

      <button
        onClick={onStart}
        data-testid="button-start-quiz"
        className="w-full bg-primary text-black font-bold text-xl py-4 rounded-3xl border-2 border-black shadow-[6px_6px_0px_#000] active:translate-y-[2px] active:translate-x-[2px] active:shadow-[4px_4px_0px_#000] transition-all"
      >
        Get Started &rarr;
      </button>
    </motion.div>
  );
}

function Phase2({
  step,
  showCustomGoal,
  customGoal,
  setCustomGoal,
  customPrice,
  setCustomPrice,
  handleCustomGoalSubmit,
  handleAnswer,
  encouragement
}: any) {
  const steps = [
    {
      title: "What do you want to save for?",
      options: [
        { label: "🎮 Gadget (~$340)", value: { name: "Gadget", price: 340 } },
        { label: "🎮 Game/Sub (~$62)", value: { name: "Game/Sub", price: 62 } },
        { label: "👟 Sneakers/Clothes (~$177)", value: { name: "Sneakers", price: 177 } },
        { label: "✈️ Event/Trip (~$250)", value: { name: "Trip", price: 250 } },
        { label: "✏️ My own goal", value: "custom" },
      ],
    },
    {
      title: "How much money do you usually get in a month?",
      options: [
        { label: "Up to $40", value: 27 },
        { label: "$40–$95", value: 67 },
        { label: "$95–$205", value: 150 },
        { label: "$205+", value: 252 },
        { label: "Changes a lot", value: 80 },
      ],
    },
    {
      title: "How often does money usually appear?",
      options: [
        { label: "Weekly", value: "Weekly" },
        { label: "Monthly", value: "Monthly" },
        { label: "Randomly", value: "Randomly" },
      ],
    },
    {
      title: "Where does money disappear most often?",
      options: [
        { label: "🍔 Snacks", value: "Snacks" },
        { label: "🎮 Games", value: "Games" },
        { label: "🎉 Going out", value: "Going out" },
        { label: "🛍️ Online shopping", value: "Online shopping" },
      ],
    },
    {
      title: "What usually gets in the way?",
      options: [
        { label: "Impulse buying", value: "Impulse buying" },
        { label: "Taking money back", value: "Taking money back" },
        { label: "Unknown limits", value: "Unknown limits" },
        { label: "Distance", value: "Distance" },
      ],
    },
  ];

  const currentStep = steps[step - 1];

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="flex flex-col flex-1 w-full relative"
    >
      <div className="w-full h-2 bg-white/10 rounded-full mb-8 overflow-hidden">
        <motion.div
          className="h-full bg-primary"
          initial={{ width: `${((step - 1) / 5) * 100}%` }}
          animate={{ width: `${(step / 5) * 100}%` }}
          transition={{ ease: "easeInOut" }}
        />
      </div>

      <h2 className="font-serif italic text-4xl mb-8 leading-tight">
        {currentStep.title}
      </h2>

      {!showCustomGoal ? (
        <div className="flex flex-col gap-4">
          {currentStep.options.map((opt: any, i: number) => (
            <motion.button
              key={i}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleAnswer(opt.value, `step${step}`)}
              data-testid={`option-step${step}-${i}`}
              className="w-full bg-card text-card-foreground p-5 rounded-3xl border-2 border-black shadow-[4px_4px_0px_#000] text-left font-bold text-lg"
            >
              {opt.label}
            </motion.button>
          ))}
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col gap-4"
        >
          <input
            type="text"
            placeholder="What's the goal?"
            value={customGoal}
            onChange={(e) => setCustomGoal(e.target.value)}
            className="w-full bg-card text-card-foreground p-4 rounded-2xl border-2 border-black focus:outline-none focus:ring-4 focus:ring-primary text-lg font-bold placeholder:text-black/40"
          />
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-lg text-black/40">$</span>
            <input
              type="number"
              placeholder="Price"
              value={customPrice}
              onChange={(e) => setCustomPrice(e.target.value)}
              className="w-full bg-card text-card-foreground p-4 pl-8 rounded-2xl border-2 border-black focus:outline-none focus:ring-4 focus:ring-primary text-lg font-bold placeholder:text-black/40"
            />
          </div>
          <button
            onClick={handleCustomGoalSubmit}
            className="w-full bg-primary text-black font-bold text-xl py-4 mt-4 rounded-3xl border-2 border-black shadow-[4px_4px_0px_#000] active:translate-y-[2px] active:translate-x-[2px] active:shadow-[2px_2px_0px_#000]"
          >
            Confirm Goal
          </button>
        </motion.div>
      )}

      <AnimatePresence>
        {encouragement && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="absolute bottom-10 left-0 right-0 mx-auto w-[90%] bg-accent text-white font-bold p-4 rounded-2xl border-2 border-black shadow-[4px_4px_0px_#000] text-center text-lg z-50"
          >
            {encouragement}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function Phase3({ onComplete }: { onComplete: () => void }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onComplete();
    }, 2500);
    return () => clearTimeout(timer);
  }, [onComplete]);

  const items = [
    "Estimating your goal price",
    "Checking money rhythm",
    "Finding money leaks",
    "Calculating safe daily spend",
    "Preparing 30-day plan"
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex flex-col flex-1 justify-center"
    >
      <h2 className="font-serif italic text-5xl mb-12 text-center">
        Building your vision...
      </h2>

      <div className="space-y-4">
        {items.map((item, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.4 }}
            className="flex items-center gap-4 bg-white/5 p-4 rounded-2xl"
          >
            <motion.div
              initial={{ scale: 0, backgroundColor: "#fff" }}
              animate={{ scale: 1, backgroundColor: "#DFFF02" }}
              transition={{ delay: i * 0.4 + 0.2 }}
              className="w-6 h-6 rounded-full flex items-center justify-center text-black"
            >
              <CheckCircle className="w-4 h-4" />
            </motion.div>
            <span className="font-medium text-lg">{item}</span>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

function Phase4({
  goalName,
  goalPrice,
  monthlyIncome,
  frequency,
  moneyLeak,
  onRetake
}: any) {
  const saveMonthly = Math.min(monthlyIncome * 0.4, goalPrice);
  const dailySafety = (monthlyIncome - saveMonthly) / 30;
  const planLabel = goalPrice <= monthlyIncome * 0.6 ? "30-day plan" : "First 30-day step";
  const perPaycheck = frequency === "Weekly" ? saveMonthly / 4 : frequency === "Monthly" ? saveMonthly : saveMonthly / 2;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col flex-1 pb-10"
    >
      <h2 className="font-serif italic text-5xl leading-tight mb-8">
        Your {planLabel} is ready.
      </h2>

      <div className="bg-black text-white p-6 rounded-3xl border-2 border-black shadow-[6px_6px_0px_var(--color-accent)] mb-6">
        <div className="mb-4">
          <div className="text-white/60 text-sm mb-1 uppercase tracking-wider font-bold">Goal</div>
          <div className="text-2xl font-bold">{goalName}</div>
        </div>
        <div className="mb-4">
          <div className="text-white/60 text-sm mb-1 uppercase tracking-wider font-bold">Price</div>
          <div className="text-xl font-bold">${goalPrice}</div>
        </div>
        <div>
          <div className="text-white/60 text-sm mb-1 uppercase tracking-wider font-bold">You could save in 30 days</div>
          <div className="text-4xl font-serif italic text-primary">${saveMonthly.toFixed(0)}</div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-card text-card-foreground p-5 rounded-3xl border-2 border-black shadow-[4px_4px_0px_#000]">
          <div className="font-bold text-2xl mb-1">${dailySafety.toFixed(2)}</div>
          <div className="text-sm font-medium leading-tight">Spend per day to stay on track</div>
        </div>
        <div className="bg-card text-card-foreground p-5 rounded-3xl border-2 border-black shadow-[4px_4px_0px_#000]">
          <div className="font-bold text-2xl mb-1">${perPaycheck.toFixed(2)}</div>
          <div className="text-sm font-medium leading-tight">Set aside each time you get paid</div>
        </div>
      </div>

      {moneyLeak && (
        <div className="bg-[#FF6B00] text-white p-5 rounded-3xl border-2 border-black shadow-[4px_4px_0px_#000] mb-8 font-bold text-lg">
          🚨 Money Leak: {moneyLeak} is your biggest drain. We'll help you track it.
        </div>
      )}

      <div className="mb-8">
        <div className="font-bold text-lg mb-4">Inside the app 👇</div>
        <div className="space-y-3">
          {[
            { icon: "📅", text: "Day-by-day savings plan" },
            { icon: "🎯", text: "Goal tracker" },
            { icon: "🔔", text: "Smart alerts" },
            { icon: "🏆", text: "Savings challenge" }
          ].map((item, i) => (
            <div key={i} className="bg-card/5 border-2 border-secondary/50 rounded-2xl p-4 flex items-center gap-4 relative overflow-hidden">
              <div className="filter blur-[3px] flex items-center gap-4 w-full opacity-60">
                <span className="text-xl">{item.icon}</span>
                <span className="font-bold">{item.text}</span>
              </div>
              <div className="absolute inset-0 flex items-center justify-center">
                <Lock className="w-5 h-5 text-secondary" />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-secondary p-6 rounded-3xl border-2 border-black shadow-[6px_6px_0px_#000] mb-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-accent opacity-50 blur-[40px] rounded-full" />
        <h3 className="text-white font-bold text-xl mb-2 relative z-10">
          Install now and unlock your first 7-day challenge.
        </h3>
        <p className="text-white/80 font-medium relative z-10">
          Use code <span className="text-white font-bold">START</span> for a bonus.
        </p>
      </div>

      <button
        data-testid="button-download-app"
        className="w-full bg-secondary text-white font-bold text-xl py-5 rounded-[2rem] border-2 border-black shadow-[6px_6px_0px_#000] active:translate-y-[2px] active:translate-x-[2px] active:shadow-[4px_4px_0px_#000] transition-all mb-6"
      >
        Unlock Full Vision &rarr;
      </button>

      <button
        onClick={onRetake}
        className="text-white/60 font-medium text-sm underline underline-offset-4 text-center w-full"
      >
        Retake quiz
      </button>
    </motion.div>
  );
}
