import { ToastContainer } from "react-toastify";
import ErrorBoundary from "@/ErrorBoundary";
import "react-toastify/dist/ReactToastify.css";
import { RouterProvider } from "react-router-dom";
import { router } from "@/router/index";
import { ResourcesProvider } from "./provider/resource-context";
import { GridBackground } from "./components/ui/grid-background";
import { Sparkles } from "./components/ui/sparkles";
import { FloatingParticles } from "./components/ui/floating-particles";
import { AuroraBackground } from "./components/ui/aurora-background";
import AudioKeepAlive from "./components/AudioKeepAlive";

function App() {
  return (
    <ErrorBoundary>
      <ResourcesProvider>
        {/* 你的应用内容 */}
        <div className="relative h-screen w-screen overflow-visible bg-[#05080f] text-[white]">
          {/* 占住 WKWebView 音频会话，避免切走应用后失声 */}
          <AudioKeepAlive />
          {/* 多层次背景效果（单独裁剪，避免挡住 header logo 的 3D 溢出） */}
          <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
            <AuroraBackground className="absolute inset-0" />
            <GridBackground className="absolute inset-0 opacity-35" />
            <FloatingParticles className="absolute inset-0 opacity-80" />
            <Sparkles className="absolute inset-0 opacity-40" />
          </div>
          
          <div className="relative z-10 h-full w-full overflow-visible">
            <ToastContainer
              theme="dark"
              autoClose={3000}
              newestOnTop={false}
              closeOnClick={true}
              rtl={false}
              draggable={false}
              pauseOnHover={false}
            />
            <RouterProvider router={router} />
          </div>
        </div>
      </ResourcesProvider>
    </ErrorBoundary>
  );
}

export default App;
