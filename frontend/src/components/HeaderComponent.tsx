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
import SelectDir from "./SelectDir";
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

export default function HeaderComponent() {
  const { currentpath } = useResources();
  const [showInfo, setShowInfo] = useState(false);

  return (
    <div className="relative z-30 w-full overflow-visible">
      <div className="absolute inset-0 bg-gray-800 pointer-events-none" />

      {/* py-4 与 tools Sidebar 一致，给 3D 倾斜 / 抬起留出空间，避免被裁切 */}
      <div className="relative z-10 flex items-center overflow-visible px-common py-4">
        <div className="flex items-center gap-3.5 overflow-visible">
          <motion.div
            className="overflow-visible"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            <HeaderLogo3D />
          </motion.div>
          <motion.span
            className="text-[20px] font-semibold text-white/90 tracking-wide"
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
          >
            Isshin Player
          </motion.span>
          <motion.div
            className="w-2 h-2 bg-cyan-400 rounded-full"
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
          <motion.span
            className="app-version text-[13px] font-mono tracking-wide text-white/45 select-none"
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.15 }}
          >
            v{__APP_VERSION__}
          </motion.span>
        </div>

        <div className="ml-auto flex items-center gap-x-3 relative">
          <SelectDir />
          <div
            className="relative"
            onMouseEnter={() => setShowInfo(true)}
            onMouseLeave={() => setShowInfo(false)}
          >
            <button
              type="button"
              className="flex items-center justify-center w-8 h-8 text-white hover:text-cyan-200 transition-colors focus:outline-none"
              aria-label="路径与快捷键说明"
            >
              <HiInformationCircle className="w-6 h-6" />
            </button>
            {showInfo && (
              <div className="absolute top-[calc(100%+6px)] right-[calc(100%+8px)] w-[360px] bg-black/85 border border-white/20 rounded shadow-xl p-3 text-[13px] text-white font-mono backdrop-blur-md space-y-2">
                <div>
                  <div className="text-cyan-400 mb-1">当前路径</div>
                  <div className="truncate text-gray-200">
                    {currentpath || "未选择路径"}
                  </div>
                </div>
                <div>
                  <div className="text-cyan-400 mb-1">快捷键</div>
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
    </div>
  );
}
