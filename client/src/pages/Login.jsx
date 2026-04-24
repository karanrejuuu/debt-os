import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Icon = ({ d, size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

export default function Login() {
  const [email, setEmail] = useState("admin@test.com");
  const [password, setPassword] = useState("Admin@123");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const quickRoles = [
    { label: "Admin", email: "admin@test.com", icon: "👤" },
    { label: "Backoffice", email: "backoffice@test.com", icon: "📋" },
    { label: "Team Lead", email: "tl.bajaj@test.com", icon: "👥" },
    { label: "Executive", email: "rahul.kumar@test.com", icon: "📞" }
  ];

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const user = await login(email, password);
      navigate(user.role === "executive" ? "/my-cases" : "/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const quickLogin = async (quickEmail) => {
    setLoading(true);
    setError("");
    try {
      const user = await login(quickEmail, "Admin@123");
      navigate(user.role === "executive" ? "/my-cases" : "/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Quick login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50 flex items-center justify-center px-4">
      <div className="w-full max-w-md space-y-8">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="w-10 h-10 rounded-xl bg-indigo-500 flex items-center justify-center shadow-lg shadow-indigo-200">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
              </svg>
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900">DebtOS</h1>
          <p className="text-sm text-gray-400">Debt Recovery Management System</p>
        </div>

        {/* Quick Login */}
        <div className="space-y-3">
          <p className="text-xs text-gray-400 font-medium uppercase tracking-wide text-center">Quick Login</p>
          <div className="grid grid-cols-2 gap-2">
            {quickRoles.map((role) => (
              <button
                key={role.email}
                type="button"
                onClick={() => quickLogin(role.email)}
                disabled={loading}
                className="p-3 rounded-lg border border-gray-200 bg-white hover:bg-indigo-50 hover:border-indigo-200 text-sm font-medium text-gray-500 hover:text-indigo-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
              >
                <div className="text-lg mb-1">{role.icon}</div>
                <p className="text-xs">{role.label}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Divider */}
        <div className="flex items-center gap-3">
          <div className="flex-1 h-px bg-gray-200" />
          <span className="text-xs text-gray-400">or</span>
          <div className="flex-1 h-px bg-gray-200" />
        </div>

        {/* Manual Login Form */}
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-xs text-gray-500 font-medium mb-2">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-white border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:border-indigo-400 focus:outline-none transition-all shadow-sm"
              placeholder="Enter your email"
              required
            />
          </div>

          <div>
            <label className="block text-xs text-gray-500 font-medium mb-2">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-white border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:border-indigo-400 focus:outline-none transition-all shadow-sm"
              placeholder="Enter your password"
              required
            />
          </div>

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-xs text-red-600">{error}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full px-4 py-2.5 text-sm font-medium bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg flex items-center justify-center gap-2 transition-all shadow-md shadow-indigo-200"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Signing in...
              </>
            ) : (
              <>
                <Icon d="M5 13l4 4L19 7" size={16} />
                Sign in
              </>
            )}
          </button>
        </form>

        {/* Footer */}
        <p className="text-center text-xs text-gray-400">
          Demo credentials are pre-filled for quick access
        </p>
      </div>
    </div>
  );
}