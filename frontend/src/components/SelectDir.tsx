import { useState } from "react";
import { HiOutlineFolderOpen, HiOutlineRefresh } from "react-icons/hi";
import { useResources } from "../provider/resource-context";
import { getFiles } from "@/api/common";
import customToast from "./customToast";

interface IProps {}

export default function SelectDir(_props: IProps) {
  const {
    currentpath,
    setCurrentpath,
    setCategories,
    requestExpandLeftSidebar,
    setCategoryTree,
    setExpandedPaths,
    setCurrentCate,
    setSourcelist,
    setCurrentFile,
    setcurrentfileurl,
  } = useResources();
  const [isScanning, setIsScanning] = useState(false);
  const hasPath = Boolean(currentpath);

  const handlePathConfirm = async (path: string) => {
    setCurrentpath(path);
    setCategoryTree(new Map());
    setExpandedPaths(new Set());
    setCurrentCate({});
    setSourcelist([]);
    setCurrentFile({});
    setcurrentfileurl("");

    setIsScanning(true);
    try {
      const { ensureApiBase } = await import("@/api/config");
      await ensureApiBase();
      const params = { path };
      const res = (await getFiles(params)) as any;
      const list = Array.isArray(res)
        ? res
        : Array.isArray(res?.data)
          ? res.data
          : null;
      if (!list) {
        throw new Error("接口返回格式异常");
      }
      setCategories(list);
      requestExpandLeftSidebar();
    } catch (error: any) {
      console.error("扫描失败:", error);
      const offline =
        error?.code === "ERR_NETWORK" ||
        error?.message?.includes("Network Error") ||
        error?.code === "ECONNREFUSED";
      customToast.error(
        offline
          ? "本地服务未启动，请重启应用后再试"
          : error?.response?.data || error?.message || "扫描失败",
      );
    } finally {
      setIsScanning(false);
    }
  };

  const handleSelectDirectory = async () => {
    if (isScanning) return;

    try {
      const { invoke } = await import("@tauri-apps/api/core");
      const path = await invoke<string | null>("pick_directory");
      if (path) {
        await handlePathConfirm(path);
      }
    } catch {
      customToast.info("请在桌面版（Tauri）中使用此功能");
    }
  };

  return (
    <button
      type="button"
      onClick={handleSelectDirectory}
      disabled={isScanning}
      className="group flex h-9 w-full select-none items-center justify-center gap-2 rounded-xl border border-cyan-400/25 bg-cyan-400/[0.08] px-3 text-[12px] font-medium tracking-wide text-cyan-100/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] transition-all duration-200 hover:border-cyan-300/45 hover:bg-cyan-400/[0.16] hover:text-white hover:shadow-[0_0_20px_rgba(34,211,238,0.12)] focus:outline-none active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-cyan-400/25 disabled:hover:bg-cyan-400/[0.08] disabled:hover:shadow-none"
    >
      {isScanning ? (
        <HiOutlineRefresh className="h-4 w-4 animate-spin text-cyan-300/80" />
      ) : (
        <HiOutlineFolderOpen className="h-4 w-4 text-cyan-300/80 transition-colors group-hover:text-cyan-200" />
      )}
      <span>
        {isScanning ? "扫描中..." : hasPath ? "重新选择路径" : "选择路径"}
      </span>
    </button>
  );
}
