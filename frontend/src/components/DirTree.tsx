import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  HiChevronDown,
  HiChevronRight,
  HiDocument,
  HiFolder,
  HiFolderOpen,
  HiMusicNote,
  HiPhotograph,
  HiRefresh,
  HiVideoCamera,
} from "react-icons/hi";
import { getFiles } from "@/api/common";
import { useResources } from "../provider/resource-context";
import {
  isAudioFile,
  isDirectory,
  isDocumentFile,
  isImageFile,
  isVideoFile,
} from "../utils/mimeTypes";

const ROW_HEIGHT = 30;
const OVERSCAN = 10;

type DirEntry = {
  name: string;
  path: string;
  type: string;
};

type FlatNode = {
  entry: DirEntry;
  depth: number;
  expanded: boolean;
  loading: boolean;
};

function isPlayable(type: string) {
  return (
    isVideoFile(type) ||
    isAudioFile(type) ||
    isImageFile(type) ||
    isDocumentFile(type)
  );
}

function parentDirPath(filePath: string): string {
  const winIdx = filePath.lastIndexOf("\\");
  const unixIdx = filePath.lastIndexOf("/");
  const cut = Math.max(winIdx, unixIdx);
  return cut >= 0 ? filePath.slice(0, cut) : "";
}

function KindIcon({ entry, expanded }: { entry: DirEntry; expanded: boolean }) {
  if (isDirectory(entry.type)) {
    const Icon = expanded ? HiFolderOpen : HiFolder;
    return <Icon className="h-3.5 w-3.5 shrink-0 text-amber-400/80" />;
  }
  if (isVideoFile(entry.type)) {
    return <HiVideoCamera className="h-3.5 w-3.5 shrink-0 text-white/45" />;
  }
  if (isAudioFile(entry.type)) {
    return <HiMusicNote className="h-3.5 w-3.5 shrink-0 text-white/45" />;
  }
  if (isImageFile(entry.type)) {
    return <HiPhotograph className="h-3.5 w-3.5 shrink-0 text-white/45" />;
  }
  return <HiDocument className="h-3.5 w-3.5 shrink-0 text-white/30" />;
}

interface DirTreeProps {
  keyword?: string;
}

