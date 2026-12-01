import { lazy, Suspense, useEffect, useState } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router";

import HomePage from "./pages/HomePage.jsx";
import FriendsPage from "./pages/FriendsPage.jsx";
import LandingPage from "./pages/LandingPage.jsx";
import SignupPage from "./pages/SignupPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import OnboardingPage from "./pages/OnboardingPage.jsx";
import NotificationsPage from "./pages/NotificationsPage.jsx";
import PageLoader from "./components/PageLoader.jsx";
import useAuthUser from "./hooks/useAuthUser.js";
import Layout from "./components/Layout.jsx";

import { Toaster } from "react-hot-toast";
import useStreamChatSession from "./hooks/useStreamChatSession.js";
import { DEFAULT_THEME, THEME_OPTIONS } from "./lib/themes.js";

const PAGE_TITLES = {
  "/": "BaatCheet | Real-Time Chat and Video Calls",
  "/login": "Sign in | BaatCheet",
  "/signup": "Create your account | BaatCheet",
  "/onboarding": "Set up your profile | BaatCheet",
  "/friends": "Your friends | BaatCheet",
  "/notifications": "Notifications | BaatCheet",
};

const ChatPage = lazy(() => import("./pages/ChatPage.jsx"));
const CallPage = lazy(() => import("./pages/CallPage.jsx"));

const App = () => {
  const { pathname } = useLocation();
  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem("baatcheet-theme");
    return THEME_OPTIONS.some((option) => option.name === savedTheme) ? savedTheme : DEFAULT_THEME;
  });
  const { isLoading, authUser } = useAuthUser();
  const streamSession = useStreamChatSession(authUser?.isOnboarded ? authUser : null);

  useEffect(() => {
    document.title = PAGE_TITLES[pathname] || (
      pathname.startsWith("/chat/")
        ? "Chat | BaatCheet"
        : pathname.startsWith("/call/")
          ? "Video call | BaatCheet"
          : "BaatCheet"
    );

    const robotsMeta = document.querySelector('meta[name="robots"]');
    robotsMeta?.setAttribute("content", pathname === "/" ? "index,follow" : "noindex,follow");
  }, [pathname]);

  const handleThemeChange = (nextTheme) => {
    localStorage.setItem("baatcheet-theme", nextTheme);
    setTheme(nextTheme);
  };

  const isAuthenticated = Boolean(authUser);
  const isOnboarded = authUser?.isOnboarded;
  if (isLoading) return <div data-theme={theme}><PageLoader /></div>;

  return (
    <div className="min-h-[100dvh]" data-theme={theme}>
      <Routes>
        <Route path="/" element={isAuthenticated && isOnboarded ? (
          <Layout showSidebar theme={theme} onThemeChange={handleThemeChange} unreadByUser={streamSession.unreadByUser} unreadCount={Object.values(streamSession.unreadByUser).reduce((sum, count) => sum + count, 0)}>
            <HomePage />
          </Layout>
        ) : !isAuthenticated ? <LandingPage /> : <Navigate to="/onboarding" />} />
        <Route path="/friends" element={isAuthenticated && isOnboarded ? (
          <Layout showSidebar theme={theme} onThemeChange={handleThemeChange} unreadByUser={streamSession.unreadByUser} unreadCount={Object.values(streamSession.unreadByUser).reduce((sum, count) => sum + count, 0)}>
            <FriendsPage unreadByUser={streamSession.unreadByUser} />
          </Layout>
        ) : <Navigate to={!isAuthenticated ? "/login" : "/onboarding"} />} />
        <Route path="/signup" element={!isAuthenticated ? (
          <div data-theme={DEFAULT_THEME}><SignupPage /></div>
        ) : <Navigate to="/" />} />
        <Route path="/login" element={!isAuthenticated ? (
          <div data-theme={DEFAULT_THEME}><LoginPage /></div>
        ) : <Navigate to={
          isOnboarded ? "/" : "/onboarding"
        } />} />
        <Route path="/onboarding" element={isAuthenticated ? (
          isOnboarded ? <Navigate to="/" /> : (
            <div data-theme={DEFAULT_THEME}><OnboardingPage /></div>
          )
        ) : <Navigate to="/login" />} />
        <Route path="/notifications" element={isAuthenticated && isOnboarded ? (
          <Layout showSidebar theme={theme} onThemeChange={handleThemeChange} unreadByUser={streamSession.unreadByUser} unreadCount={Object.values(streamSession.unreadByUser).reduce((sum, count) => sum + count, 0)}>
            <NotificationsPage />
          </Layout>
        ) : <Navigate to={!isAuthenticated ? "/login" : "/onboarding"} />} />
        <Route path="/chat/:id" element={isAuthenticated && isOnboarded ? (
          <Suspense fallback={<PageLoader />}>
            <Layout theme={theme} onThemeChange={handleThemeChange} unreadByUser={streamSession.unreadByUser} unreadCount={Object.values(streamSession.unreadByUser).reduce((sum, count) => sum + count, 0)}>
              <ChatPage
                chatClient={streamSession.client}
                streamError={streamSession.error}
                isStreamLoading={streamSession.isLoading}
                onRetryStream={streamSession.retry}
                theme={theme}
              />
            </Layout>
          </Suspense>
        ) : <Navigate to={!isAuthenticated ? "/login" : "/onboarding"} />} />
        <Route path="/call/:id" element={isAuthenticated && isOnboarded ? (
          <Suspense fallback={<PageLoader />}><CallPage /></Suspense>
        ) : <Navigate to={!isAuthenticated ? "/login" : "/onboarding"} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <Toaster />
    </div>
  );
};

export default App;