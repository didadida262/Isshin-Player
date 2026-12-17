import { useState } from "react";
import { HiChevronLeft, HiSearch } from "react-icons/hi";
import DirTree from "./DirTree";
import SelectDir from "./SelectDir";

interface DirectoryPanelProps {
  onCollapse: () => void;
}

export default function DirectoryPanel({ onCollapse }: DirectoryPanelProps) {
  const [keyword, setKeyword] = useState("");
  const [appliedKeyword, setAppliedKeyword] = useState("");
  const [focused, setFocused] = useState(false);

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden bg-transparent">
      <div className="flex shrink-0 items-center gap-1.5 border-b border-cyan-400/10 px-2 py-2">
        <div
          className={`flex h-8 min-w-0 flex-1 items-center gap-2 rounded-lg border px-2.5 transition-[border-color,background-color] duration-150 ${
            focused
              ? "border-white/25 bg-[#101a2a]"
              : "border-white/10 bg-[#0b1220]"
          }`}
        >
          <HiSearch className="h-3.5 w-3.5 shrink-0 text-white/40" aria-hidden />
          <input
            value={keyword}
            onChange={(e) => {
              const next = e.target.value;
              setKeyword(next);
              if (!next.trim()) setAppliedKeyword("");
            }}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            onKeyDown={(e) => {
              if (e.key === "Enter") setAppliedKeyword(keyword);
              if (e.key === "Escape") {
                setKeyword("");
                setAppliedKeyword("");
                (e.target as HTMLInputElement).blur();
              }
            }}
            placeholder="搜索"
            className="dir-search-input m-0 h-full min-w-0 flex-1 border-0 bg-transparent p-0 text-[12px] leading-8 text-white/90 placeholder:text-white/30 shadow-none outline-none ring-0 focus:border-0 focus:outline-none focus:ring-0 focus:shadow-none"
          />
        </div>
        <button
          type="button"
          onClick={onCollapse}
          title="收起为浮动图标"
          aria-label="收起资源目录"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white/40 transition-colors hover:bg-white/5 hover:text-white/80"
        >
          <HiChevronLeft className="h-4 w-4" />
        </button>
      </div>

      <div className="min-h-0 flex-1">
        <DirTree keyword={appliedKeyword} />
      </div>
    </div>
  );
}