export default function DirTree({ keyword = "" }: DirTreeProps) {
  const {
    categories,
    currentFile,
    setCurrentFile,
    setCurrentCate,
    setSourcelist,
  } = useResources();

  const scrollRef = useRef<HTMLDivElement>(null);
  const [childrenByPath, setChildrenByPath] = useState<
    Record<string, DirEntry[]>
  >({});
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set());
  const [loadingDirs, setLoadingDirs] = useState<Set<string>>(() => new Set());
  const [scrollTop, setScrollTop] = useState(0);
  const [viewportHeight, setViewportHeight] = useState(0);

  const rootEntries = useMemo(
    () =>
      (categories || []).filter((item: DirEntry) => isDirectory(item.type)),
    [categories],
  );

  // 换根路径时清空展开与缓存
  useEffect(() => {
    setChildrenByPath({});
    setExpanded(new Set());
  }, [categories]);

  const loadDir = useCallback(async (dirPath: string) => {
    setLoadingDirs((prev) => {
      const next = new Set(prev);
      next.add(dirPath);
      return next;
    });
    try {
      const res = (await getFiles({ path: dirPath })) as unknown;
      const list = Array.isArray(res) ? (res as DirEntry[]) : [];
      setChildrenByPath((prev) => ({ ...prev, [dirPath]: list }));
      return list;
    } catch (error) {
      console.error("加载目录失败:", error);
      setChildrenByPath((prev) => ({ ...prev, [dirPath]: [] }));
      return [] as DirEntry[];
    } finally {
      setLoadingDirs((prev) => {
        const next = new Set(prev);
        next.delete(dirPath);
        return next;
      });
    }
  }, []);

  const applyFolderSelection = useCallback(
    (dir: DirEntry, children: DirEntry[]) => {
      const files = children.filter((item) => !isDirectory(item.type));
      const playable = files.filter((item) => isPlayable(item.type));
      setCurrentCate(dir);
      setSourcelist(playable.length > 0 ? playable : files);
    },
    [setCurrentCate, setSourcelist],
  );

  const toggleDir = useCallback(
    async (entry: DirEntry) => {
      const key = entry.path;
      const isOpen = expanded.has(key);
      if (isOpen) {
        setExpanded((prev) => {
          const next = new Set(prev);
          next.delete(key);
          return next;
        });
        return;
      }

      setExpanded((prev) => new Set(prev).add(key));
      let children = childrenByPath[key];
      if (!children) {
        children = await loadDir(key);
      }
      applyFolderSelection(entry, children);
    },
    [expanded, childrenByPath, loadDir, applyFolderSelection],
  );

  const selectEntry = useCallback(
    async (entry: DirEntry) => {
      if (isDirectory(entry.type)) {
        await toggleDir(entry);
        return;
      }
      if (!isPlayable(entry.type)) return;

      const parentPath = parentDirPath(entry.path);
      let siblings = childrenByPath[parentPath];
      if (!siblings && parentPath) {
        siblings = await loadDir(parentPath);
      }
      const list = siblings || [];
      const files = list.filter((item) => !isDirectory(item.type));
      const playable = files.filter((item) => isPlayable(item.type));

      setCurrentCate({
        name: parentPath.split(/[/\\]/).pop() || parentPath,
        path: parentPath,
        type: "inode/directory",
      });
      setSourcelist(playable.length > 0 ? playable : files);
      setCurrentFile(entry);
    },
    [
      childrenByPath,
      loadDir,
      toggleDir,
      setCurrentCate,
      setSourcelist,
      setCurrentFile,
    ],
  );

  const flatNodes = useMemo(() => {
    const nodes: FlatNode[] = [];
    const kw = keyword.trim().toLowerCase();

    const walk = (entries: DirEntry[], depth: number) => {
      for (const entry of entries) {
        const isDir = isDirectory(entry.type);
        const nameMatch = !kw || entry.name.toLowerCase().includes(kw);
        const isExpanded = expanded.has(entry.path);
        const loading = loadingDirs.has(entry.path);

        if (isDir) {
          if (nameMatch || isExpanded) {
            nodes.push({
              entry,
              depth,
              expanded: isExpanded,
              loading,
            });
          }
          if (isExpanded && childrenByPath[entry.path]) {
            walk(childrenByPath[entry.path], depth + 1);
          }
          continue;
        }

        if (nameMatch) {
          nodes.push({
            entry,
            depth,
            expanded: false,
            loading: false,
          });
        }
      }
    };

    walk(rootEntries, 0);
    return nodes;
  }, [rootEntries, expanded, childrenByPath, loadingDirs, keyword]);

  const syncScrollTop = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const next = el.scrollTop;
    setScrollTop((prev) => (Math.abs(prev - next) < 1 ? prev : next));
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    setViewportHeight(el.clientHeight);
    const observer = new ResizeObserver(() => {
      setViewportHeight(el.clientHeight);
      syncScrollTop();
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [syncScrollTop]);

  useLayoutEffect(() => {
    syncScrollTop();
  }, [flatNodes.length, syncScrollTop]);

  const scrollRafRef = useRef<number | null>(null);
  const handleScroll = useCallback(() => {
    if (scrollRafRef.current !== null) return;
    scrollRafRef.current = requestAnimationFrame(() => {
      scrollRafRef.current = null;
      syncScrollTop();
    });
  }, [syncScrollTop]);

  useEffect(
    () => () => {
      if (scrollRafRef.current !== null) {
        cancelAnimationFrame(scrollRafRef.current);
      }
    },
    [],
  );

  // 当前播放项滚入视野
  useEffect(() => {
    const el = scrollRef.current;
    if (!el || !currentFile?.path) return;
    const index = flatNodes.findIndex(
      (node) => node.entry.path === currentFile.path,
    );
    if (index < 0) return;
    const top = index * ROW_HEIGHT;
    const bottom = top + ROW_HEIGHT;
    if (top < el.scrollTop) {
      el.scrollTop = top;
    } else if (bottom > el.scrollTop + el.clientHeight) {
      el.scrollTop = bottom - el.clientHeight;
    }
    syncScrollTop();
  }, [currentFile?.path, flatNodes, syncScrollTop]);

  const total = flatNodes.length;
  const { startIndex, visibleNodes } = useMemo(() => {
    if (total === 0) return { startIndex: 0, visibleNodes: [] as FlatNode[] };
    const height = viewportHeight || ROW_HEIGHT * 12;
    const maxTop = Math.max(0, total * ROW_HEIGHT - height);
    const top = Math.min(Math.max(scrollTop, 0), maxTop);
    const start = Math.max(0, Math.floor(top / ROW_HEIGHT) - OVERSCAN);
    const end = Math.min(
      total,
      Math.ceil((top + height) / ROW_HEIGHT) + OVERSCAN,
    );
    return {
      startIndex: start,
      visibleNodes: flatNodes.slice(start, end),
    };
  }, [flatNodes, total, scrollTop, viewportHeight]);

  if (rootEntries.length === 0) {
    return <div className="h-full" />;
  }

  return (
    <div
      ref={scrollRef}
      onScroll={handleScroll}
      className="scrollbar-hidden h-full overflow-y-auto px-1 py-1"
    >
      {total === 0 ? (
        <div className="flex h-full items-center justify-center px-4 text-center text-[11px] text-white/35">
          未找到匹配项
        </div>
      ) : (
        <div
          className="relative w-full"
          style={{ height: total * ROW_HEIGHT }}
        >
          {visibleNodes.map((node, offset) => {
            const index = startIndex + offset;
            const { entry, depth, expanded: isExpanded, loading } = node;
            const dir = isDirectory(entry.type);
            const playable = isPlayable(entry.type);
            const selected = currentFile?.path === entry.path;
            const paddingLeft = 8 + depth * 14;

            return (
              <button
                key={entry.path || `${entry.name}-${index}`}
                type="button"
                title={entry.name}
                onClick={() => {
                  void selectEntry(entry);
                }}
                className={`absolute left-0 flex w-full items-center gap-1.5 truncate rounded-lg pr-2 text-left text-[11px] transition-colors ${
                  selected
                    ? "bg-white/10 text-white"
                    : dir || playable
                      ? "text-white/85 hover:bg-white/5"
                      : "cursor-default text-white/30"
                }`}
                style={{
                  height: ROW_HEIGHT,
                  top: index * ROW_HEIGHT,
                  paddingLeft,
                }}
              >
                {dir ? (
                  <span className="inline-flex w-3 shrink-0 items-center justify-center text-white/40">
                    {loading ? (
                      <HiRefresh className="h-3 w-3 animate-spin" />
                    ) : isExpanded ? (
                      <HiChevronDown className="h-3 w-3" />
                    ) : (
                      <HiChevronRight className="h-3 w-3" />
                    )}
                  </span>
                ) : (
                  <span className="inline-block w-3 shrink-0" />
                )}
                <KindIcon entry={entry} expanded={isExpanded} />
                <span className="min-w-0 flex-1 truncate">{entry.name}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
