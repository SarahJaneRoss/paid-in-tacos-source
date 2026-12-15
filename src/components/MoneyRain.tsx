import { useEffect, useMemo } from "react";
import { motion } from "framer-motion";

interface MoneyRainProps {
  onDone: () => void;
}

const MONEY = ["💸", "💵", "💰", "🤑", "💲"];

export default function MoneyRain({ onDone }: MoneyRainProps) {
  const drops = useMemo(
    () =>
      Array.from({ length: 30 }, (_, i) => ({
        id: i,
        emoji: MONEY[i % MONEY.length],
        left: Math.random() * 100,
        delay: Math.random() * 0.9,
        duration: 1.6 + Math.random() * 1.2,
        size: 22 + Math.random() * 20,
        drift: Math.random() * 60 - 30,
        rotate: Math.random() * 240 - 120,
      })),
    []
  );

  useEffect(() => {
    const t = setTimeout(onDone, 3000);
    return () => clearTimeout(t);
  }, [onDone]);

  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {drops.map((d) => (
        <motion.span
          key={d.id}
          initial={{ y: "-10vh", x: 0, opacity: 1, rotate: 0 }}
          animate={{ y: "110vh", x: d.drift, opacity: [1, 1, 0.9], rotate: d.rotate }}
          transition={{ duration: d.duration, delay: d.delay, ease: "easeIn" }}
          style={{ position: "absolute", top: 0, left: `${d.left}%`, fontSize: d.size }}
        >
          {d.emoji}
        </motion.span>
      ))}
    </div>
  );
}
