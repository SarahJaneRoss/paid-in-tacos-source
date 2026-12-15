import { useEffect, useMemo } from "react";
import { motion } from "framer-motion";

interface EmojiExplosionProps {
  emoji: string;
  onDone: () => void;
}

export default function EmojiExplosion({ emoji, onDone }: EmojiExplosionProps) {
  const particles = useMemo(
    () =>
      Array.from({ length: 26 }, (_, i) => {
        const angle = (i / 26) * Math.PI * 2 + Math.random() * 0.4;
        const distance = 120 + Math.random() * 220;
        return {
          id: i,
          x: Math.cos(angle) * distance,
          y: Math.sin(angle) * distance - 60,
          rotate: Math.random() * 360 - 180,
          scale: 0.7 + Math.random() * 1.1,
          size: 22 + Math.random() * 22,
        };
      }),
    []
  );

  useEffect(() => {
    const t = setTimeout(onDone, 1700);
    return () => clearTimeout(t);
  }, [onDone]);

  return (
    <div className="fixed inset-0 pointer-events-none z-50 flex items-center justify-center overflow-hidden">
      {particles.map((p) => (
        <motion.span
          key={p.id}
          initial={{ x: 0, y: 0, opacity: 1, scale: 0.4, rotate: 0 }}
          animate={{ x: p.x, y: p.y, opacity: 0, scale: p.scale, rotate: p.rotate }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          style={{ position: "absolute", fontSize: p.size }}
        >
          {emoji}
        </motion.span>
      ))}
    </div>
  );
}
