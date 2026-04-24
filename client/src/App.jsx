import { Navigate, Route, Routes, NavLink, useLocation } from "react-router-dom";
import RoleGuard from "./components/RoleGuard";
import { useAuth } from "./context/AuthContext";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import UploadPage from "./pages/UploadPage";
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
  upload: "M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12",
  users: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z",
  logout: "M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1",
  chevronRight: "M9 5l7 7-7 7",
};

const navItems = [
  { to: "/dashboard", label: "Dashboard", icon: "dashboard", roles: ["admin", "backoffice", "tl"] },
  { to: "/upload", label: "Upload", icon: "upload", roles: ["admin", "backoffice"] },
  { to: "/users", label: "Users", icon: "users", roles: ["admin"] },
];

/* ── Topbar ── */
function Topbar() {
  const { user, logout } = useAuth();
  const location = useLocation();

  const crumb = navItems.find(n => location.pathname.startsWith(n.to))?.label || "DebtOS";

  return (
    <header className="h-14 border-b border-gray-200 bg-white flex items-center justify-between px-5 shrink-0 z-10 shadow-sm">
      <div className="flex items-center gap-2 text-sm text-gray-400">
        <span className="text-gray-400">DebtOS</span>
        <Icon d={icons.chevronRight} size={14} />
        <span className="text-gray-800 font-medium">{crumb}</span>
      </div>
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5">
          <div className="w-6 h-6 rounded-full bg-indigo-100 border border-indigo-200 flex items-center justify-center text-xs font-semibold text-indigo-600">
            {user?.name?.[0]?.toUpperCase() || "U"}
          </div>
          <div className="text-xs">
            <p className="text-gray-800 font-medium leading-none">{user?.name}</p>
            <p className="text-gray-400 leading-none mt-0.5 capitalize">{user?.role}</p>
          </div>
        </div>
        <button
          onClick={logout}
          className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-red-500 px-2 py-1.5 rounded-lg hover:bg-red-50 border border-transparent hover:border-red-200"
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
    <aside className="w-[200px] shrink-0 bg-white border-r border-gray-200 flex flex-col py-4 gap-1">
      {/* Logo */}
      <div className="px-4 mb-4">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-indigo-500 flex items-center justify-center">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="white">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="white" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <span className="text-sm font-semibold text-gray-900 tracking-tight">DebtOS</span>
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
                  ? "bg-indigo-50 text-indigo-600 border-l-2 border-indigo-500 pl-[10px]"
                  : "text-gray-500 hover:text-gray-800 hover:bg-gray-50 border-l-2 border-transparent pl-[10px]"
              }`
            }
          >
            <Icon d={icons[item.icon]} size={16} />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Bottom user info */}
      <div className="px-4 pt-4 border-t border-gray-200">
        <p className="text-xs text-gray-400 truncate">{user?.email}</p>
      </div>
    </aside>
  );
}

/* ── Admin/Backoffice/TL Layout ── */
const AdminLayout = ({ children }) => (
  <div className="flex h-screen bg-gray-50 overflow-hidden">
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
    <div className="min-h-screen bg-gray-50">
      <header className="sticky top-0 z-10 bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-indigo-500 flex items-center justify-center">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
            </svg>
          </div>
          <span className="text-sm font-semibold text-gray-900">DebtOS</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-xs font-medium text-gray-800">{user?.name}</p>
            <p className="text-xs text-gray-400">Executive</p>
          </div>
          <button onClick={logout} className="text-gray-400 hover:text-red-500 p-1.5 rounded-lg hover:bg-red-50">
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
      <Route path="/users" element={<RoleGuard allow={["admin"]}><Layout><UsersPage /></Layout></RoleGuard>} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
