import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  useCallback,
  useRef,
  useState,
  type PointerEvent,
} from "react";
import { HiInformationCircle } from "react-icons/hi";
import { useResources } from "../provider/resource-context";
import logoIsshin from "../../assets/logo_isshin_agent.png";

const MAX_TILT = 18;
const SPRING = { stiffness: 320, damping: 22, mass: 0.55 };

function HeaderLogo3D() {
  const ref = useRef<HTMLDivElement>(null);
  const [hovering, setHovering] = useState(false);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const scaleTarget = useMotionValue(1);
  const liftTarget = useMotionValue(0);

  const rotateX = useSpring(
    useTransform(rawY, [-0.5, 0.5], [MAX_TILT, -MAX_TILT]),
    SPRING,
  );
  const rotateY = useSpring(
    useTransform(rawX, [-0.5, 0.5], [-MAX_TILT, MAX_TILT]),
    SPRING,
  );
  const scale = useSpring(scaleTarget, SPRING);
  const lift = useSpring(liftTarget, SPRING);

  const glareX = useSpring(useTransform(rawX, [-0.5, 0.5], [12, 88]), SPRING);
  const glareY = useSpring(useTransform(rawY, [-0.5, 0.5], [12, 88]), SPRING);
  const glare = useMotionTemplate`radial-gradient(circle at ${glareX}% ${glareY}%, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.12) 28%, transparent 58%)`;

  const onMove = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      rawX.set((e.clientX - rect.left) / rect.width - 0.5);
      rawY.set((e.clientY - rect.top) / rect.height - 0.5);
    },
    [rawX, rawY],
  );

  const onEnter = useCallback(() => {
    setHovering(true);
    scaleTarget.set(1.08);
    liftTarget.set(-6);
  }, [scaleTarget, liftTarget]);

  const onLeave = useCallback(() => {
    setHovering(false);
    rawX.set(0);
    rawY.set(0);
    scaleTarget.set(1);
    liftTarget.set(0);
  }, [rawX, rawY, scaleTarget, liftTarget]);

  return (
    <div
      className={`logo-3d-scene relative h-14 w-14 shrink-0 overflow-visible ${
        hovering ? "z-30" : "z-10"
      }`}
      style={{ perspective: 640 }}
      onPointerEnter={onEnter}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
    >
      <motion.div
        ref={ref}
        className="logo-3d-card relative h-full w-full"
        style={{
          rotateX,
          rotateY,
          scale,
          y: lift,
          transformStyle: "preserve-3d",
        }}
      >
        <div
          aria-hidden
          className="absolute inset-0 rounded-xl bg-zinc-900"
          style={{ transform: "translateZ(-10px) scale(0.96)", opacity: 0.55 }}
        />

        <img
          src={logoIsshin}
          alt="Isshin Player"
          draggable={false}
          className="relative h-full w-full rounded-xl object-cover ring-1 ring-[#3f3f46]/50"
          style={{ transform: "translateZ(18px)" }}
        />

        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-xl mix-blend-soft-light"
          style={{
            background: glare,
            opacity: hovering ? 1 : 0,
            transform: "translateZ(28px)",
            transition: "opacity 160ms ease",
          }}
        />

        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-xl"
          style={{
            transform: "translateZ(30px)",
            boxShadow: hovering
              ? "inset 0 1px 0 rgba(255,255,255,0.35), inset 0 -1px 0 rgba(0,0,0,0.35), 0 18px 28px -12px rgba(0,0,0,0.65), 0 0 0 1px rgba(255,255,255,0.08)"
              : "inset 0 1px 0 rgba(255,255,255,0.12), 0 6px 14px -8px rgba(0,0,0,0.45)",
            transition: "box-shadow 200ms ease",
          }}
        />
      </motion.div>
    </div>
  );
}

/** 侧边栏顶部品牌区（宽度与目录一致） */
export default function HeaderComponent() {
  const { currentpath } = useResources();
  const [showInfo, setShowInfo] = useState(false);

  return (
    <div className="app-header relative z-50 w-full shrink-0 overflow-visible border-b border-cyan-400/10 bg-[#0c1826]/85 backdrop-blur-md">
      <div className="relative z-10 flex items-center gap-3 overflow-visible px-3 py-4">
        <motion.div
          className="overflow-visible"
          initial={{ opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
        >
          <HeaderLogo3D />
        </motion.div>

        <div className="flex min-w-0 flex-1 items-center gap-1.5">
          <motion.span
            className="truncate text-[16px] font-semibold tracking-wide text-white/90"
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.05 }}
          >
            Isshin Player
          </motion.span>
          <motion.div
            className="h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400"
            animate={{
              scale: [1, 1.5, 1],
              opacity: [0.5, 1, 0.5],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        </div>

        <div
          className="relative z-50 shrink-0"
          onMouseEnter={() => setShowInfo(true)}
          onMouseLeave={() => setShowInfo(false)}
        >
          <button
            type="button"
            className="flex h-8 w-8 items-center justify-center text-white/70 transition-colors hover:text-cyan-200 focus:outline-none"
            aria-label="路径与快捷键说明"
          >
            <HiInformationCircle className="h-5 w-5" />
          </button>
          {showInfo && (
            <div className="absolute left-full top-0 z-[100] ml-2 w-[280px] space-y-2 rounded-xl border border-white/15 bg-[#0a1018]/95 p-3 font-mono text-[12px] text-white shadow-[0_12px_40px_rgba(0,0,0,0.55)] backdrop-blur-md">
              <div>
                <div className="mb-1 text-cyan-400">当前路径</div>
                <div className="truncate text-gray-200">
                  {currentpath || "未选择路径"}
                </div>
              </div>
              <div>
                <div className="mb-1 text-cyan-400">快捷键</div>
                <ul className="space-y-1 text-gray-200">
                  <li>空格：播放 / 暂停</li>
                  <li>PageDown / ↓ ：下一首</li>
                  <li>PageUp / ↑ ：上一首</li>
                  <li>M ：切换播放模式</li>
                  <li>F ：全屏 / 退出全屏</li>
                  <li>双击视频：全屏</li>
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
