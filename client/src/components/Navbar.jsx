import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  return (
    <header className="bg-white border-b p-3 flex items-center justify-between">
      <h1 className="font-semibold">Debt Recovery Case Management</h1>
      <div className="flex items-center gap-3">
        <span className="text-sm">{user?.role}</span>
        <button className="px-3 py-1 bg-slate-900 text-white rounded" onClick={logout}>Logout</button>
      </div>
    </header>
  );
}