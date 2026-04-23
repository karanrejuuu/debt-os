import { useEffect, useState, useCallback } from "react";
import { getDashboardSummary } from "../api/dashboard";
import { getCases } from "../api/cases";
import { getExecutives } from "../api/users";
import StatusBadge from "../components/StatusBadge";
import CaseSlideOver from "../components/CaseSlideOver";

/* ── Tiny icon helper ── */
const Icon = ({ d, size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

const SORT_ICONS = {
  asc: "M5 15l7-7 7 7",
  desc: "M19 9l-7 7-7-7",
  none: "M8 9l4-4 4 4M8 15l4 4 4-4",
};

const STATUS_OPTIONS = ["ptp", "paid", "rtp", "not_reachable", "dispute", "other", "uncontacted"];

function formatCurrency(val) {
  if (!val && val !== 0) return "—";
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(val);
}

function formatDate(str) {
  if (!str) return "—";
  return new Date(str).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

/* ── KPI Strip ── */
function KpiStrip({ data }) {
  const kpis = [
    { label: "Total Cases", value: data?.total_cases?.toLocaleString("en-IN") ?? "—", color: "text-white" },
    { label: "Collected", value: formatCurrency(data?.total_collected), color: "text-green-400" },
    { label: "Pending", value: formatCurrency(data?.pending_amount), color: "text-yellow-400" },
    { label: "PTP Today", value: data?.ptp_count?.toLocaleString("en-IN") ?? "—", color: "text-indigo-400" },
    { label: "Paid Today", value: data?.paid_today?.toLocaleString("en-IN") ?? "—", color: "text-green-400" },
  ];

  return (
    <div className="flex items-stretch gap-px bg-white/[0.06] border border-white/[0.06] rounded-xl overflow-hidden mb-5">
      {kpis.map((k, i) => (
        <div key={k.label} className="flex-1 bg-[#111111] px-4 py-3 min-w-0">
          <p className="text-xs text-zinc-500 mb-1 whitespace-nowrap">{k.label}</p>
          <p className={`text-lg font-semibold leading-none ${k.color} truncate`}>{k.value}</p>
        </div>
      ))}
    </div>
  );
}

/* ── Filter Bar ── */
function FilterBar({ filters, setFilters, executives, onClear, onExport }) {
  return (
    <div className="flex items-center gap-2 flex-wrap mb-3">
      {/* Search */}
      <div className="relative flex-1 min-w-[200px]">
        <Icon d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0" size={14} />
        <input
          type="text"
          placeholder="Search name or loan account…"
          value={filters.search}
          onChange={e => setFilters(f => ({ ...f, search: e.target.value, page: 1 }))}
          className="w-full bg-[#1a1a1a] border border-white/[0.08] rounded-lg pl-8 pr-3 py-2 text-sm text-zinc-200 placeholder-zinc-600 focus:border-indigo-500/50"
          style={{ paddingLeft: "2rem" }}
        />
        <div className="absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-600 pointer-events-none">
          <Icon d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0" size={14} />
        </div>
      </div>

      {/* Status */}
      <select
        value={filters.status}
        onChange={e => setFilters(f => ({ ...f, status: e.target.value, page: 1 }))}
        className="bg-[#1a1a1a] border border-white/[0.08] rounded-lg px-3 py-2 text-sm text-zinc-300 focus:border-indigo-500/50"
      >
        <option value="">All Statuses</option>
        {STATUS_OPTIONS.map(s => (
          <option key={s} value={s}>{s.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase())}</option>
        ))}
      </select>

      {/* Executive */}
      <select
        value={filters.executive}
        onChange={e => setFilters(f => ({ ...f, executive: e.target.value, page: 1 }))}
        className="bg-[#1a1a1a] border border-white/[0.08] rounded-lg px-3 py-2 text-sm text-zinc-300 focus:border-indigo-500/50"
      >
        <option value="">All Executives</option>
        {executives.map(ex => (
          <option key={ex.id} value={ex.id}>{ex.name}</option>
        ))}
      </select>

      {/* Date from */}
      <input
        type="date"
        value={filters.dateFrom}
        onChange={e => setFilters(f => ({ ...f, dateFrom: e.target.value, page: 1 }))}
        className="bg-[#1a1a1a] border border-white/[0.08] rounded-lg px-3 py-2 text-sm text-zinc-300 focus:border-indigo-500/50"
      />
      <span className="text-zinc-600 text-xs">to</span>
      <input
        type="date"
        value={filters.dateTo}
        onChange={e => setFilters(f => ({ ...f, dateTo: e.target.value, page: 1 }))}
        className="bg-[#1a1a1a] border border-white/[0.08] rounded-lg px-3 py-2 text-sm text-zinc-300 focus:border-indigo-500/50"
      />

      {/* Clear */}
      <button
        onClick={onClear}
        className="text-xs text-zinc-500 hover:text-indigo-400 px-2 py-2 rounded-lg hover:bg-indigo-500/10"
      >
        Clear filters
      </button>

      {/* Export */}
      <button
        onClick={onExport}
        className="ml-auto flex items-center gap-1.5 text-xs font-medium text-zinc-300 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] px-3 py-2 rounded-lg"
      >
        <Icon d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" size={13} />
        Export CSV
      </button>
    </div>
  );
}

/* ── Main Dashboard ── */
export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [executives, setExecutives] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [selected, setSelected] = useState(new Set());

  const [filters, setFilters] = useState({
    search: "", status: "", executive: "", dateFrom: "", dateTo: "", page: 1, limit: 25,
  });
  const [sort, setSort] = useState({ col: "", dir: "asc" });

  const loadSummary = () => getDashboardSummary().then(r => setSummary(r.data)).catch(() => {});
  const loadExecutives = () => getExecutives().then(r => setExecutives(r.data || [])).catch(() => {});

  const loadCases = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page: filters.page,
        limit: filters.limit,
        ...(filters.search && { search: filters.search }),
        ...(filters.status && { status: filters.status }),
        ...(filters.executive && { assigned_to: filters.executive }),
        ...(filters.dateFrom && { date_from: filters.dateFrom }),
        ...(filters.dateTo && { date_to: filters.dateTo }),
        ...(sort.col && { sort_by: sort.col, sort_dir: sort.dir }),
      };
      const res = await getCases(params);
      setRows(res.data.data || []);
      setTotal(res.data.total || 0);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [filters, sort]);

  useEffect(() => { loadSummary(); loadExecutives(); }, []);
  useEffect(() => { loadCases(); }, [loadCases]);

  const toggleSort = (col) => {
    setSort(s => s.col === col ? { col, dir: s.dir === "asc" ? "desc" : "asc" } : { col, dir: "asc" });
  };

  const clearFilters = () => setFilters({ search: "", status: "", executive: "", dateFrom: "", dateTo: "", page: 1, limit: 25 });

  const totalPages = Math.ceil(total / filters.limit);

  const toggleRow = (id) => setSelected(s => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const toggleAll = () => setSelected(s => s.size === rows.length ? new Set() : new Set(rows.map(r => r.id)));

  const exportCSV = () => {
    const headers = ["Customer Name", "Loan Account", "Company", "Amount Due", "Status", "Executive", "Last Updated"];
    const csvRows = rows.map(r => [
      r.customer_name, r.loan_account_number, r.company_name,
      r.amount_due, r.current_status, r.assigned_executive_name || "Unassigned", r.status_date || ""
    ]);
    const csv = [headers, ...csvRows].map(r => r.map(v => `"${v ?? ""}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "cases.csv"; a.click();
    URL.revokeObjectURL(url);
  };

  // Default visible columns
  const defaultVisible = [
    "customer_name",
    "loan_account_number",
    "assigned_executive_name",
    "team_name",
    "company_name",
    "amount_due",
    "current_status",
    "status_date"
  ];

  // All columns (visible + hidden)
  const columns = [
    { key: "customer_name", label: "Customer Name", sortable: true },
    { key: "loan_account_number", label: "Loan Account Number", sortable: false },
    { key: "assigned_executive_name", label: "Assigned Executive", sortable: false },
    { key: "team_name", label: "Team", sortable: false },
    { key: "company_name", label: "Company", sortable: false },
    { key: "amount_due", label: "Amount Due", sortable: true },
    { key: "current_status", label: "Status", sortable: true },
    { key: "status_date", label: "Last Updated", sortable: true },
    // Hidden by default
    { key: "bom", label: "BOM", sortable: false, hidden: true },
    { key: "cycle_date", label: "Cycle Date", sortable: false, hidden: true },
    { key: "allocation_date", label: "Allocation Date", sortable: false, hidden: true },
    { key: "month_open_bkt", label: "Month Open BKT", sortable: false, hidden: true },
    { key: "principal_outstanding", label: "Principal Outstanding", sortable: false, hidden: true },
    { key: "tag_180_plus", label: "180+ Tagging", sortable: false, hidden: true },
    { key: "installment_amount", label: "Installment Amount", sortable: false, hidden: true },
    { key: "tl_name", label: "TL Name", sortable: false, hidden: true },
  ];

  // Column visibility state
  const [visibleCols, setVisibleCols] = useState(() => defaultVisible);

  // Toggle column visibility (for ⚙ Columns toggle UI)
  const toggleColumn = (key) => {
    setVisibleCols(cols =>
      cols.includes(key) ? cols.filter(c => c !== key) : [...cols, key]
    );
  };

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Page header */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-xl font-semibold text-white">Dashboard</h1>
          <p className="text-sm text-zinc-500 mt-0.5">{total.toLocaleString("en-IN")} total cases</p>
        </div>
      </div>

      {/* KPI Strip */}
      <KpiStrip data={summary} />

      {/* Filter Bar */}
      <FilterBar
        filters={filters}
        setFilters={setFilters}
        executives={executives}
        onClear={clearFilters}
        onExport={exportCSV}
      />

      {/* Table */}
      <div className="flex-1 bg-white border border-gray-200 rounded-xl overflow-hidden flex flex-col min-h-0">
        <div className="overflow-auto flex-1">
          <table className="w-full text-sm data-table">
            <thead className="sticky top-0 z-10">
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="w-10 px-4 py-3">
                  <input
                    type="checkbox"
                    checked={rows.length > 0 && selected.size === rows.length}
                    onChange={toggleAll}
                    className="accent-indigo-500 w-3.5 h-3.5"
                  />
                </th>
                <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 w-8">#</th>
                {columns.filter(col => visibleCols.includes(col.key)).map(col => (
                  <th
                    key={col.key}
                    className={`px-3 py-3 text-left text-xs font-medium text-gray-500 whitespace-nowrap ${col.sortable ? "cursor-pointer hover:text-gray-700 select-none" : ""}`}
                    onClick={col.sortable ? () => toggleSort(col.key) : undefined}
                  >
                    <div className="flex items-center gap-1.5">
                      {col.label}
                      {col.sortable && (
                        <span className={sort.col === col.key ? "text-indigo-500" : "text-gray-300"}>
                          <Icon d={sort.col === col.key ? SORT_ICONS[sort.dir] : SORT_ICONS.none} size={11} />
                        </span>
                      )}
                    </div>
                  </th>
                ))}
                <th className="px-3 py-3 text-left text-xs font-medium text-gray-500">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                [...Array(8)].map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="px-4 py-3"><div className="w-3.5 h-3.5 bg-gray-100 rounded" /></td>
                    <td className="px-3 py-3"><div className="h-3 w-4 bg-gray-100 rounded" /></td>
                    {columns.filter(c => visibleCols.includes(c.key)).map(c => (
                      <td key={c.key} className="px-3 py-3">
                        <div className="h-3 bg-gray-100 rounded" style={{ width: `${50 + Math.random() * 40}%` }} />
                      </td>
                    ))}
                    <td className="px-3 py-3"><div className="h-3 w-12 bg-gray-100 rounded" /></td>
                  </tr>
                ))
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={columns.length + 3} className="px-4 py-16 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" className="text-gray-300">
                        <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                      <p className="text-gray-500 text-sm">No cases found</p>
                      <button onClick={clearFilters} className="text-xs text-indigo-500 hover:text-indigo-400">Clear filters</button>
                    </div>
                  </td>
                </tr>
              ) : (
                rows.map((row, idx) => (
                  <tr
                    key={row.id}
                    className={`cursor-pointer group ${selected.has(row.id) ? "bg-indigo-100" : ""}`}
                    onClick={() => setSelectedId(row.id)}
                  >
                    <td className="px-4 py-3" onClick={e => { e.stopPropagation(); toggleRow(row.id); }}>
                      <input
                        type="checkbox"
                        checked={selected.has(row.id)}
                        onChange={() => toggleRow(row.id)}
                        className="accent-indigo-500 w-3.5 h-3.5"
                      />
                    </td>
                    <td className="px-3 py-3 text-xs text-zinc-600">
                      {(filters.page - 1) * filters.limit + idx + 1}
                    </td>
                    <td className="px-3 py-3">
                      <span className="text-zinc-100 font-medium group-hover:text-indigo-300">{row.customer_name}</span>
                    </td>
                    <td className="px-3 py-3 font-mono text-xs text-zinc-400">{row.loan_account_number}</td>
                    <td className="px-3 py-3 text-zinc-400 text-xs">{row.company_name || "—"}</td>
                    <td className="px-3 py-3 text-zinc-400 text-xs">{row.assigned_executive_name || <span className="text-zinc-600 italic">Unassigned</span>}</td>
                    <td className="px-3 py-3 text-zinc-200 font-medium text-xs">{formatCurrency(row.amount_due)}</td>
                    <td className="px-3 py-3">
                      <StatusBadge status={row.current_status || "uncontacted"} />
                    </td>
                    <td className="px-3 py-3 text-xs text-zinc-600">{formatDate(row.status_date)}</td>
                    <td className="px-3 py-3" onClick={e => e.stopPropagation()}>
                      <button
                        onClick={() => setSelectedId(row.id)}
                        className="text-xs text-zinc-600 hover:text-indigo-400 px-2 py-1 rounded hover:bg-indigo-500/10"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between px-4 py-3 border-t border-white/[0.06] bg-[#0f0f0f] shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-xs text-zinc-600">Rows per page:</span>
            <select
              value={filters.limit}
              onChange={e => setFilters(f => ({ ...f, limit: Number(e.target.value), page: 1 }))}
              className="bg-[#1a1a1a] border border-white/[0.08] rounded px-2 py-1 text-xs text-zinc-300"
            >
              {[25, 50, 100].map(n => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-zinc-600">
              {Math.min((filters.page - 1) * filters.limit + 1, total)}–{Math.min(filters.page * filters.limit, total)} of {total.toLocaleString("en-IN")}
            </span>
            <div className="flex gap-1">
              <button
                disabled={filters.page <= 1}
                onClick={() => setFilters(f => ({ ...f, page: f.page - 1 }))}
                className="px-2.5 py-1.5 text-xs border border-white/[0.08] rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.06] disabled:opacity-30 disabled:cursor-not-allowed"
              >
                ← Prev
              </button>
              <button
                disabled={filters.page >= totalPages}
                onClick={() => setFilters(f => ({ ...f, page: f.page + 1 }))}
                className="px-2.5 py-1.5 text-xs border border-white/[0.08] rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.06] disabled:opacity-30 disabled:cursor-not-allowed"
              >
                Next →
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Bulk action bar */}
      {selected.size > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-30 flex items-center gap-3 bg-[#1a1a1a] border border-white/[0.12] rounded-2xl px-5 py-3 shadow-2xl">
          <span className="text-sm font-medium text-zinc-200">{selected.size} selected</span>
          <div className="w-px h-4 bg-white/[0.1]" />
          <button className="text-sm text-indigo-400 hover:text-indigo-300 font-medium">
            Assign Executive
          </button>
          <button
            onClick={() => setSelected(new Set())}
            className="text-sm text-zinc-500 hover:text-zinc-300"
          >
            Clear
          </button>
        </div>
      )}

      {/* Slide-over */}
      {selectedId && (
        <CaseSlideOver
          caseId={selectedId}
          onClose={() => setSelectedId(null)}
          onUpdated={() => { loadCases(); loadSummary(); }}
        />
      )}
    </div>
  );
}
