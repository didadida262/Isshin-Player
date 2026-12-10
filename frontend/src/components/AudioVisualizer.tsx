import { useEffect, useRef } from "react";

interface AudioVisualizerProps {
  isPlaying: boolean;
  enabled: boolean;
}

/**
 * 装饰性频谱：不挂 Web Audio / MediaElementSource。
 * 一旦 createMediaElementSource 接管 `<video>`，部分片源会断续甚至静音，
 * 且切分类卸载后无法干净恢复，所以这里只用时间驱动的动画条。
 */
export default function AudioVisualizer({
  isPlaying,
  enabled,
}: AudioVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const animationFrameRef = useRef<number | null>(null);
  const phaseRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap || !enabled) return;

    const resize = () => {
      canvas.width = wrap.clientWidth;
      canvas.height = Math.min(120, Math.max(64, wrap.clientHeight * 0.2));
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [enabled]);

  useEffect(() => {
    if (!enabled || !isPlaying) {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext("2d");
        ctx?.clearRect(0, 0, canvas.width, canvas.height);
      }
      return;
    }

    const draw = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      phaseRef.current += 0.08;
      const phase = phaseRef.current;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const barCount = 100;
      const barWidth = 2;
      const barGap = 1.5;
      const maxBarHeight = canvas.height * 0.35;
      const centerY = canvas.height / 2;
      const totalWidth = barCount * (barWidth + barGap) - barGap;
      const startX = (canvas.width - totalWidth) / 2;

      for (let i = 0; i < barCount; i++) {
        const t = i / barCount;
        // 多层正弦叠加，看起来像频谱起伏
        const wave =
          0.45 +
          0.28 * Math.sin(phase * 1.4 + t * 10) +
          0.18 * Math.sin(phase * 2.3 + t * 21) +
          0.12 * Math.sin(phase * 0.7 + t * 4.5);
        const height = Math.max(1, Math.min(1, Math.abs(wave)) * maxBarHeight);
        const x = startX + i * (barWidth + barGap);

        let color: string;
        if (t < 0.4) {
          const p = t / 0.4;
          color = `rgb(${Math.floor(29 + (30 - 29) * p)}, ${Math.floor(185 + (215 - 185) * p)}, ${Math.floor(84 + (96 - 84) * p)})`;
        } else if (t < 0.7) {
          const p = (t - 0.4) / 0.3;
          color = `rgb(${Math.floor(30 + (255 - 30) * p)}, ${Math.floor(215 + (107 - 215) * p)}, ${Math.floor(96 + (107 - 96) * p)})`;
        } else {
          const p = (t - 0.7) / 0.3;
          color = `rgb(${Math.floor(255 + (78 - 255) * p)}, ${Math.floor(107 + (205 - 107) * p)}, ${Math.floor(107 + (196 - 107) * p)})`;
        }

        ctx.fillStyle = color;
        ctx.fillRect(x, centerY - height, barWidth, height);
        ctx.fillRect(x, centerY, barWidth, height);
      }

      animationFrameRef.current = requestAnimationFrame(draw);
    };

    animationFrameRef.current = requestAnimationFrame(draw);
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
    };
  }, [enabled, isPlaying]);

  return (
    <div
      ref={wrapRef}
      className={
        enabled
          ? "pointer-events-none absolute inset-0 z-[5] flex items-center justify-center overflow-hidden px-4"
          : "pointer-events-none absolute inset-0 z-[5] hidden"
      }
      aria-hidden
    >
      <div className="absolute inset-0 opacity-15">
        <div className="absolute top-1/3 left-1/4 h-24 w-24 rounded-full bg-[#1DB954] blur-2xl sm:h-40 sm:w-40" />
        <div className="absolute bottom-1/3 right-1/4 h-24 w-24 rounded-full bg-[#FF6B6B] blur-2xl sm:h-40 sm:w-40" />
      </div>
      <canvas ref={canvasRef} className="relative z-10 w-full" />
    </div>
  );
}
