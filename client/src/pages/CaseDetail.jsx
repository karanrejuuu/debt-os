import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getCaseById, updateCaseStatus } from "../api/cases";
import CaseSlideOver from "../components/CaseSlideOver";
import StatusBadge from "../components/StatusBadge";

const Icon = ({ d, size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

function formatDate(str) {
  if (!str) return "—";
  return new Date(str).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

function formatCurrency(val) {
  if (!val && val !== 0) return "—";
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(val);
}

export default function CaseDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [payload, setPayload] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await getCaseById(id);
      setPayload(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-3 border-white/20 border-t-indigo-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (!payload) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-3">
        <Icon d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" size={32} />
        <p className="text-zinc-600 text-sm">Failed to load case</p>
        <button
          onClick={() => navigate("/dashboard")}
          className="text-xs text-indigo-400 hover:text-indigo-300"
        >
          Go back to dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-white">{payload.case.customer_name}</h1>
          <p className="text-sm text-zinc-600 mt-1 font-mono">{payload.case.loan_account_number}</p>
        </div>
        <button
          onClick={() => navigate(-1)}
          className="text-zinc-500 hover:text-white p-1.5 rounded-lg hover:bg-white/[0.06]"
        >
          <Icon d="M6 18L18 6M6 6l12 12" size={20} />
        </button>
      </div>

      {/* Status Section */}
      <div className="bg-white/[0.04] border border-white/[0.08] rounded-xl p-6 flex items-center justify-between">
        <div>
          <p className="text-xs text-zinc-600 font-medium uppercase tracking-wide mb-2">Status</p>
          <StatusBadge status={payload.case.current_status || "uncontacted"} />
        </div>
        <div className="text-right">
          <p className="text-xs text-zinc-600 font-medium uppercase tracking-wide mb-2">Last Updated</p>
          <p className="text-sm text-white">{formatDate(payload.case.status_date)}</p>
        </div>
      </div>

      {/* Case Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div>
            <p className="text-xs text-zinc-600 font-medium mb-1">Company</p>
            <p className="text-base text-white font-medium">{payload.case.company_name || "—"}</p>
          </div>
          <div>
            <p className="text-xs text-zinc-600 font-medium mb-1">Team</p>
            <p className="text-base text-white font-medium">{payload.case.team_name || "—"}</p>
          </div>
          <div>
            <p className="text-xs text-zinc-600 font-medium mb-1">Allocated On</p>
            <p className="text-base text-white font-medium">{formatDate(payload.case.allocation_date)}</p>
          </div>
          <div>
            <p className="text-xs text-zinc-600 font-medium mb-1">Product</p>
            <p className="text-base text-white font-medium">{payload.case.product_type || "—"}</p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <p className="text-xs text-zinc-600 font-medium mb-1">Amount Due</p>
            <p className="text-2xl text-white font-bold">{formatCurrency(payload.case.amount_due)}</p>
          </div>
          <div>
            <p className="text-xs text-zinc-600 font-medium mb-1">DPD (Days Past Due)</p>
            <p className="text-base text-white font-medium">{payload.case.dpd ?? "—"}</p>
          </div>
          <div>
            <p className="text-xs text-zinc-600 font-medium mb-1">Phone</p>
            <p className="text-base text-white font-medium">{payload.case.phone || "—"}</p>
          </div>
        </div>
      </div>

      {/* Address */}
      {payload.case.address && (
        <div className="bg-white/[0.04] border border-white/[0.08] rounded-xl p-4">
          <p className="text-xs text-zinc-600 font-medium mb-2">Address</p>
          <p className="text-sm text-white">{payload.case.address}</p>
        </div>
      )}

      {/* Assigned Executive */}
      <div className="bg-white/[0.04] border border-white/[0.08] rounded-xl p-4">
        <p className="text-xs text-zinc-600 font-medium mb-2 uppercase tracking-wide">Assigned Executive</p>
        <p className="text-base text-white font-medium">{payload.case.assigned_executive_name || <span className="text-zinc-600 italic">Unassigned</span>}</p>
      </div>

      {/* Status History */}
      <div>
        <h2 className="text-lg font-semibold text-white mb-4">Status History</h2>
        {payload.logs?.length === 0 ? (
          <p className="text-sm text-zinc-600 italic">No status updates yet.</p>
        ) : (
          <div className="bg-white/[0.04] border border-white/[0.08] rounded-xl p-6 space-y-4">
            {(payload.logs || []).map((log, i) => (
              <div key={log.id} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div className="w-3 h-3 rounded-full bg-indigo-500 shrink-0" />
                  {i < payload.logs.length - 1 && (
                    <div className="w-px h-12 bg-white/[0.06] my-2" />
                  )}
                </div>
                <div className="pb-4 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <StatusBadge status={log.new_status} />
                    <span className="text-xs text-zinc-600">{formatDate(log.created_at)}</span>
                  </div>
                  <p className="text-xs text-zinc-500 mt-1">by {log.updated_by_name}</p>
                  {log.notes && <p className="text-xs text-zinc-400 mt-1 italic">"{log.notes}"</p>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}