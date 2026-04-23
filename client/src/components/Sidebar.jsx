import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const links = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/upload", label: "Upload" },
  { to: "/mappings", label: "Mappings" },
  { to: "/users", label: "Users" }
];

export default function Sidebar() {
  const { user } = useAuth();
  return (
    <aside className="w-56 bg-slate-900 text-white min-h-screen p-4 space-y-3">
      <h2 className="font-semibold">Debt Recovery</h2>
      {links.map((l) => (
        <Link className="block text-sm" key={l.to} to={l.to}>{l.label}</Link>
      ))}
      <p className="text-xs text-slate-300 pt-4">{user?.name}</p>
    </aside>
  );
}