import { Navigate, Route, Routes, NavLink, useLocation } from "react-router-dom";
import RoleGuard from "./components/RoleGuard";
import { useAuth } from "./context/AuthContext";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import CaseList from "./pages/CaseList";
import CaseDetail from "./pages/CaseDetail";
import UploadPage from "./pages/UploadPage";
import MappingPage from "./pages/MappingPage";
import UsersPage from "./pages/UsersPage";
import ExecutiveCaseList from "./pages/ExecutiveCaseList";

/* ── Icons (inline SVG, no library) ── */
const Icon = ({ d, size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

const icons = {
  dashboard: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6",
  cases: "M3 7a2 2 0 012-2h14a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V7zm0 0l9 6 9-6",
  upload: "M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12",
  mappings: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2",
  users: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z",
  settings: "M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z",
  logout: "M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1",
  chevronRight: "M9 5l7 7-7 7",
};

const navItems = [
  { to: "/dashboard", label: "Dashboard", icon: "dashboard", roles: ["admin", "backoffice", "tl"] },
  { to: "/upload", label: "Upload", icon: "upload", roles: ["admin", "backoffice"] },
  { to: "/mappings", label: "Mappings", icon: "mappings", roles: ["admin", "backoffice"] },
  { to: "/users", label: "Users", icon: "users", roles: ["admin"] },
  { to: "/settings", label: "Settings", icon: "settings", roles: ["admin", "backoffice", "tl"] },
];

/* ── Topbar ── */
function Topbar() {
  const { user, logout } = useAuth();
  const location = useLocation();

  const crumb = navItems.find(n => location.pathname.startsWith(n.to))?.label || "DebtOS";

  return (
    <header className="h-14 border-b border-white/[0.06] bg-[#111111] flex items-center justify-between px-5 shrink-0 z-10">
      <div className="flex items-center gap-2 text-sm text-zinc-400">
        <span className="text-zinc-600">DebtOS</span>
        <Icon d={icons.chevronRight} size={14} />
        <span className="text-zinc-200 font-medium">{crumb}</span>
      </div>
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 bg-white/[0.04] border border-white/[0.08] rounded-lg px-3 py-1.5">
          <div className="w-6 h-6 rounded-full bg-indigo-500/30 border border-indigo-500/50 flex items-center justify-center text-xs font-semibold text-indigo-300">
            {user?.name?.[0]?.toUpperCase() || "U"}
          </div>
          <div className="text-xs">
            <p className="text-zinc-200 font-medium leading-none">{user?.name}</p>
            <p className="text-zinc-500 leading-none mt-0.5 capitalize">{user?.role}</p>
          </div>
        </div>
        <button
          onClick={logout}
          className="flex items-center gap-1.5 text-xs text-zinc-500 hover:text-red-400 px-2 py-1.5 rounded-lg hover:bg-red-500/10 border border-transparent hover:border-red-500/20"
        >
          <Icon d={icons.logout} size={14} />
          <span>Logout</span>
        </button>
      </div>
    </header>
  );
}

/* ── Left Nav ── */
function LeftNav() {
  const { user } = useAuth();
  const visibleItems = navItems.filter(n => n.roles.includes(user?.role));

  return (
    <aside className="w-[200px] shrink-0 bg-[#111111] border-r border-white/[0.06] flex flex-col py-4 gap-1">
      {/* Logo */}
      <div className="px-4 mb-4">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-indigo-500 flex items-center justify-center">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="white">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="white" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <span className="text-sm font-semibold text-white tracking-tight">DebtOS</span>
        </div>
      </div>

      {/* Nav links */}
      <nav className="flex-1 px-2 space-y-0.5">
        {visibleItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                isActive
                  ? "bg-indigo-500/15 text-indigo-300 border-l-2 border-indigo-500 pl-[10px]"
                  : "text-zinc-500 hover:text-zinc-200 hover:bg-white/[0.04] border-l-2 border-transparent pl-[10px]"
              }`
            }
          >
            <Icon d={icons[item.icon]} size={16} />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Bottom user info */}
      <div className="px-4 pt-4 border-t border-white/[0.06]">
        <p className="text-xs text-zinc-600 truncate">{user?.email}</p>
      </div>
    </aside>
  );
}

/* ── Admin/Backoffice/TL Layout ── */
const AdminLayout = ({ children }) => (
  <div className="flex h-screen bg-[#0f0f0f] overflow-hidden">
    <LeftNav />
    <div className="flex-1 flex flex-col min-w-0">
      <Topbar />
      <main className="flex-1 overflow-y-auto p-6">
        {children}
      </main>
    </div>
  </div>
);

/* ── Executive Layout (mobile-first) ── */
const ExecutiveLayout = ({ children }) => {
  const { user, logout } = useAuth();
  return (
    <div className="min-h-screen bg-[#0f0f0f]">
      <header className="sticky top-0 z-10 bg-[#111111] border-b border-white/[0.06] px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-indigo-500 flex items-center justify-center">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
            </svg>
          </div>
          <span className="text-sm font-semibold text-white">DebtOS</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-xs font-medium text-zinc-200">{user?.name}</p>
            <p className="text-xs text-zinc-500">Executive</p>
          </div>
          <button onClick={logout} className="text-zinc-500 hover:text-red-400 p-1.5 rounded-lg hover:bg-red-500/10">
            <Icon d={icons.logout} size={16} />
          </button>
        </div>
      </header>
      <div>{children}</div>
    </div>
  );
};

/* ── Smart Layout wrapper ── */
const Layout = ({ children }) => {
  const { user } = useAuth();
  if (user?.role === "executive") return <ExecutiveLayout>{children}</ExecutiveLayout>;
  return <AdminLayout>{children}</AdminLayout>;
};

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/dashboard" element={<RoleGuard allow={["admin", "backoffice", "tl"]}><Layout><Dashboard /></Layout></RoleGuard>} />
      <Route path="/cases" element={<Navigate to="/dashboard" replace />} />
      <Route path="/cases/:id" element={<Navigate to="/dashboard" replace />} />
      <Route path="/my-cases" element={<RoleGuard allow={["executive"]}><Layout><ExecutiveCaseList /></Layout></RoleGuard>} />
      <Route path="/upload" element={<RoleGuard allow={["admin", "backoffice"]}><Layout><UploadPage /></Layout></RoleGuard>} />
      <Route path="/mappings" element={<RoleGuard allow={["admin", "backoffice"]}><Layout><MappingPage /></Layout></RoleGuard>} />
      <Route path="/users" element={<RoleGuard allow={["admin"]}><Layout><UsersPage /></Layout></RoleGuard>} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
