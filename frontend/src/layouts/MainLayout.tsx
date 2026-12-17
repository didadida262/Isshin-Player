// src/layouts/MainLayout.jsx
import { Outlet } from "react-router-dom";

export default function MainLayout() {
  return (
    <div className="relative h-screen w-screen text-white">
      <div className="app-shell-main relative z-10 flex h-full w-full items-stretch">
        <Outlet />
      </div>
    </div>
  );
}
