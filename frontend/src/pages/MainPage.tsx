import { useEffect, useState } from "react";
import { useResources } from "../provider/resource-context";
import HeaderComponent from "../components/HeaderComponent";
import DirectoryPanel from "../components/DirectoryPanel";
import FloatingDirFab from "../components/FloatingDirFab";
import SelectDir from "../components/SelectDir";
import VideoContainer from "../components/VideoContainer";
import ImgContainer from "../components/ImgContainer";
import PdfContainer from "../components/PdfContainer";
import EmptyPlayer from "../components/EmptyPlayer";
import {
  isVideoFile,
  isImageFile,
  isAudioFile,
  isDocumentFile,
} from "../utils/mimeTypes";

const DIR_WIDTH = 280;
const PANEL_EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const PANEL_MS = 320;

interface IProps {}

export default function MainPage(_props: IProps) {
  const { currentFile, registerExpandLeftSidebar } = useResources();
  const [treeCollapsed, setTreeCollapsed] = useState(false);

  useEffect(() => {
    registerExpandLeftSidebar(() => setTreeCollapsed(false));
    return () => registerExpandLeftSidebar(null);
  }, [registerExpandLeftSidebar]);

  return (
    <div className="player-page flex h-full w-full flex-col text-white">
      <div className="relative min-h-0 flex-1 overflow-hidden">
        <div
          className="player-stage-wrap h-full min-h-0 will-change-[padding-left]"
          style={{
            paddingLeft: treeCollapsed ? 0 : DIR_WIDTH,
            transition: `padding-left ${PANEL_MS}ms ${PANEL_EASE}`,
          }}
        >
          <section className="player-stage markBorderT flex h-full min-h-0 min-w-0 flex-col items-center justify-between border-white/5 bg-[#071018]/35 backdrop-blur-[2px]">
            <div className="player-stage-inner min-h-0 w-full min-w-0 flex-1 px-2 py-2">
              {currentFile.type &&
                (isVideoFile(currentFile.type) ||
                  isAudioFile(currentFile.type)) && (
                  <VideoContainer
                    showExpandSidebar={treeCollapsed}
                    onExpandSidebar={() => setTreeCollapsed(false)}
                  />
                )}
              {currentFile.type && isImageFile(currentFile.type) && (
                <ImgContainer />
              )}
              {currentFile.type && isDocumentFile(currentFile.type) && (
                <PdfContainer />
              )}
              {(!currentFile.type || !currentFile.name) && <EmptyPlayer />}
            </div>
          </section>
        </div>

        <aside
          aria-hidden={treeCollapsed}
          className="player-chrome-side absolute inset-y-0 left-0 z-40 flex flex-col overflow-visible border-r border-cyan-400/10 bg-[#0a1420]/72 shadow-[8px_0_32px_rgba(0,0,0,0.35)] backdrop-blur-xl will-change-transform"
          style={{
            width: DIR_WIDTH,
            transform: treeCollapsed
              ? "translate3d(calc(-100% - 12px), 0, 0)"
              : "translate3d(0, 0, 0)",
            opacity: treeCollapsed ? 0 : 1,
            pointerEvents: treeCollapsed ? "none" : "auto",
            transition: `transform ${PANEL_MS}ms ${PANEL_EASE}, opacity ${Math.round(PANEL_MS * 0.7)}ms ease`,
          }}
        >
          <HeaderComponent />
          <div className="min-h-0 flex-1 overflow-hidden">
            <DirectoryPanel onCollapse={() => setTreeCollapsed(true)} />
          </div>
          <div className="app-version flex shrink-0 items-center gap-2 border-t border-cyan-400/10 px-2 py-1.5">
            <div className="min-w-0 flex-1">
              <SelectDir />
            </div>
            <span className="shrink-0 select-none font-mono text-[10px] leading-none tracking-wide text-white/30">
              v{__APP_VERSION__}
            </span>
          </div>
        </aside>

        {/* 无播放文件时，收起目录后仍用左上角浮动入口 */}
        <FloatingDirFab
          visible={treeCollapsed && (!currentFile.type || !currentFile.name)}
          onExpand={() => setTreeCollapsed(false)}
        />
      </div>
    </div>
  );
}
