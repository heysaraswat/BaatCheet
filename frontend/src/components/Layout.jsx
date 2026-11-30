import Navbar from "./Navbar.jsx";
import Sidebar from "./Sidebar.jsx";

const Layout = ({ children, showSidebar = false, theme, onThemeChange, unreadByUser = {}, unreadCount = 0 }) => (
  <div className="min-h-screen">
    <div className="flex min-h-screen">
      {showSidebar && <Sidebar />}
      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar theme={theme} onThemeChange={onThemeChange} unreadByUser={unreadByUser} unreadCount={unreadCount} />
        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  </div>
);

export default Layout;
