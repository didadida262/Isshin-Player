import { useEffect } from "react";

/** 1s 静音 PCM WAV（非 muted），用来占住 macOS WKWebView 的 CoreAudio 会话 */
function buildSilentWavUrl(durationSec = 1, sampleRate = 8000): string {
  const numSamples = sampleRate * durationSec;
  const dataSize = numSamples * 2;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);
  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
  };
  writeStr(0, "RIFF");
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, "data");
  view.setUint32(40, dataSize, true);
  // PCM 全 0 = 真静音；不要用 muted，WebKit 可能优化掉
  return URL.createObjectURL(new Blob([buffer], { type: "audio/wav" }));
}

/**
 * 切到其他软件后，WKWebView 可能拆掉音频输出会话，表现为「界面还在播但没声」。
 * 保持一条静音 <audio> 循环，避免会话休眠。
 */
export default function AudioKeepAlive() {
  useEffect(() => {
    const url = buildSilentWavUrl();
    const el = new Audio(url);
    el.loop = true;
    el.volume = 1;
    el.preload = "auto";

    const tryPlay = () => {
      if (!el.paused) return;
      el.play().catch(() => {
        // 自动播放策略拦截时，等用户手势再试
      });
    };

    tryPlay();
    const onGesture = () => tryPlay();
    window.addEventListener("pointerdown", onGesture);
    window.addEventListener("keydown", onGesture);

    const onWake = () => {
      if (!document.hidden) tryPlay();
    };
    document.addEventListener("visibilitychange", onWake);
    window.addEventListener("focus", onWake);
    window.addEventListener("pageshow", onWake);

    return () => {
      window.removeEventListener("pointerdown", onGesture);
      window.removeEventListener("keydown", onGesture);
      document.removeEventListener("visibilitychange", onWake);
      window.removeEventListener("focus", onWake);
      window.removeEventListener("pageshow", onWake);
      el.pause();
      el.src = "";
      URL.revokeObjectURL(url);
    };
  }, []);

  return null;
}
