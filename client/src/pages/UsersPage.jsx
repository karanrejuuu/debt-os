import { useEffect, useState } from "react";
import { createUser, getUsers } from "../api/users";

const Icon = ({ d, size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

const roleColors = {
  admin: "bg-red-100 text-red-700",
  backoffice: "bg-purple-100 text-purple-700",
  tl: "bg-blue-100 text-blue-700",
  executive: "bg-green-100 text-green-700",
};

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "executive", team_id: "", company_id: "" });

  const load = async () => {
    setLoading(true);
    try {
      const res = await getUsers();
      setUsers(res.data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const submit = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      await createUser(form);
      setForm({ name: "", email: "", password: "", role: "executive", team_id: "", company_id: "" });
      load();
    } catch (e) {
      console.error(e);
      alert("Failed to create user");
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold text-white">Users & Permissions</h1>
        <p className="text-sm text-zinc-600 mt-1">Manage team members and their access levels</p>
      </div>

      {/* Add User Form */}
      <div className="bg-white/[0.04] border border-white/[0.08] rounded-xl p-6">
        <h2 className="text-lg font-semibold text-white mb-4">Add New User</h2>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-zinc-600 font-medium mb-1.5">Full Name</label>
              <input
                type="text"
                placeholder="John Doe"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full bg-[#1a1a1a] border border-white/[0.08] rounded-lg px-3 py-2 text-sm text-white placeholder-zinc-600 focus:border-indigo-500/50"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-600 font-medium mb-1.5">Email</label>
              <input
                type="email"
                placeholder="john@example.com"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full bg-[#1a1a1a] border border-white/[0.08] rounded-lg px-3 py-2 text-sm text-white placeholder-zinc-600 focus:border-indigo-500/50"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-600 font-medium mb-1.5">Password</label>
              <input
                type="password"
                placeholder="••••••••"
                required
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full bg-[#1a1a1a] border border-white/[0.08] rounded-lg px-3 py-2 text-sm text-white placeholder-zinc-600 focus:border-indigo-500/50"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-600 font-medium mb-1.5">Role</label>
              <select
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                className="w-full bg-[#1a1a1a] border border-white/[0.08] rounded-lg px-3 py-2 text-sm text-white focus:border-indigo-500/50"
              >
                <option value="admin">Admin</option>
                <option value="backoffice">Backoffice</option>
                <option value="tl">Team Lead</option>
                <option value="executive">Executive</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-zinc-600 font-medium mb-1.5">Team ID (Optional)</label>
              <input
                type="text"
                placeholder="Team ID"
                value={form.team_id}
                onChange={(e) => setForm({ ...form, team_id: e.target.value || "" })}
                className="w-full bg-[#1a1a1a] border border-white/[0.08] rounded-lg px-3 py-2 text-sm text-white placeholder-zinc-600 focus:border-indigo-500/50"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-600 font-medium mb-1.5">Company ID (Optional)</label>
              <input
                type="text"
                placeholder="Company ID"
                value={form.company_id}
                onChange={(e) => setForm({ ...form, company_id: e.target.value || "" })}
                className="w-full bg-[#1a1a1a] border border-white/[0.08] rounded-lg px-3 py-2 text-sm text-white placeholder-zinc-600 focus:border-indigo-500/50"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={creating}
            className="w-full px-6 py-2.5 text-sm font-medium bg-indigo-500 hover:bg-indigo-600 disabled:opacity-40 text-white rounded-lg flex items-center justify-center gap-2"
          >
            {creating ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Creating...
              </>
            ) : (
              <>
                <Icon d="M12 4v16m8-8H4" size={18} />
                Create User
              </>
            )}
          </button>
        </form>
      </div>

      {/* Users Table */}
      <div>
        <h2 className="text-lg font-semibold text-white mb-4">Team Members</h2>
        <div className="bg-[#111111] border border-white/[0.06] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="sticky top-0 z-10">
                <tr className="bg-[#0f0f0f] border-b border-white/[0.06]">
                  <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500">Name</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500">Email</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500">Role</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500">Team</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500">Company</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04]">
                {loading ? (
                  [...Array(5)].map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td className="px-4 py-3"><div className="h-4 bg-white/[0.06] rounded w-32" /></td>
                      <td className="px-4 py-3"><div className="h-4 bg-white/[0.06] rounded w-40" /></td>
                      <td className="px-4 py-3"><div className="h-4 bg-white/[0.06] rounded w-20" /></td>
                      <td className="px-4 py-3"><div className="h-4 bg-white/[0.06] rounded w-16" /></td>
                      <td className="px-4 py-3"><div className="h-4 bg-white/[0.06] rounded w-16" /></td>
                    </tr>
                  ))
                ) : users.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-12 text-center">
                      <p className="text-zinc-600 text-sm">No users yet. Create one to get started.</p>
                    </td>
                  </tr>
                ) : (
                  users.map((u) => (
                    <tr key={u.id} className="hover:bg-white/[0.02]">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-xs font-semibold text-indigo-400">
                            {u.name?.[0]?.toUpperCase() || "U"}
                          </div>
                          <p className="text-sm text-white font-medium">{u.name}</p>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-sm text-zinc-400">{u.email}</p>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${roleColors[u.role] || roleColors.executive}`}>
                          {u.role.replace(/\b\w/g, c => c.toUpperCase())}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-sm text-zinc-600">{u.team_id || "—"}</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-sm text-zinc-600">{u.company_id || "—"}</p>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}