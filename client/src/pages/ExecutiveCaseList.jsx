import { useEffect, useState } from "react";
import { getCases, updateCaseStatus } from "../api/cases";
import StatusBadge from "../components/StatusBadge";
import CaseStatusModal from "../components/CaseStatusModal";

const Icon = ({ d, size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

function formatCurrency(val) {
  if (!val && val !== 0) return "—";
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(val);
}

function formatDate(str) {
  if (!str) return "—";
  return new Date(str).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

const statusColors = {
  ptp: "border-l-indigo-500 bg-indigo-500/5",
  paid: "border-l-green-500 bg-green-500/5",
  rtp: "border-l-red-500 bg-red-500/5",
  not_reachable: "border-l-gray-500 bg-gray-500/5",
  dispute: "border-l-orange-500 bg-orange-500/5",
  other: "border-l-yellow-500 bg-yellow-500/5",
  uncontacted: "border-l-blue-500 bg-blue-500/5",
};

export default function ExecutiveCaseList() {
  const [rows, setRows] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await getCases({ page: 1, limit: 25 });
      setRows(res.data.data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold text-white">My Cases</h1>
        <p className="text-sm text-zinc-600 mt-1">
          {loading ? "Loading…" : rows.length === 0 ? "No cases assigned" : `${rows.length} cases assigned to you`}
        </p>
      </div>

      {/* Cases List */}
      <div className="space-y-3">
        {loading ? (
          [...Array(5)].map((_, i) => (
            <div key={i} className="h-24 bg-white/[0.04] border border-white/[0.08] rounded-xl animate-pulse" />
          ))
        ) : rows.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 rounded-full bg-white/[0.04] flex items-center justify-center mx-auto mb-3">
              <Icon d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" size={24} />
            </div>
            <p className="text-zinc-600 text-sm font-medium">No cases assigned yet</p>
            <p className="text-zinc-700 text-xs mt-1">You will see cases here once they're assigned to you</p>
          </div>
        ) : (
          rows.map((r) => {
            const status = r.current_status || "uncontacted";
            const borderColor = statusColors[status] || statusColors.uncontacted;
            return (
              <button
                key={r.id}
                onClick={() => setSelectedId(r.id)}
                className={`w-full text-left border-l-4 border border-r border-t border-b border-white/[0.08] rounded-xl p-4 transition-all hover:border-white/[0.12] hover:bg-white/[0.02] active:bg-white/[0.04] ${borderColor}`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <h3 className="text-base font-semibold text-white truncate">{r.customer_name}</h3>
                    <p className="text-xs text-zinc-500 font-mono mt-1">{r.loan_account_number}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-xs text-zinc-600">Amount:</span>
                      <span className="text-sm font-medium text-white">{formatCurrency(r.amount_due)}</span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <StatusBadge status={status} />
                    <span className="text-xs text-zinc-600">{formatDate(r.status_date)}</span>
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>

      {/* Status Modal */}
      <CaseStatusModal
        open={!!selectedId}
        onClose={() => setSelectedId(null)}
        return (
          <div className="space-y-4">
            {/* Header */}
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">My Customers</h1>
              <p className="text-sm text-gray-600 mt-1">
                {loading ? "Loading…" : rows.length === 0 ? "No customers assigned" : `${rows.length} customers assigned to you`}
              </p>
            </div>

            {/* Customer List */}
            <div className="space-y-3">
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <div key={i} className="h-24 bg-gray-100 border border-gray-200 rounded-xl animate-pulse" />
                ))
              ) : rows.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-3">
                    <Icon d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" size={24} />
                  </div>
                  <p className="text-gray-600 text-sm font-medium">No customers assigned yet</p>
                  <p className="text-gray-500 text-xs mt-1">You will see customers here once they're assigned to you</p>
                </div>
              ) : (
                rows.map((r) => {
                  const status = r.current_status || "uncontacted";
                  const borderColor = statusColors[status] || statusColors.uncontacted;
                  return (
                    <button
                      key={r.id}
                      className={`w-full text-left border-l-4 rounded-lg p-4 mb-2 bg-white shadow-sm ${borderColor}`}
                      onClick={() => setSelectedId(r.id)}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-semibold text-lg text-gray-900">{r.customer_name}</div>
                          <div className="text-xs text-gray-500 font-mono">{r.loan_account_number}</div>
                        </div>
                        <StatusBadge status={r.current_status} />
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            {/* Customer Detail Sheet */}
            {selectedId && (
              <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
                <div className="bg-white rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 relative">
                  <button
                    className="absolute top-3 right-3 text-gray-400 hover:text-gray-700"
                    onClick={() => setSelectedId(null)}
                  >
                    <Icon d="M6 18L18 6M6 6l12 12" size={20} />
                  </button>
                  {(() => {
                    const customer = rows.find(r => r.id === selectedId);
                    if (!customer) return null;
                    // Group fields
                    const recoveryFields = [
                      { label: "Amount Due", value: formatCurrency(customer.amount_due) },
                      { label: "Month Open BKT", value: customer.month_open_bkt },
                      { label: "Status", value: customer.current_status },
                      { label: "Last Updated", value: formatDate(customer.status_date) },
                    ];
                    const loanFields = [
                      { label: "Principal Outstanding", value: formatCurrency(customer.principal_outstanding) },
                      { label: "Installment Amount", value: formatCurrency(customer.installment_amount) },
                      { label: "Loan Account Number", value: customer.loan_account_number },
                      { label: "Cycle Date", value: customer.cycle_date },
                      { label: "Allocation Date", value: customer.allocation_date },
                      { label: "BOM", value: customer.bom },
                      { label: "180+ Tagging", value: customer.tag_180_plus },
                      { label: "TL Name", value: customer.tl_name },
                      { label: "Team", value: customer.team_name },
                      { label: "Company", value: customer.company_name },
                    ];
                    // All other fields
                    const otherFields = Object.entries(customer)
                      .filter(([k]) =>
                        !["amount_due","month_open_bkt","current_status","status_date","principal_outstanding","installment_amount","loan_account_number","cycle_date","allocation_date","bom","tag_180_plus","tl_name","team_name","company_name","customer_name","id"].includes(k)
                      )
                      .map(([k, v]) => ({ label: k.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()), value: v }));
                    return (
                      <div className="space-y-6">
                        <div>
                          <h2 className="text-xl font-semibold text-gray-900 mb-2">{customer.customer_name}</h2>
                          <div className="text-xs text-gray-500 font-mono mb-4">{customer.loan_account_number}</div>
                        </div>
                        <div className="mb-4">
                          <h3 className="text-sm font-semibold text-gray-700 mb-2">Recovery Info</h3>
                          <div className="grid grid-cols-1 gap-2">
                            {recoveryFields.map(f => (
                              <div key={f.label} className="flex justify-between text-sm">
                                <span className="text-gray-500">{f.label}</span>
                                <span className="text-gray-900 font-medium">{f.value ?? "—"}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                        <div className="mb-4">
                          <h3 className="text-sm font-semibold text-gray-700 mb-2">Loan Info</h3>
                          <div className="grid grid-cols-1 gap-2">
                            {loanFields.map(f => (
                              <div key={f.label} className="flex justify-between text-sm">
                                <span className="text-gray-500">{f.label}</span>
                                <span className="text-gray-900 font-medium">{f.value ?? "—"}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                        {otherFields.length > 0 && (
                          <div className="mb-4">
                            <h3 className="text-sm font-semibold text-gray-700 mb-2">Other Info</h3>
                            <div className="grid grid-cols-1 gap-2">
                              {otherFields.map(f => (
                                <div key={f.label} className="flex justify-between text-sm">
                                  <span className="text-gray-500">{f.label}</span>
                                  <span className="text-gray-900 font-medium">{f.value ?? "—"}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                        {/* Status update form and timeline below (reuse CaseStatusModal or custom) */}
                        <div className="mt-6">
                          <CaseStatusModal
                            open={true}
                            onClose={() => setSelectedId(null)}
                            onSubmit={async (form) => {
                              await updateCaseStatus(selectedId, form);
                              setSelectedId(null);
                              load();
                            }}
                          />
                        </div>
                        {/* Timeline/history can be added here if available */}
                      </div>
                    );
                  })()}
                </div>
              </div>
            )}
          </div>
        );