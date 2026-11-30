import { useEffect } from "react";
import Navbar from "./Navbar.jsx";
import Sidebar from "./Sidebar.jsx";

const Layout = ({ children, showSidebar = false, theme, onThemeChange, unreadByUser = {}, unreadCount = 0 }) => {
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return undefined;

    const updateViewportHeight = () => {
      if (window.matchMedia("(max-width: 640px)").matches) {
        document.documentElement.style.setProperty("--app-viewport-height", `${viewport.height}px`);
      } else {
        document.documentElement.style.removeProperty("--app-viewport-height");
      }
    };

    updateViewportHeight();
    viewport.addEventListener("resize", updateViewportHeight);
    window.addEventListener("resize", updateViewportHeight);
    return () => {
      viewport.removeEventListener("resize", updateViewportHeight);
      window.removeEventListener("resize", updateViewportHeight);
      document.documentElement.style.removeProperty("--app-viewport-height");
    };
  }, []);

  return (
    <div className="min-h-0 overflow-hidden" style={{ height: "var(--app-viewport-height, 100dvh)" }}>
      <div className="flex h-full min-h-0">
        {showSidebar && <Sidebar />}
        <div className="flex min-w-0 flex-1 flex-col">
          <Navbar theme={theme} onThemeChange={onThemeChange} unreadByUser={unreadByUser} unreadCount={unreadCount} />
          <main className="min-h-0 flex-1 overflow-y-auto">{children}</main>
        </div>
      </div>
    </div>
  );
};

export default Layout;
