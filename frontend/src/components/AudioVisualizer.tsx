import { useCallback, useEffect, useRef, type RefObject } from "react";

interface AudioVisualizerProps {
  /** 与播放器共用的 media 元素（video 也可播音频） */
  mediaRef: RefObject<HTMLMediaElement | null>;
  isPlaying: boolean;
  enabled: boolean;
}

/**
 * 音频频谱可视化：挂到已有 media 元素上，不另起一套控制条。
 * 首次启用时接管该元素的音频图；之后音视频切源都走同一条图。
 */
export default function AudioVisualizer({
  mediaRef,
  isPlaying,
  enabled,
}: AudioVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceRef = useRef<MediaElementAudioSourceNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  /** 同一 media 元素只能 createMediaElementSource 一次 */
  const hookedElRef = useRef<HTMLMediaElement | null>(null);

  const stopDraw = useCallback(() => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
  }, []);

  const ensureGraph = useCallback(async () => {
    const media = mediaRef.current;
    if (!media) return false;

    // 同一元素只能 createMediaElementSource 一次；图一旦建好就一直挂着，
    // 切回视频时也靠它出声，不能拆掉（否则 media 会失声且无法重建）。
    if (analyserRef.current && hookedElRef.current === media) {
      if (audioContextRef.current?.state === "suspended") {
        await audioContextRef.current.resume();
      }
      return true;
    }
    if (hookedElRef.current && hookedElRef.current !== media) {
      return false;
    }

    try {
      const AudioContextClass =
        window.AudioContext || (window as any).webkitAudioContext;
      const audioContext = new AudioContextClass();
      const analyser = audioContext.createAnalyser();
      const source = audioContext.createMediaElementSource(media);

      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.8;
      source.connect(analyser);
      analyser.connect(audioContext.destination);

      analyserRef.current = analyser;
      audioContextRef.current = audioContext;
      sourceRef.current = source;
      hookedElRef.current = media;

      if (audioContext.state === "suspended") {
        await audioContext.resume();
      }
      return true;
    } catch (error) {
      console.error("Failed to initialize audio visualizer:", error);
      return false;
    }
  }, [mediaRef]);

  const drawVisualization = useCallback(() => {
    const canvas = canvasRef.current;
    const analyser = analyserRef.current;
    const media = mediaRef.current;
    if (!canvas || !analyser || !media) return;
    if (media.paused || media.ended) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    analyser.getByteFrequencyData(dataArray);
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const barCount = 100;
    const barWidth = 2;
    const barGap = 1.5;
    const maxBarHeight = canvas.height * 0.35;
    const centerY = canvas.height / 2;
    const totalWidth = barCount * (barWidth + barGap) - barGap;
    const startX = (canvas.width - totalWidth) / 2;

    for (let i = 0; i < barCount; i++) {
      const dataIndex = Math.floor((i / barCount) * bufferLength);
      const barHeight = (dataArray[dataIndex] / 255) * maxBarHeight;
      const x = startX + i * (barWidth + barGap);
      const height = Math.max(1, barHeight);
      const gradientPos = i / barCount;
      let color: string;
      if (gradientPos < 0.4) {
        const t = gradientPos / 0.4;
        color = `rgb(${Math.floor(29 + (30 - 29) * t)}, ${Math.floor(185 + (215 - 185) * t)}, ${Math.floor(84 + (96 - 84) * t)})`;
      } else if (gradientPos < 0.7) {
        const t = (gradientPos - 0.4) / 0.3;
        color = `rgb(${Math.floor(30 + (255 - 30) * t)}, ${Math.floor(215 + (107 - 215) * t)}, ${Math.floor(96 + (107 - 96) * t)})`;
      } else {
        const t = (gradientPos - 0.7) / 0.3;
        color = `rgb(${Math.floor(255 + (78 - 255) * t)}, ${Math.floor(107 + (205 - 107) * t)}, ${Math.floor(107 + (196 - 107) * t)})`;
      }
      ctx.fillStyle = color;
      ctx.fillRect(x, centerY - height, barWidth, height);
      ctx.fillRect(x, centerY, barWidth, height);
    }

    animationFrameRef.current = requestAnimationFrame(drawVisualization);
  }, [mediaRef]);

  useEffect(() => {
    if (!enabled || !isPlaying) {
      stopDraw();
      return;
    }

    let cancelled = false;
    const kick = async () => {
      const ok = await ensureGraph();
      if (!cancelled && ok) drawVisualization();
    };
    void kick();

    return () => {
      cancelled = true;
      stopDraw();
    };
  }, [enabled, isPlaying, ensureGraph, drawVisualization, stopDraw]);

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

  // 仅组件卸载时关 AudioContext；切音视频不要拆图
  useEffect(
    () => () => {
      stopDraw();
      if (sourceRef.current) {
        try {
          sourceRef.current.disconnect();
        } catch {
          // ignore
        }
        sourceRef.current = null;
      }
      if (audioContextRef.current && audioContextRef.current.state !== "closed") {
        audioContextRef.current.close().catch(console.error);
        audioContextRef.current = null;
      }
      analyserRef.current = null;
      hookedElRef.current = null;
    },
    [stopDraw],
  );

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
