const DEFAULT_API_BASE = "http://127.0.0.1:3001";

let resolvedBase =
  import.meta.env.VITE_API_DEV ||
  import.meta.env.VITE_API_PROD ||
  DEFAULT_API_BASE;

let resolvePromise: Promise<string> | null = null;

export const getApiBaseUrl = () => resolvedBase;

export const getApiConfig = () => {
  return {
    baseURL: resolvedBase,
    timeout: 10000,
    headers: {
      "Content-Type": "application/json",
    },
  };
};

/** 从 Tauri 读取实际 API 端口（3001 被占用时可能落到备用端口） */
export async function ensureApiBase(): Promise<string> {
  if (resolvePromise) return resolvePromise;

  resolvePromise = (async () => {
    try {
      const { invoke } = await import("@tauri-apps/api/core");
      const base = await invoke<string>("get_api_base");
      if (base && typeof base === "string") {
        resolvedBase = base.replace(/\/$/, "");
      }
    } catch {
      // 浏览器预览或旧构建：继续用默认地址
    }
    return resolvedBase;
  })();

  return resolvePromise;
}
