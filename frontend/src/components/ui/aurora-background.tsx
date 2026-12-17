import { motion } from "framer-motion";
import { cn } from "@/utils/cn";

export const AuroraBackground = ({ className }: { className?: string }) => {
  return (
    <div className={cn("absolute inset-0 overflow-hidden", className)}>
      {/* 深空底色：海军蓝 → 青黑 */}
      <div className="absolute inset-0 bg-[#05080f]" />
      <div className="absolute inset-0 bg-gradient-to-br from-[#0a1628] via-[#071018] to-[#0b1a22]" />

      {/* 大块动态光晕 */}
      <motion.div
        className="absolute inset-0"
        animate={{
          background: [
            "radial-gradient(ellipse 70% 55% at 15% 20%, rgba(34,211,238,0.22) 0%, transparent 55%), radial-gradient(ellipse 60% 50% at 85% 75%, rgba(56,189,248,0.16) 0%, transparent 55%), radial-gradient(ellipse 50% 40% at 55% 45%, rgba(14,165,233,0.10) 0%, transparent 60%)",
            "radial-gradient(ellipse 65% 50% at 80% 25%, rgba(56,189,248,0.20) 0%, transparent 55%), radial-gradient(ellipse 55% 45% at 20% 80%, rgba(34,211,238,0.18) 0%, transparent 55%), radial-gradient(ellipse 45% 40% at 45% 35%, rgba(6,182,212,0.12) 0%, transparent 60%)",
            "radial-gradient(ellipse 60% 55% at 40% 15%, rgba(14,165,233,0.18) 0%, transparent 55%), radial-gradient(ellipse 70% 50% at 70% 85%, rgba(34,211,238,0.16) 0%, transparent 55%), radial-gradient(ellipse 50% 45% at 25% 50%, rgba(56,189,248,0.12) 0%, transparent 60%)",
            "radial-gradient(ellipse 70% 55% at 15% 20%, rgba(34,211,238,0.22) 0%, transparent 55%), radial-gradient(ellipse 60% 50% at 85% 75%, rgba(56,189,248,0.16) 0%, transparent 55%), radial-gradient(ellipse 50% 40% at 55% 45%, rgba(14,165,233,0.10) 0%, transparent 60%)",
          ],
        }}
        transition={{
          duration: 18,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      {/* 斜向光带 */}
      <motion.div
        className="absolute inset-0 opacity-70"
        animate={{
          background: [
            "linear-gradient(115deg, transparent 35%, rgba(34,211,238,0.08) 48%, transparent 62%)",
            "linear-gradient(155deg, transparent 30%, rgba(56,189,248,0.10) 50%, transparent 68%)",
            "linear-gradient(95deg, transparent 38%, rgba(6,182,212,0.08) 52%, transparent 66%)",
            "linear-gradient(115deg, transparent 35%, rgba(34,211,238,0.08) 48%, transparent 62%)",
          ],
        }}
        transition={{
          duration: 14,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      {/* 顶部微光 */}
      <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-cyan-400/10 to-transparent" />
      {/* 底部压暗，保证播放区对比度 */}
      <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-black/50 to-transparent" />
    </div>
  );
};
