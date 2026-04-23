import { useEffect, useState } from "react";
import { getCaseById, updateCaseStatus, assignCase } from "../api/cases";
import { getExecutives } from "../api/users";
import StatusBadge from "./StatusBadge";

const Icon = ({ d, size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

const STATUS_OPTIONS = ["ptp", "paid", "rtp", "not_reachable", "dispute", "other"];

function formatDate(str) {
  if (!str) return "—";
  return new Date(str).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

function formatCurrency(val) {
  if (!val && val !== 0) return "—";
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(val);
}

export default function CaseSlideOver({ caseId, onClose, onUpdated }) {
  const [payload, setPayload] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showStatusForm, setShowStatusForm] = useState(false);
  const [statusForm, setStatusForm] = useState({ status: "ptp", date: "", amount: "", notes: "" });
  const [submitting, setSubmitting] = useState(false);
  const [executives, setExecutives] = useState([]);
  const [assignTo, setAssignTo] = useState("");
  const [assigning, setAssigning] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await getCaseById(caseId);
      setPayload(res.data);
      setAssignTo(res.data.case.assigned_to || "");
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (caseId) {
      load();
      getExecutives().then(r => setExecutives(r.data || [])).catch(() => {});
    }
  }, [caseId]);

  const handleStatusSubmit = async () => {
    setSubmitting(true);
    try {
      await updateCaseStatus(caseId, statusForm);
      setShowStatusForm(false);
      setStatusForm({ status: "ptp", date: "", amount: "", notes: "" });
      await load();
      onUpdated?.();
    } catch (e) {
      console.error(e);
    } finally {
      setSubmitting(false);
    }
  };

  const handleAssign = async () => {
    if (!assignTo) return;
    setAssigning(true);
    try {
      await assignCase(caseId, assignTo);
      await load();
      onUpdated?.();
    } catch (e) {
      console.error(e);
    } finally {
      setAssigning(false);
    }
  };

  const requiresDateAmount = ["ptp", "paid"].includes(statusForm.status);

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
        onClick={onClose}
      />

      {/* Panel */}
      <div className="fixed right-0 top-0 h-full w-full max-w-[520px] bg-[#111111] border-l border-white/[0.08] z-50 flex flex-col slide-over-enter">
        {/* Header */}
        <div className="flex items-start justify-between p-5 border-b border-white/[0.06]">
          {loading ? (
            <div className="space-y-2">
              <div className="h-5 w-48 bg-white/[0.06] rounded animate-pulse" />
              <div className="h-4 w-32 bg-white/[0.04] rounded animate-pulse" />
            </div>
          ) : (
            <div>
              <h2 className="text-base font-semibold text-white">{payload?.case?.customer_name}</h2>
              <p className="text-xs text-zinc-500 mt-0.5 font-mono">{payload?.case?.loan_account_number}</p>
            </div>
          )}
          <button
            onClick={onClose}
            className="text-zinc-500 hover:text-zinc-200 p-1.5 rounded-lg hover:bg-white/[0.06] ml-4 shrink-0"
          >
            <Icon d="M6 18L18 6M6 6l12 12" size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="p-5 space-y-3">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-4 bg-white/[0.04] rounded animate-pulse" style={{ width: `${60 + i * 5}%` }} />
              ))}
            </div>
          ) : payload ? (
            <div className="p-5 space-y-6">
              {/* Status + last updated */}
              <div className="flex items-center justify-between">
                <StatusBadge status={payload.case.current_status || "uncontacted"} />
                <span className="text-xs text-zinc-600">{formatDate(payload.case.status_date)}</span>
              </div>

              {/* Case fields grid */}
              <div className="grid grid-cols-2 gap-x-6 gap-y-4">
                {[
                  { label: "Company", value: payload.case.company_name },
                  { label: "Team", value: payload.case.team_name || "—" },
                  { label: "Amount Due", value: formatCurrency(payload.case.amount_due) },
                  { label: "Allocation Date", value: formatDate(payload.case.allocation_date) },
                  { label: "Phone", value: payload.case.phone || "—" },
                  { label: "Address", value: payload.case.address || "—" },
                  { label: "Product", value: payload.case.product_type || "—" },
                  { label: "DPD", value: payload.case.dpd ?? "—" },
                ].map(({ label, value }) => (
                  <div key={label}>
                    <p className="text-xs text-zinc-600 mb-0.5">{label}</p>
                    <p className="text-sm text-zinc-200 font-medium">{value}</p>
                  </div>
                ))}
              </div>

              {/* Assigned executive */}
              <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-4 space-y-3">
                <p className="text-xs font-medium text-zinc-400 uppercase tracking-wider">Assigned Executive</p>
                <p className="text-sm text-zinc-200">{payload.case.assigned_executive_name || <span className="text-zinc-600 italic">Unassigned</span>}</p>
                <div className="flex gap-2">
                  <select
                    value={assignTo}
                    onChange={e => setAssignTo(e.target.value)}
                    className="flex-1 bg-[#1a1a1a] border border-white/[0.08] rounded-lg px-3 py-2 text-sm text-zinc-200 focus:border-indigo-500/50"
                  >
                    <option value="">Select executive…</option>
                    {executives.map(ex => (
                      <option key={ex.id} value={ex.id}>{ex.name}</option>
                    ))}
                  </select>
                  <button
                    onClick={handleAssign}
                    disabled={assigning || !assignTo}
                    className="px-4 py-2 bg-indigo-500 hover:bg-indigo-600 disabled:opacity-40 text-white text-sm font-medium rounded-lg"
                  >
                    {assigning ? "…" : "Assign"}
                  </button>
                </div>
              </div>

              {/* Update Status */}
              <div className="space-y-3">
                <button
                  onClick={() => setShowStatusForm(v => !v)}
                  className="w-full flex items-center justify-between px-4 py-2.5 bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 text-sm font-medium rounded-xl"
                >
                  <span>Update Status</span>
                  <Icon d={showStatusForm ? "M5 15l7-7 7 7" : "M19 9l-7 7-7-7"} size={14} />
                </button>

                {showStatusForm && (
                  <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-4 space-y-3">
                    <select
                      value={statusForm.status}
                      onChange={e => setStatusForm(f => ({ ...f, status: e.target.value }))}
                      className="w-full bg-[#1a1a1a] border border-white/[0.08] rounded-lg px-3 py-2 text-sm text-zinc-200 focus:border-indigo-500/50"
                    >
                      {STATUS_OPTIONS.map(s => (
                        <option key={s} value={s}>{s.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase())}</option>
                      ))}
                    </select>

                    {requiresDateAmount ? (
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-xs text-zinc-500 mb-1 block">Date</label>
                          <input
                            type="date"
                            value={statusForm.date}
                            onChange={e => setStatusForm(f => ({ ...f, date: e.target.value }))}
                            className="w-full bg-[#1a1a1a] border border-white/[0.08] rounded-lg px-3 py-2 text-sm text-zinc-200 focus:border-indigo-500/50"
                          />
                        </div>
                        <div>
                          <label className="text-xs text-zinc-500 mb-1 block">Amount (₹)</label>
                          <input
                            type="number"
                            placeholder="0"
                            value={statusForm.amount}
                            onChange={e => setStatusForm(f => ({ ...f, amount: e.target.value }))}
                            className="w-full bg-[#1a1a1a] border border-white/[0.08] rounded-lg px-3 py-2 text-sm text-zinc-200 focus:border-indigo-500/50"
                          />
                        </div>
                      </div>
                    ) : (
                      <textarea
                        rows={3}
                        placeholder="Notes…"
                        value={statusForm.notes}
                        onChange={e => setStatusForm(f => ({ ...f, notes: e.target.value }))}
                        className="w-full bg-[#1a1a1a] border border-white/[0.08] rounded-lg px-3 py-2 text-sm text-zinc-200 focus:border-indigo-500/50 resize-none"
                      />
                    )}

                    <div className="flex gap-2 justify-end">
                      <button
                        onClick={() => setShowStatusForm(false)}
                        className="px-4 py-2 text-sm text-zinc-400 hover:text-zinc-200 border border-white/[0.08] rounded-lg hover:bg-white/[0.04]"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleStatusSubmit}
                        disabled={submitting}
                        className="px-4 py-2 text-sm font-medium bg-indigo-500 hover:bg-indigo-600 disabled:opacity-40 text-white rounded-lg"
                      >
                        {submitting ? "Saving…" : "Save Status"}
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Status History */}
              <div>
                <p className="text-xs font-medium text-zinc-400 uppercase tracking-wider mb-3">Status History</p>
                {payload.logs?.length === 0 ? (
                  <p className="text-sm text-zinc-600 italic">No history yet.</p>
                ) : (
                  <div className="space-y-0">
                    {(payload.logs || []).map((log, i) => (
                      <div key={log.id} className="flex gap-3">
                        {/* Timeline line */}
                        <div className="flex flex-col items-center">
                          <div className="w-2 h-2 rounded-full bg-indigo-500 mt-1 shrink-0" />
                          {i < payload.logs.length - 1 && (
                            <div className="w-px flex-1 bg-white/[0.06] my-1" />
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
          ) : (
            <div className="p-5 text-zinc-500 text-sm">Failed to load case.</div>
          )}
        </div>
      </div>
    </>
  );
}
