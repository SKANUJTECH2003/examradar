import {
  Activity,
  BarChart3,
  CalendarDays,
  ChevronRight,
  FileText,
  FolderOpen,
  Layers3,
  LayoutDashboard,
  Menu,
  Moon,
  MoreHorizontal,
  PanelLeftClose,
  PanelLeftOpen,
  Radar,
  Search,
  Settings,
  Sun,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import "./App.css";
export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="brand">
      <div className="brand-mark">
        <Radar size={compact ? 20 : 22} strokeWidth={2.2} />
        <span />
      </div>
      {!compact && (
        <div className="brand-word">
          Exam<span>Radar</span>
        </div>
      )}
    </div>
  );
}

export function ThemeButton() {
  const [dark, setDark] = useState(
    () => localStorage.getItem("examradar-theme") !== "light",
  );
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    localStorage.setItem("examradar-theme", dark ? "dark" : "light");
  }, [dark]);
  return (
    <button
      className="icon-btn"
      onClick={() => setDark((v) => !v)}
      aria-label="Switch theme"
    >
      {dark ? <Sun size={17} /> : <Moon size={17} />}
    </button>
  );
}

const navGroups = [
  {
    title: "WORKSPACE",
    items: [
      ["Overview", "/dashboard", LayoutDashboard],
      ["My Question Papers", "/papers", FolderOpen],
      ["Syllabus Manager", "/syllabus", Layers3],
      ["Run Analysis", "/analyze", Radar],
    ],
  },
  {
    title: "INTELLIGENCE",
    items: [
      ["Exam Intelligence", "/analytics", BarChart3],
      ["Question Explorer", "/questions", Search],
    ],
  },
  {
    title: "PREPARATION",
    items: [
      ["Sprint Planner", "/planner", CalendarDays],
      ["Revision Studio", "/cheatsheet", FileText],
      ["Reports", "/reports", Activity],
    ],
  },
  { title: "PREFERENCES", items: [["Settings", "/settings", Settings]] },
];

export function Shell({
  children,
  name,
  mode,
}: {
  children: ReactNode;
  name: string;
  mode: string;
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        navigate("/questions");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [navigate]);
  const title = String(
    navGroups
      .flatMap((g) => g.items)
      .find((i) => i[1] === location.pathname)?.[0] || "Workspace",
  );
  return (
    <div className={`app-shell ${collapsed ? "collapsed" : ""}`}>
      <aside className={`sidebar ${mobile ? "open" : ""}`}>
        <div className="side-brand">
          <Logo compact={collapsed} />
          <button
            className="collapse-btn"
            aria-label="Toggle navigation"
            onClick={() => setCollapsed((v) => !v)}
          >
            {collapsed ? (
              <PanelLeftOpen size={17} />
            ) : (
              <PanelLeftClose size={17} />
            )}
          </button>
        </div>
        <nav>
          {navGroups.map((g) => (
            <div className="nav-group" key={g.title}>
              <span>{g.title}</span>
              {g.items.map(([label, path, Icon]) => {
                const I = Icon as typeof LayoutDashboard;
                return (
                  <NavLink
                    key={path as string}
                    to={path as string}
                    title={collapsed ? (label as string) : undefined}
                    onClick={() => setMobile(false)}
                  >
                    <I size={17} />
                    <b>{label as string}</b>
                    {path === location.pathname && <i />}
                  </NavLink>
                );
              })}
            </div>
          ))}
        </nav>
        <button
          className="profile"
          onClick={() => {
            setMobile(false);
            navigate("/settings");
          }}
        >
          <div className="avatar">{name.slice(0, 2).toUpperCase()}</div>
          <div>
            <b>{name}</b>
            <span>{mode}</span>
          </div>
          <MoreHorizontal size={16} />
        </button>
      </aside>
      {mobile && (
        <button
          className="mobile-overlay"
          onClick={() => setMobile(false)}
          aria-label="Close menu"
        />
      )}
      <section className="workspace">
        <header className="topbar">
          <button
            className="mobile-menu"
            aria-label="Open navigation"
            onClick={() => setMobile(true)}
          >
            <Menu size={20} />
          </button>
          <div className="breadcrumbs">
            <span>Workspace</span>
            <ChevronRight size={13} />
            <b>{title}</b>
          </div>
          <div className="top-actions">
            <div className="global-search">
              <Search size={16} />
              <input
                placeholder="Search questions..."
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    navigate(
                      "/questions?q=" +
                        encodeURIComponent(e.currentTarget.value),
                    );
                  }
                }}
              />
              <kbd>⌘ K</kbd>
            </div>
            <ThemeButton />
            <button
              className="demo-badge"
              onClick={() => navigate("/settings")}
            >
              {mode}
            </button>
          </div>
        </header>
        <div className="workspace-content">{children}</div>
      </section>
    </div>
  );
}
