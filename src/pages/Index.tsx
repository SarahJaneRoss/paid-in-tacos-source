import { useState, useMemo, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import EmojiExplosion from "@/components/EmojiExplosion";
import MoneyRain from "@/components/MoneyRain";


const WITTY_SUB_MESSAGES = [
  "Your money, your rules. We don't judge… much. 😏",
  "At least it doesn't leave crumbs on the couch. 🛋️",
  "Subscriptions never ghost you. That's… something? 👻",
  "Bold move. The tacos will remember this. 🌮💔",
  "Fine. But your wallet just sighed. 👛",
  "Auto-renew: because quitting is hard. 💪",
];


const COMPARISON_ITEMS = [
  { emoji: "🌮", name: "tacos", price: 4, unit: "taco" },
  { emoji: "🍩", name: "donuts", price: 3, unit: "donut" },
  { emoji: "🍬", name: "gumballs", price: 0.25, unit: "gumball" },
  { emoji: "✈️", name: "vacation", price: 1200, unit: "vacation" },
  { emoji: "🐴", name: "ponies", price: 3000, unit: "pony" },
] as const;

function formatMoney(n: number) {
  return n.toLocaleString(undefined, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
}

function investedValue(monthly: number, years: number, rate = 0.07) {
  // Future value of a series of monthly contributions
  const r = rate / 12;
  const n = years * 12;
  return monthly * ((Math.pow(1 + r, n) - 1) / r);
}

export default function Index() {
  const [subName, setSubName] = useState("");
  const [price, setPrice] = useState("");
  const [selectedItem, setSelectedItem] = useState(0);
  const [showDecision, setShowDecision] = useState(false);
  const [choiceMade, setChoiceMade] = useState<"fun" | "sub" | null>(null);
  const [wittyMessage, setWittyMessage] = useState("");
  const [showExplosion, setShowExplosion] = useState(false);
  const [showMoneyRain, setShowMoneyRain] = useState(false);
  const decisionRef = useRef<HTMLDivElement>(null);

  const handleFunChoice = useCallback(() => {
    setChoiceMade("fun");
    setShowExplosion(true);
  }, []);

  const handleSubChoice = useCallback(() => {
    setChoiceMade("sub");
    setShowMoneyRain(true);
    setWittyMessage(
      WITTY_SUB_MESSAGES[Math.floor(Math.random() * WITTY_SUB_MESSAGES.length)]
    );
  }, []);

  const handleStartOver = useCallback(() => {
    setSubName("");
    setPrice("");
    setSelectedItem(0);
    setShowDecision(false);
    setChoiceMade(null);
  }, []);

  const monthly = parseFloat(price);
  const hasPrice = !isNaN(monthly) && monthly > 0;
  const name = subName.trim() || "That subscription";

  const results = useMemo(() => {
    if (!hasPrice) return null;
    const yearly = monthly * 12;
    const fiveYear = monthly * 60;
    const invested = investedValue(monthly, 5);
    return { yearly, fiveYear, invested };
  }, [monthly, hasPrice]);

  const item = COMPARISON_ITEMS[selectedItem];

  const tacoMath = useMemo(() => {
    if (!hasPrice) return null;
    const yearly = monthly * 12;
    const count = yearly / item.price;
    const isHighPrice = item.price >= 1000;
    const yearsForOne = isHighPrice ? Math.ceil(item.price / yearly) : null;
    return { count, isHighPrice, yearsForOne };
  }, [monthly, hasPrice, item]);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="pt-10 pb-4 px-5 text-center">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-center gap-2"
        >
          <span className="text-4xl">🌮</span>
          <h1 className="font-display text-3xl font-bold text-foreground tracking-tight">
            Paid in Tacos
          </h1>
        </motion.div>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.15 }}
          className="text-foreground mt-3 text-lg font-display font-semibold max-w-sm mx-auto"
        >
          What's your subscription <span className="text-accent">really</span> costing you?
        </motion.p>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.25 }}
          className="text-muted-foreground mt-1.5 text-sm max-w-xs mx-auto"
        >
          Enter any monthly price. We'll translate it into tacos, donuts, and existential dread.
        </motion.p>
      </header>

      {/* Inputs */}
      <div className="px-5 space-y-3 max-w-md mx-auto w-full">
        <input
          type="text"
          placeholder='Subscription name (e.g. "Spotify")'
          value={subName}
          onChange={(e) => setSubName(e.target.value)}
          className="w-full bg-card border border-border rounded-lg py-3.5 px-4 text-foreground font-display text-base placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-shadow"
        />
        <div className="relative">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-display text-lg">
            $
          </span>
          <input
            type="number"
            inputMode="decimal"
            placeholder="Monthly price"
            value={price}
            onChange={(e) => {
              setPrice(e.target.value);
              setShowDecision(false);
              setChoiceMade(null);
            }}
            className="w-full bg-card border border-border rounded-lg py-3.5 pl-9 pr-4 text-foreground font-display text-xl placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-shadow"
          />
        </div>
      </div>

      {/* Results */}
      <AnimatePresence mode="wait">
        {hasPrice && results && (
          <motion.div
            key="results"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="px-5 mt-8 max-w-md mx-auto w-full pb-16 space-y-8"
          >
            {/* Section 1 — Reality Check */}
            <section className="space-y-3">
              <p className="text-xs uppercase tracking-widest text-muted-foreground font-semibold">
                💀 The Reality Check
              </p>

              <StatCard delay={0} color="text-primary">
                Your <strong>{name}</strong> costs you{" "}
                <span className="text-primary font-bold">
                  ${formatMoney(results.yearly)}
                </span>{" "}
                per year.
              </StatCard>

              <StatCard delay={0.05} color="text-fun-orange">
                Over 5 years, that's{" "}
                <span className="text-fun-orange font-bold">
                  ${formatMoney(results.fiveYear)}
                </span>
                .
              </StatCard>

              <StatCard delay={0.1} color="text-fun-teal">
                Invested instead, it'd be worth{" "}
                <span className="text-fun-teal font-bold">
                  ${formatMoney(results.invested)}
                </span>{" "}
                in 5 years.
              </StatCard>
            </section>

            {/* Section 2 — Taco Math */}
            <section className="space-y-3">
              <p className="text-xs uppercase tracking-widest text-muted-foreground font-semibold">
                🌮 Taco Math
              </p>

              {/* Comparison picker */}
              <div className="flex gap-2 justify-center">
                {COMPARISON_ITEMS.map((ci, i) => (
                  <motion.button
                    key={ci.name}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setSelectedItem(i)}
                    className={`text-2xl p-2.5 rounded-xl transition-all ${
                      selectedItem === i
                        ? "bg-primary/20 ring-2 ring-primary scale-110"
                        : "bg-card hover:bg-muted"
                    }`}
                  >
                    {ci.emoji}
                  </motion.button>
                ))}
              </div>

              {/* Taco math result */}
              <AnimatePresence mode="wait">
                {tacoMath && (
                  <motion.div
                    key={item.name}
                    initial={{ opacity: 0, y: 15, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10, scale: 0.95 }}
                    transition={{ type: "spring", stiffness: 200, damping: 20 }}
                    className="rounded-lg bg-card p-5 text-center"
                  >
                    <p className="text-5xl mb-3">{item.emoji}</p>
                    {tacoMath.isHighPrice ? (
                      <div className="font-display text-lg text-foreground space-y-1">
                        {tacoMath.count >= 1 ? (
                          <p>
                            Your <strong>{name}</strong> could buy you{" "}
                            <span className="text-accent font-bold text-2xl">
                              {tacoMath.count >= 2 ? formatMoney(Math.floor(tacoMath.count)) : tacoMath.count.toFixed(1)}
                            </span>{" "}
                            {tacoMath.count >= 2 ? item.name : `${item.name}`} a year 🤯
                          </p>
                        ) : (
                          <>
                            <p>
                              Your <strong>{name}</strong> is{" "}
                              <span className="text-accent font-bold text-2xl">
                                {(tacoMath.count * 100).toFixed(0)}%
                              </span>{" "}
                              of a {item.unit} a year
                            </p>
                            {tacoMath.yearsForOne && (
                              <p className="text-muted-foreground text-sm">
                                That's a whole {item.unit} in just{" "}
                                <span className="text-accent font-bold">{tacoMath.yearsForOne}</span>{" "}
                                {tacoMath.yearsForOne === 1 ? "year" : "years"} 🎯
                              </p>
                            )}
                          </>
                        )}
                      </div>
                    ) : (
                      <p className="font-display text-lg text-foreground">
                        Your <strong>{name}</strong> costs you{" "}
                        <span className="text-accent font-bold text-2xl">
                          {formatMoney(tacoMath.count)}
                        </span>{" "}
                        {item.name} a year
                      </p>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </section>



            <AnimatePresence mode="wait">
              {!showDecision ? (
                <motion.div
                  key="cta-button"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="pt-2"
                >
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    animate={{
                      boxShadow: [
                        "0 0 0 0 hsl(var(--primary) / 0)",
                        "0 0 0 8px hsl(var(--primary) / 0.15)",
                        "0 0 0 0 hsl(var(--primary) / 0)",
                      ],
                    }}
                    transition={{
                      boxShadow: { repeat: Infinity, duration: 2, ease: "easeInOut" },
                    }}
                    onClick={() => { setShowDecision(true); setChoiceMade(null); }}
                    className="w-full bg-primary text-primary-foreground font-display font-bold py-5 px-8 rounded-xl text-lg transition-colors hover:bg-primary/90"
                  >
                    Ready for the big question? 👀
                  </motion.button>
                </motion.div>
              ) : (
                <motion.div
                  key="decision"
                  ref={decisionRef}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ type: "spring", stiffness: 180, damping: 18 }}
                  onAnimationComplete={() => decisionRef.current?.scrollIntoView({ behavior: "smooth", block: "end" })}
                  className="rounded-xl bg-card border border-border p-6 text-center space-y-4"
                >
                  {choiceMade === null && (
                    <>
                      <p className="font-display text-xl font-bold text-foreground">
                        {tacoMath?.isHighPrice
                          ? tacoMath.count >= 1
                            ? `${tacoMath.count >= 2 ? formatMoney(Math.floor(tacoMath.count)) : tacoMath.count.toFixed(1)} ${item.name}`
                            : `${((tacoMath.count) * 100).toFixed(0)}% of a ${item.unit}`
                          : `${formatMoney(tacoMath?.count ?? 0)} ${item.name}`}{" "}
                        … or {name}?
                      </p>
                      <div className="flex gap-3 justify-center">
                        <motion.button
                          whileTap={{ scale: 0.95 }}
                          onClick={handleFunChoice}
                          className="bg-accent text-accent-foreground font-display font-bold py-3 px-6 rounded-xl text-lg"
                        >
                          {item.emoji} {item.name === "vacation" ? "Vacation" : item.name.charAt(0).toUpperCase() + item.name.slice(1)}!
                        </motion.button>
                        <motion.button
                          whileTap={{ scale: 0.95 }}
                          onClick={handleSubChoice}
                          className="bg-muted text-foreground font-display font-bold py-3 px-6 rounded-xl text-lg"
                        >
                          {name} 😬
                        </motion.button>
                      </div>
                    </>
                  )}

                  {choiceMade === "fun" && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="space-y-3"
                    >
                      <p className="text-4xl">{item.emoji}</p>
                      <p className="font-display text-xl font-bold text-foreground">
                        {item.name === "vacation"
                          ? "Pack your bags. You earned this. ✈️🎉"
                          : item.name === "ponies"
                          ? "You're getting a pony! Dreams do come true. 🐴✨"
                          : `Good call. ${item.name.charAt(0).toUpperCase() + item.name.slice(1)} never auto-renew. 🎉`}
                      </p>
                      <motion.button
                        whileTap={{ scale: 0.95 }}
                        onClick={handleStartOver}
                        className="mt-2 bg-primary/10 text-primary font-display font-semibold py-2 px-5 rounded-xl text-sm hover:bg-primary/20 transition-colors"
                      >
                        Try another subscription 🔄
                      </motion.button>
                    </motion.div>
                  )}

                  {choiceMade === "sub" && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="space-y-3"
                    >
                      <p className="text-4xl">💸</p>
                      <p className="font-display text-lg font-bold text-foreground">
                        {wittyMessage}
                      </p>
                      <motion.button
                        whileTap={{ scale: 0.95 }}
                        onClick={handleStartOver}
                        className="mt-2 bg-primary/10 text-primary font-display font-semibold py-2 px-5 rounded-xl text-sm hover:bg-primary/20 transition-colors"
                      >
                        Try another subscription 🔄
                      </motion.button>
                    </motion.div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Effects */}
            {showExplosion && (
              <EmojiExplosion
                emoji={item.emoji}
                onDone={() => setShowExplosion(false)}
              />
            )}
            {showMoneyRain && (
              <MoneyRain onDone={() => setShowMoneyRain(false)} />
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function StatCard({
  children,
  delay,
  color,
}: {
  children: React.ReactNode;
  delay: number;
  color: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay, duration: 0.4, type: "spring", stiffness: 120 }}
      className={`rounded-lg bg-card p-4 font-body text-base leading-relaxed text-muted-foreground ${color}`}
    >
      {children}
    </motion.div>
  );
}
