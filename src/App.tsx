import { useState } from "react";
import { Routes, Route } from "react-router";
import LeftColumn from "./components/LeftColumn";
import MiddleColumn from "./components/MiddleColumn";
import RightColumn from "./components/RightColumn";
import PostDetail from "./components/PostDetail";
import ContactModal from "./components/ContactModal";
import SettingsModal from "./components/SettingsModal";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "./components/ui/dropdown-menu";
import { ThemeProvider, useTheme } from "./contexts/ThemeContext";
import { LanguageProvider, useLanguage } from "./contexts/LanguageContext";
import { trpc } from "@/providers/trpc";
import type { BlogPost } from "../contracts/blog";
import { toBlogPost } from "../contracts/blog";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router";
import Login from "./pages/Login";
import NotFound from "./pages/NotFound";
import Guestbook from "./pages/Guestbook";
import NewPost from "./pages/NewPost";

const menuItemStyle: React.CSSProperties = {
  fontSize: "12px",
  fontFamily: "'Space Mono', monospace",
  color: "var(--text-charcoal)",
  letterSpacing: "0.05em",
  padding: "8px 14px",
  cursor: "pointer",
  outline: "none",
  whiteSpace: "nowrap",
};

function ToggleBar({ onSettingsClick }: { onSettingsClick?: () => void }) {
  const { theme, toggleTheme } = useTheme();
  const { language, toggleLanguage } = useLanguage();
  const { user, isAuthenticated, isLoading, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const menu = {
    zh: { newPost: "写文章", settings: "账户设置", logout: "退出登录" },
    en: { newPost: "New Post", settings: "Account Settings", logout: "Log Out" },
  }[language];

  const hoverIn = (e: React.SyntheticEvent) => {
    (e.currentTarget as HTMLElement).style.color = "var(--accent-teal)";
  };
  const hoverOut = (e: React.SyntheticEvent) => {
    (e.currentTarget as HTMLElement).style.color = "var(--text-charcoal)";
  };

  return (
    <div className="flex items-center gap-4">
      {/* Auth / Settings */}
      {isLoading ? null : isAuthenticated ? (
        /* The username opens a menu. It used to log out on click, which made
           signing out an accident rather than a choice. */
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              style={{
                fontSize: "12px",
                fontFamily: "'Space Mono', monospace",
                color: "var(--text-charcoal)",
                background: "none",
                border: "none",
                padding: 0,
                cursor: "pointer",
                transition: "color 0.2s ease",
                letterSpacing: "0.05em",
              }}
              onMouseEnter={hoverIn}
              onMouseLeave={hoverOut}
            >
              {user?.username || user?.name || "ADMIN"}
            </button>
          </DropdownMenuTrigger>

          <DropdownMenuContent
            align="end"
            sideOffset={8}
            style={{
              background: "var(--bg-warm-white)",
              border: "1px solid var(--border-light)",
              borderRadius: 0,
              padding: "4px 0",
              minWidth: "160px",
              boxShadow: "none",
            }}
          >
            {isAdmin && (
              <DropdownMenuItem
                style={menuItemStyle}
                onMouseEnter={hoverIn}
                onMouseLeave={hoverOut}
                onSelect={() => navigate("/admin/new-post")}
              >
                {menu.newPost}
              </DropdownMenuItem>
            )}
            {isAdmin && onSettingsClick && (
              <DropdownMenuItem
                style={menuItemStyle}
                onMouseEnter={hoverIn}
                onMouseLeave={hoverOut}
                onSelect={onSettingsClick}
              >
                {menu.settings}
              </DropdownMenuItem>
            )}
            <DropdownMenuItem
              style={menuItemStyle}
              onMouseEnter={hoverIn}
              onMouseLeave={hoverOut}
              onSelect={() => logout()}
            >
              {menu.logout}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ) : (
        <button
          onClick={() => navigate("/login")}
          style={{
            fontSize: "12px",
            fontFamily: "'Space Mono', monospace",
            color: "var(--text-charcoal)",
            background: "none",
            border: "none",
            cursor: "pointer",
            transition: "color 0.2s ease",
            letterSpacing: "0.05em",
          }}
          onMouseEnter={(e) => { (e.target as HTMLElement).style.color = "var(--accent-teal)"; }}
          onMouseLeave={(e) => { (e.target as HTMLElement).style.color = "var(--text-charcoal)"; }}
        >
          {language === "zh" ? "登入" : "LOG IN"}
        </button>
      )}

      {/* Language Toggle */}
      <button
        onClick={toggleLanguage}
        style={{
          fontSize: "12px",
          fontFamily: "'Space Mono', monospace",
          color: "var(--text-charcoal)",
          background: "none",
          border: "none",
          cursor: "pointer",
          transition: "color 0.2s ease",
          letterSpacing: "0.05em",
        }}
        onMouseEnter={(e) => { (e.target as HTMLElement).style.color = "var(--accent-teal)"; }}
        onMouseLeave={(e) => { (e.target as HTMLElement).style.color = "var(--text-charcoal)"; }}
      >
        {language === "zh" ? "中 / EN" : "ZH / en"}
      </button>

      {/* Theme Toggle */}
      <button
        onClick={toggleTheme}
        style={{
          fontSize: "12px",
          fontFamily: "'Space Mono', monospace",
          color: "var(--text-charcoal)",
          background: "none",
          border: "none",
          cursor: "pointer",
          transition: "color 0.2s ease",
          letterSpacing: "0.05em",
        }}
        onMouseEnter={(e) => { (e.target as HTMLElement).style.color = "var(--accent-teal)"; }}
        onMouseLeave={(e) => { (e.target as HTMLElement).style.color = "var(--text-charcoal)"; }}
      >
        {theme === "light" ? "DARK" : "LIGHT"}
      </button>
    </div>
  );
}

function HomePage() {
  const [showContact, setShowContact] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const { data: dbPosts, isLoading } = trpc.blog.list.useQuery();
  const posts: BlogPost[] = dbPosts ? dbPosts.map(toBlogPost) : [];

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: "var(--bg-warm-white)" }}>
      <header className="fixed top-0 left-0 right-0 flex items-center justify-between px-6" style={{ height: "40px", zIndex: 50, backgroundColor: "transparent" }}>
        <span style={{ fontSize: "12px", fontWeight: 400, letterSpacing: "0.05em", textTransform: "uppercase", color: "var(--text-charcoal)" }}>
          拾光手记 · MY BLOG
        </span>
        <ToggleBar onSettingsClick={() => setShowSettings(true)} />
      </header>

      <div className="flex" style={{ paddingTop: "40px", height: "100vh" }}>
        <LeftColumn onContactClick={() => setShowContact(true)} />
        {isLoading ? (
          <main className="flex-1 flex items-center justify-center" style={{ borderRight: "1px solid var(--border-light)" }}>
            <p style={{ fontSize: "12px", color: "var(--text-grey)", fontFamily: "'Space Mono', monospace" }}>LOADING...</p>
          </main>
        ) : (
          <MiddleColumn posts={posts} />
        )}
        <RightColumn />
      </div>

      <ContactModal isOpen={showContact} onClose={() => setShowContact(false)} />
      <SettingsModal isOpen={showSettings} onClose={() => setShowSettings(false)} />
    </div>
  );
}

function PostPage() {
  const { data: dbPosts } = trpc.blog.list.useQuery();
  const posts: BlogPost[] = dbPosts ? dbPosts.map(toBlogPost) : [];
  return <PostDetail posts={posts} />;
}

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/post/:id" element={<PostPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/guestbook" element={<Guestbook />} />
          <Route path="/admin/new-post" element={<NewPost />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </LanguageProvider>
    </ThemeProvider>
  );
}
