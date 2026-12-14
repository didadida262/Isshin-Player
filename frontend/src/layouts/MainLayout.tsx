// src/layouts/MainLayout.jsx
import { Outlet } from "react-router-dom";
import HeaderComponent from "@/components/HeaderComponent";
export default function MainLayout() {
  return (
    <div className="relative h-screen w-screen text-white">
      <div className="w-full h-full flex flex-col justify-between items-center">
        <div className="app-header relative z-30 w-full shrink-0 overflow-visible">
          <HeaderComponent />
        </div>
        <div className="app-shell-main relative z-10 w-full min-h-0 flex-1 flex justify-between items-center">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
