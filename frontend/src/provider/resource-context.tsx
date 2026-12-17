import {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  useCallback,
  useMemo,
  ReactNode,
} from "react";
import api from "../api/index";
import { isVideoFile, isAudioFile } from "../utils/mimeTypes";

export interface CategoryNode {
  name: string;
  path: string;
  type: string;
  children?: CategoryNode[];
  isExpanded?: boolean;
  allChildrenAreFolders?: boolean;
}

export interface TFile {
  name: string;
  path: string;
  type: string;
}

interface ResourcesContextType {
  currentpath: string;
  categories: any[];
  sourcelist: any[];
  prevStack: TFile[];
  currentCate: any;
  currentFile: any;
  currentfileurl: any;
  palyerMode: string;
  categoryTree: Map<string, CategoryNode[]>;
  expandedPaths: Set<string>;
  setPalyerMode: (mode: string) => void;
  setcurrentfileurl: (file: any) => void;
  setCurrentFile: (file: any) => void;
  setCurrentCate: (file: any) => void;
  setCurrentpath: (path: string) => void;
  setCategories: (categories: any[]) => void;
  setSourcelist: (categories: any[]) => void;
  setPrevStack: (stack: TFile[]) => void;
  setCategoryTree: (tree: Map<string, CategoryNode[]>) => void;
  setExpandedPaths: (paths: Set<string> | ((prev: Set<string>) => Set<string>)) => void;
  selectFile: (file: TFile) => void;
  getNextVideo: () => TFile | null;
  /** 主页面注册：选择路径成功后调用以展开左侧栏 */
  registerExpandLeftSidebar: (fn: (() => void) | null) => void;
  requestExpandLeftSidebar: () => void;
}

const ResourcesContext = createContext<ResourcesContextType | undefined>(
  undefined,
);

export const ResourcesProvider = ({ children }: { children: ReactNode }) => {
  const [currentpath, setCurrentpath] = useState<string>("");
  const [currentCate, setCurrentCate] = useState<any>({});
  const [currentFile, setCurrentFile] = useState<any>({});
  const [currentfileurl, setcurrentfileurl] = useState<any>();
  const [palyerMode, setPalyerMode] = useState<string>("order"); // order | random | single
  const [categories, setCategories] = useState<any[]>([]);
  const [sourcelist, setSourcelist] = useState<any[]>([]);
  const [prevStack, setPrevStack] = useState<TFile[]>([]);
  const [categoryTree, setCategoryTree] = useState<Map<string, CategoryNode[]>>(new Map());
  const [expandedPaths, setExpandedPaths] = useState<Set<string>>(new Set());

  const expandLeftSidebarRef = useRef<(() => void) | null>(null);
  const registerExpandLeftSidebar = useCallback((fn: (() => void) | null) => {
    expandLeftSidebarRef.current = fn;
  }, []);
  const requestExpandLeftSidebar = useCallback(() => {
    expandLeftSidebarRef.current?.();
  }, []);

  const getNextVideo = useCallback(() => {
    //   播放结束，根据当前播放模式，选择下一个
    if (sourcelist.length === 0) {
      return null;
    }
    
    const currentIndex = sourcelist.findIndex(
      (item) => item.name === currentFile.name,
    );
    let nextFileIndex;
    
    if (palyerMode === "single") {
      nextFileIndex = currentIndex !== -1 ? currentIndex : 0;
    } else if (palyerMode === "order") {
      nextFileIndex = currentIndex + 1;
      if (nextFileIndex >= sourcelist.length) {
        nextFileIndex = 0;
      }
    } else {
      // 随机播放模式
      nextFileIndex = Math.floor(Math.random() * sourcelist.length);
    }
    
    const nextFile = sourcelist[nextFileIndex];
    return nextFile || null;
  }, [sourcelist, currentFile.name, palyerMode]);

  const handleVideoFile = (file: BlobPart) => {
    const blob = new Blob([file], { type: "video/mp4" });
    const url = URL.createObjectURL(blob);
    setcurrentfileurl(url);
  };
  const handleCommonFile = (file: BlobPart, type: string) => {
    const blob = new Blob([file]);
    const url = URL.createObjectURL(blob);
    setcurrentfileurl(url);
  };
  const handlePdfFile = (file: BlobPart, type: string) => {
    const blob = new Blob([file], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);
    setcurrentfileurl(url);
  };

  const handleStreamFile = (file: any) => {
    const encodedPath = encodeURIComponent(file.path || "");
    // 与 axios 共用解析后的 API 基址（端口被占用时可能不是 3001）
    void import("../api/config").then(({ getApiBaseUrl, ensureApiBase }) => {
      const apply = (apiBase: string) => {
        setcurrentfileurl(`${apiBase}/video?path=${encodedPath}`);
      };
      apply(getApiBaseUrl());
      void ensureApiBase().then(apply);
    });
  };
  const selectFile = useCallback((file: TFile) => {
    // 列表里所有音视频都走流式接口；原先只认少数 MIME，mkv/mov/webm 等会一直空 src
    if (isVideoFile(file.type) || isAudioFile(file.type)) {
      handleStreamFile(file);
    }
  }, []);

  // 长列表下 context 每次都换新对象会让所有消费者重渲染，这里按依赖收敛
  const value = useMemo<ResourcesContextType>(
    () => ({
      currentpath,
      categories,
      sourcelist,
      palyerMode,
      currentCate,
      currentFile,
      currentfileurl,
      categoryTree,
      expandedPaths,
      setPalyerMode,
      setCurrentpath,
      setSourcelist,
      setCategories,
      prevStack,
      setPrevStack,
      setCurrentCate,
      setCurrentFile,
      setcurrentfileurl,
      setCategoryTree,
      setExpandedPaths,
      selectFile,
      getNextVideo,
      registerExpandLeftSidebar,
      requestExpandLeftSidebar,
    }),
    [
      currentpath,
      categories,
      sourcelist,
      palyerMode,
      currentCate,
      currentFile,
      currentfileurl,
      categoryTree,
      expandedPaths,
      prevStack,
      selectFile,
      getNextVideo,
      registerExpandLeftSidebar,
      requestExpandLeftSidebar,
    ],
  );

  return (
    <ResourcesContext.Provider value={value}>
      {children}
    </ResourcesContext.Provider>
  );
};

export const useResources = (): ResourcesContextType => {
  const context = useContext(ResourcesContext);
  if (context === undefined) {
    throw new Error("useResources must be used within a ResourcesProvider");
  }
  return context;
};
