import { useEffect } from "react";
import { useLocation } from "react-router";
import Navbar from "./Navbar.jsx";
import Sidebar from "./Sidebar.jsx";

const Layout = ({ children, showSidebar = false, theme, onThemeChange, unreadByUser = {}, unreadCount = 0 }) => {
  const { pathname } = useLocation();
  const isChatPage = pathname.startsWith("/chat/");

  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return undefined;
    let pendingFrame = 0;

    const updateViewportHeight = () => {
      pendingFrame = 0;
      if (window.matchMedia("(max-width: 640px)").matches) {
        const height = `${viewport.height}px`;
        if (document.documentElement.style.getPropertyValue("--app-viewport-height") !== height) {
          document.documentElement.style.setProperty("--app-viewport-height", height);
        }
      } else {
        document.documentElement.style.removeProperty("--app-viewport-height");
      }
    };
    const scheduleViewportUpdate = () => {
      if (pendingFrame) return;
      pendingFrame = window.requestAnimationFrame(updateViewportHeight);
    };

    scheduleViewportUpdate();
    viewport.addEventListener("resize", scheduleViewportUpdate);
    window.addEventListener("resize", scheduleViewportUpdate);
    return () => {
      viewport.removeEventListener("resize", scheduleViewportUpdate);
      window.removeEventListener("resize", scheduleViewportUpdate);
      if (pendingFrame) window.cancelAnimationFrame(pendingFrame);
      document.documentElement.style.removeProperty("--app-viewport-height");
    };
  }, []);

  return (
    <div className="min-h-0 overflow-hidden" style={{ height: "var(--app-viewport-height, 100dvh)" }}>
      <div className="flex h-full min-h-0">
        {showSidebar && <Sidebar />}
        <div className="flex min-w-0 flex-1 flex-col">
          <Navbar theme={theme} onThemeChange={onThemeChange} unreadByUser={unreadByUser} unreadCount={unreadCount} />
          <main className={`min-h-0 flex-1 ${isChatPage ? "overflow-hidden overscroll-none" : "overflow-y-auto"}`}>
            {children}
          </main>
        </div>
      </div>
    </div>
  );
};

export default Layout;
