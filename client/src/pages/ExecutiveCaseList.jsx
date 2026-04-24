import { useEffect, useMemo, useState } from "react";
import { getCaseById, getCases, updateCaseStatus } from "../api/cases";
import StatusBadge from "../components/StatusBadge";

const Icon = ({ d, size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

const STATUS_OPTIONS = ["ptp", "paid", "rtp", "not_reachable", "dispute", "other"];

const statusStyles = {
  ptp: "border-l-indigo-500 bg-indigo-50",
  paid: "border-l-emerald-500 bg-emerald-50",
  rtp: "border-l-red-500 bg-red-50",
  not_reachable: "border-l-gray-400 bg-gray-50",
  dispute: "border-l-orange-500 bg-orange-50",
  other: "border-l-amber-500 bg-amber-50",
  uncontacted: "border-l-blue-500 bg-blue-50"
};

const recoveryFields = [
  ["amount_due", "Amount Due", "currency"],
  ["installment_overdue_amount", "Installment Overdue Amount", "currency"],
  ["month_open_bkt", "Month Open BKT"],
  ["bom", "BOM"],
  ["current_status", "Status", "status"],
  ["status_date", "Last Updated", "date"],
  ["status_amount", "Last Status Amount", "currency"],
  ["status_notes", "Last Status Notes"]
];

const loanFields = [
  ["customer_name", "Customer Name"],
  ["phone", "Phone"],
  ["loan_account_number", "Loan Account Number"],
  ["principal_outstanding", "Principal Outstanding", "currency"],
  ["installment", "Installment Amount", "currency"],
  ["allocation_date", "Allocation Date", "date"],
  ["cycle_date", "Cycle Date", "date"],
  ["tagging_180plus", "180+ Tagging"],
  ["company_name", "Company"],
  ["team_name", "Team"],
  ["tl_name", "TL Name"],
  ["assigned_executive_name", "Assigned Executive"]
];

function labelStatus(status) {
  return String(status || "uncontacted").replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
}

function formatCurrency(value) {
  if (value === null || value === undefined || value === "") return "-";
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Number(value) || 0);
}

function formatDate(value) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

function formatDateTime(value) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

function formatValue(value, type) {
  if (type === "currency") return formatCurrency(value);
  if (type === "date") return formatDate(value);
  if (type === "status") return labelStatus(value);
  return value || "-";
}

function FieldSection({ title, fields, data }) {
  return (
    <section className="rounded-lg border border-gray-200 bg-white shadow-sm">
      <div className="border-b border-gray-100 px-4 py-3">
        <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
      </div>
      <div className="divide-y divide-gray-100">
        {fields.map(([key, label, type]) => (
          <div key={key} className="grid grid-cols-[44%_1fr] gap-3 px-4 py-3">
            <dt className="text-xs font-medium text-gray-400">{label}</dt>
            <dd className="break-words text-right text-sm font-medium text-gray-700">{formatValue(data?.[key], type)}</dd>
          </div>
        ))}
      </div>
    </section>
  );
}

function StatusForm({ caseId, onSaved }) {
  const [form, setForm] = useState({ status: "ptp", date: "", amount: "", notes: "" });
  const [submitting, setSubmitting] = useState(false);
  const requiresDateAmount = ["ptp", "paid"].includes(form.status);

  const submit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    try {
      await updateCaseStatus(caseId, form);
      setForm({ status: "ptp", date: "", amount: "", notes: "" });
      await onSaved();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={submit} className="rounded-lg border border-indigo-200 bg-indigo-50 p-4">
      <h3 className="text-sm font-semibold text-gray-900">Update Status</h3>
      <div className="mt-4 space-y-3">
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-gray-500">Status</span>
          <select value={form.status} onChange={(event) => setForm((current) => ({ ...current, status: event.target.value }))} className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 focus:border-indigo-400">
            {STATUS_OPTIONS.map((status) => <option key={status} value={status}>{labelStatus(status)}</option>)}
          </select>
        </label>

        {requiresDateAmount ? (
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-gray-500">Date</span>
              <input type="date" value={form.date} onChange={(event) => setForm((current) => ({ ...current, date: event.target.value }))} required className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 focus:border-indigo-400" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-gray-500">Amount</span>
              <input type="number" placeholder="0" value={form.amount} onChange={(event) => setForm((current) => ({ ...current, amount: event.target.value }))} required className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 focus:border-indigo-400" />
            </label>
          </div>
        ) : (
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-gray-500">Notes</span>
            <textarea rows={3} placeholder="Add status notes" value={form.notes} onChange={(event) => setForm((current) => ({ ...current, notes: event.target.value }))} required className="w-full resize-none rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 focus:border-indigo-400" />
          </label>
        )}
      </div>
      <button type="submit" disabled={submitting} className="mt-4 w-full rounded-lg bg-indigo-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-600 disabled:opacity-50 shadow-md shadow-indigo-200">
        {submitting ? "Saving..." : "Save Status"}
      </button>
    </form>
  );
}

function HistoryTimeline({ logs = [] }) {
  return (
    <section className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
      <h3 className="text-sm font-semibold text-gray-900">History Timeline</h3>
      {logs.length === 0 ? (
        <p className="mt-3 text-sm italic text-gray-400">No status updates yet.</p>
      ) : (
        <div className="mt-4 space-y-0">
          {logs.map((log, index) => (
            <div key={log.id} className="flex gap-3">
              <div className="flex flex-col items-center">
                <div className="mt-1 h-2.5 w-2.5 rounded-full bg-indigo-400" />
                {index < logs.length - 1 && <div className="my-1 w-px flex-1 bg-gray-200" />}
              </div>
              <div className="min-w-0 pb-5">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={log.new_status} />
                  <span className="text-xs text-gray-400">{formatDateTime(log.created_at)}</span>
                </div>
                <p className="mt-1 text-xs text-gray-400">by {log.updated_by_name || "Unknown"}</p>
                {log.amount && <p className="mt-1 text-xs text-gray-600">{formatCurrency(log.amount)}</p>}
                {log.notes && <p className="mt-1 text-sm text-gray-600">{log.notes}</p>}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function CustomerSheet({ caseId, onClose, onUpdated }) {
  const [payload, setPayload] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadDetail = async () => {
    setLoading(true);
    try {
      const response = await getCaseById(caseId);
      setPayload(response.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (caseId) loadDetail();
  }, [caseId]);

  const customer = payload?.case;

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm" onClick={onClose} />
      <div className="fixed inset-x-0 bottom-0 z-50 max-h-[92vh] overflow-hidden rounded-t-2xl border border-gray-200 bg-white shadow-2xl md:left-1/2 md:max-w-xl md:-translate-x-1/2">
        <div className="flex items-start justify-between border-b border-gray-100 px-4 py-4">
          {loading ? (
            <div className="space-y-2">
              <div className="h-5 w-40 animate-pulse rounded bg-gray-100" />
              <div className="h-4 w-28 animate-pulse rounded bg-gray-50" />
            </div>
          ) : (
            <div className="min-w-0">
              <h2 className="truncate text-lg font-semibold text-gray-900">{customer?.customer_name || "Customer"}</h2>
              <p className="mt-1 truncate font-mono text-xs text-gray-400">{customer?.loan_account_number || "-"}</p>
            </div>
          )}
          <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600">
            <Icon d="M6 18L18 6M6 6l12 12" size={20} />
          </button>
        </div>

        <div className="max-h-[calc(92vh-73px)] overflow-y-auto p-4">
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 10 }).map((_, index) => <div key={index} className="h-12 animate-pulse rounded-lg bg-gray-50" />)}
            </div>
          ) : customer ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50 px-4 py-3">
                <div>
                  <p className="text-xs text-gray-400">Phone</p>
                  <p className="text-sm font-medium text-gray-900">{customer.phone || "-"}</p>
                </div>
                <StatusBadge status={customer.current_status || "uncontacted"} />
              </div>

              <FieldSection title="Recovery Info" fields={recoveryFields} data={customer} />
              <FieldSection title="Loan Info" fields={loanFields} data={customer} />
              <StatusForm caseId={caseId} onSaved={async () => { await loadDetail(); await onUpdated(); }} />
              <HistoryTimeline logs={payload.logs || []} />
            </div>
          ) : (
            <p className="py-10 text-center text-sm text-gray-400">Unable to load customer details.</p>
          )}
        </div>
      </div>
    </>
  );
}

export default function ExecutiveCaseList() {
  const [rows, setRows] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const response = await getCases({ page: 1, limit: 100 });
      setRows(response.data.data || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const totals = useMemo(() => {
    const pending = rows.reduce((sum, row) => sum + (Number(row.amount_due) || 0), 0);
    return { count: rows.length, pending };
  }, [rows]);

  return (
    <div className="space-y-4 p-4">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">My Customers</h1>
        <p className="mt-1 text-sm text-gray-400">
          {loading ? "Loading..." : rows.length === 0 ? "No customers assigned" : `${totals.count} customers assigned`}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-lg border border-gray-200 bg-white p-3 shadow-sm">
          <p className="text-xs text-gray-400">Assigned</p>
          <p className="mt-1 text-xl font-semibold text-gray-900">{loading ? "-" : totals.count}</p>
        </div>
        <div className="rounded-lg border border-gray-200 bg-white p-3 shadow-sm">
          <p className="text-xs text-gray-400">Amount Due</p>
          <p className="mt-1 truncate text-xl font-semibold text-amber-600">{loading ? "-" : formatCurrency(totals.pending)}</p>
        </div>
      </div>

      <div className="space-y-3">
        {loading ? (
          Array.from({ length: 6 }).map((_, index) => <div key={index} className="h-28 animate-pulse rounded-lg border border-gray-200 bg-gray-50" />)
        ) : rows.length === 0 ? (
          <div className="rounded-lg border border-gray-200 bg-white px-4 py-12 text-center shadow-sm">
            <p className="text-sm font-medium text-gray-500">No customers assigned yet</p>
            <p className="mt-1 text-xs text-gray-400">Assigned customers will appear here.</p>
          </div>
        ) : (
          rows.map((row) => {
            const status = row.current_status || "uncontacted";
            return (
              <button
                key={row.id}
                type="button"
                onClick={() => setSelectedId(row.id)}
                className={`w-full rounded-lg border border-gray-200 border-l-4 p-4 text-left transition hover:shadow-md ${statusStyles[status] || statusStyles.uncontacted}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-base font-semibold text-gray-900">{row.customer_name || "Customer"}</h3>
                    <p className="mt-1 truncate font-mono text-xs text-gray-400">{row.loan_account_number || "-"}</p>
                    <div className="mt-3 flex items-center gap-2">
                      <span className="text-xs text-gray-400">Due</span>
                      <span className="text-sm font-semibold text-gray-900">{formatCurrency(row.amount_due)}</span>
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-2">
                    <StatusBadge status={status} />
                    <span className="text-xs text-gray-400">{formatDate(row.status_date)}</span>
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>

      {selectedId && (
        <CustomerSheet caseId={selectedId} onClose={() => setSelectedId(null)} onUpdated={load} />
      )}
    </div>
  );
}
