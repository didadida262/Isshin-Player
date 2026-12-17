import { useCallback, useEffect, useRef, useState } from "react";
import logoIsshin from "../../assets/logo_isshin_agent.png";

const FAB_SIZE = 36;
/** 默认贴在播放区左上角（对齐标题栏位置） */
const DEFAULT_POS = { x: 10, y: 10 };
const EDGE_PAD = 8;
const CLICK_SLOP = 4;

interface FloatingDirFabProps {
  visible: boolean;
  onExpand: () => void;
}

/** 收起目录后的可拖动浮动按钮，点击展开 */
export default function FloatingDirFab({
  visible,
  onExpand,
}: FloatingDirFabProps) {
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const [pos, setPos] = useState(DEFAULT_POS);
  const [mounted, setMounted] = useState(visible);
  const posRef = useRef(pos);
  posRef.current = pos;

  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    dx: number;
    dy: number;
    moved: boolean;
  } | null>(null);

  useEffect(() => {
    if (visible) {
      setPos(DEFAULT_POS);
      setMounted(true);
      return;
    }
    const id = window.setTimeout(() => setMounted(false), 280);
    return () => window.clearTimeout(id);
  }, [visible]);

  const clamp = useCallback((x: number, y: number) => {
    const el = btnRef.current;
    const wrap = el?.parentElement;
    const host = wrap?.offsetParent as HTMLElement | null;
    const pw = host?.clientWidth ?? window.innerWidth;
    const ph = host?.clientHeight ?? window.innerHeight;
    return {
      x: Math.min(
        Math.max(EDGE_PAD, x),
        Math.max(EDGE_PAD, pw - FAB_SIZE - EDGE_PAD),
      ),
      y: Math.min(
        Math.max(EDGE_PAD, y),
        Math.max(EDGE_PAD, ph - FAB_SIZE - EDGE_PAD),
      ),
    };
  }, []);

  const onPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originX: posRef.current.x,
      originY: posRef.current.y,
      dx: 0,
      dy: 0,
      moved: false,
    };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (!drag.moved && dx * dx + dy * dy > CLICK_SLOP * CLICK_SLOP) {
      drag.moved = true;
    }
    if (!drag.moved) return;
    drag.dx = dx;
    drag.dy = dy;
    const next = clamp(drag.originX + dx, drag.originY + dy);
    const btn = btnRef.current;
    if (btn) {
      btn.style.transform = `translate3d(${next.x}px, ${next.y}px, 0)`;
    }
  };

  const onPointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    dragRef.current = null;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
    if (drag.moved) {
      const next = clamp(drag.originX + drag.dx, drag.originY + drag.dy);
      setPos(next);
      return;
    }
    onExpand();
  };

  if (!mounted) return null;

  return (
    <div
      className="pointer-events-none absolute inset-0 z-30"
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "scale(1)" : "scale(0.86)",
        transition:
          "opacity 280ms cubic-bezier(0.22, 1, 0.36, 1), transform 280ms cubic-bezier(0.22, 1, 0.36, 1)",
      }}
    >
      <button
        ref={btnRef}
        type="button"
        title="拖动移动，点击展开目录"
        aria-label="展开资源目录"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className="pointer-events-auto absolute left-0 top-0 inline-flex items-center justify-center overflow-hidden rounded-xl border border-white/15 bg-black/80 shadow-[0_8px_24px_rgba(0,0,0,0.45)] backdrop-blur-md transition-[border-color,box-shadow] hover:border-cyan-400/35 hover:shadow-[0_0_18px_rgba(34,211,238,0.2)]"
        style={{
          width: FAB_SIZE,
          height: FAB_SIZE,
          transform: `translate3d(${pos.x}px, ${pos.y}px, 0)`,
          touchAction: "none",
          pointerEvents: visible ? "auto" : "none",
        }}
      >
        <img
          src={logoIsshin}
          alt=""
          draggable={false}
          className="h-full w-full object-cover"
        />
      </button>
    </div>
  );
}
