import { useCallback, useEffect, useMemo, useState } from "react";
import { getDashboardSummary } from "../api/dashboard";
import { getCases } from "../api/cases";
import { getExecutives } from "../api/users";
import StatusBadge from "../components/StatusBadge";
import CaseSlideOver from "../components/CaseSlideOver";

const Icon = ({ d, size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

const ICONS = {
  search: "M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0",
  export: "M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4",
  columns: "M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z",
  sortAsc: "M5 15l7-7 7 7",
  sortDesc: "M19 9l-7 7-7-7",
  sortNone: "M8 9l4-4 4 4M8 15l4 4 4-4"
};

const STATUS_OPTIONS = ["ptp", "paid", "rtp", "not_reachable", "dispute", "other", "uncontacted"];

const COLUMNS = [
  { key: "customer_name", label: "Customer Name", sortable: true },
  { key: "loan_account_number", label: "Loan Account Number" },
  { key: "assigned_executive_name", label: "Assigned Executive" },
  { key: "team_name", label: "Team" },
  { key: "company_name", label: "Company" },
  { key: "amount_due", label: "Amount Due", sortable: true, type: "currency" },
  { key: "current_status", label: "Status", sortable: true, type: "status" },
  { key: "status_date", label: "Last Updated", sortable: true, type: "date" },
  { key: "bom", label: "BOM" },
  { key: "cycle_date", label: "Cycle Date", type: "date" },
  { key: "allocation_date", label: "Allocation Date", type: "date" },
  { key: "month_open_bkt", label: "Month Open BKT" },
  { key: "principal_outstanding", label: "Principal Outstanding", sortable: true, type: "currency" },
  { key: "tagging_180plus", label: "180+ Tagging" },
  { key: "installment", label: "Installment Amount", sortable: true, type: "currency" },
  { key: "tl_name", label: "TL Name" }
];

const DEFAULT_VISIBLE_COLUMNS = [
  "customer_name", "loan_account_number", "assigned_executive_name", "team_name",
  "company_name", "amount_due", "current_status", "status_date"
];

function titleCaseStatus(status) {
  return String(status || "uncontacted").replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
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

function exportValue(row, column) {
  const value = row[column.key];
  if (column.type === "currency") return value ?? "";
  if (column.type === "date") return value ? formatDate(value) : "";
  if (column.type === "status") return titleCaseStatus(value);
  return value ?? "";
}

function renderCell(row, column) {
  const value = row[column.key];
  if (column.type === "currency") return <span className="font-semibold text-gray-800">{formatCurrency(value)}</span>;
  if (column.type === "date") return <span className="text-gray-500">{formatDate(value)}</span>;
  if (column.type === "status") return <StatusBadge status={value || "uncontacted"} />;
  if (column.key === "customer_name") return <span className="font-semibold text-gray-900 group-hover:text-indigo-600">{value || "-"}</span>;
  if (column.key === "loan_account_number") return <span className="font-mono text-xs text-gray-600">{value || "-"}</span>;
  if (column.key === "assigned_executive_name" && !value) return <span className="italic text-gray-400">Unassigned</span>;
  return <span className="text-gray-600">{value || "-"}</span>;
}

function KpiStrip({ data }) {
  const kpis = [
    { label: "Total Accounts", value: data?.total_cases?.toLocaleString("en-IN") ?? "-", tone: "text-gray-900" },
    { label: "Collected", value: formatCurrency(data?.total_collected), tone: "text-emerald-600" },
    { label: "Pending", value: formatCurrency(data?.pending_amount), tone: "text-amber-600" },
    { label: "PTP Today", value: data?.ptp_count?.toLocaleString("en-IN") ?? "-", tone: "text-indigo-600" },
    { label: "Paid Today", value: data?.paid_today?.toLocaleString("en-IN") ?? "-", tone: "text-emerald-600" }
  ];

  return (
    <div className="grid grid-cols-2 xl:grid-cols-5 gap-3">
      {kpis.map((kpi) => (
        <div key={kpi.label} className="rounded-lg border border-gray-200 bg-white px-4 py-3 shadow-sm">
          <p className="text-xs text-gray-400">{kpi.label}</p>
          <p className={`mt-1 truncate text-lg font-semibold ${kpi.tone}`}>{kpi.value}</p>
        </div>
      ))}
    </div>
  );
}

function ColumnMenu({ columns, visibleCols, onToggle, onReset }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-gray-600 hover:bg-gray-50 hover:text-gray-900 shadow-sm"
      >
        <Icon d={ICONS.columns} size={13} />
        Columns
      </button>
      {open && (
        <div className="absolute right-0 top-11 z-30 w-64 rounded-lg border border-gray-200 bg-white p-2 shadow-xl">
          <div className="flex items-center justify-between border-b border-gray-100 px-2 pb-2">
            <p className="text-xs font-semibold uppercase text-gray-400">Visible Columns</p>
            <button type="button" onClick={onReset} className="text-xs text-indigo-500 hover:text-indigo-600">Reset</button>
          </div>
          <div className="max-h-80 overflow-y-auto py-2">
            {columns.map((column) => (
              <label key={column.key} className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-2 text-sm text-gray-600 hover:bg-gray-50">
                <input
                  type="checkbox"
                  checked={visibleCols.includes(column.key)}
                  onChange={() => onToggle(column.key)}
                  className="h-3.5 w-3.5 accent-indigo-500"
                />
                <span>{column.label}</span>
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function FilterBar({ filters, setFilters, executives, onClear, onExport, columns, visibleCols, onToggleColumn, onResetColumns }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="relative min-w-[240px] flex-1">
        <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
          <Icon d={ICONS.search} size={14} />
        </div>
        <input
          type="text"
          placeholder="Search customer or loan account"
          value={filters.search}
          onChange={(event) => setFilters((current) => ({ ...current, search: event.target.value, page: 1 }))}
          className="w-full rounded-lg border border-gray-200 bg-white py-2 pl-9 pr-3 text-sm text-gray-800 placeholder:text-gray-400 focus:border-indigo-400 shadow-sm"
        />
      </div>

      <select
        value={filters.status}
        onChange={(event) => setFilters((current) => ({ ...current, status: event.target.value, page: 1 }))}
        className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-600 focus:border-indigo-400 shadow-sm"
      >
        <option value="">All Statuses</option>
        {STATUS_OPTIONS.map((status) => <option key={status} value={status}>{titleCaseStatus(status)}</option>)}
      </select>

      <select
        value={filters.executive}
        onChange={(event) => setFilters((current) => ({ ...current, executive: event.target.value, page: 1 }))}
        className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-600 focus:border-indigo-400 shadow-sm"
      >
        <option value="">All Executives</option>
        {executives.map((executive) => <option key={executive.id} value={executive.id}>{executive.name}</option>)}
      </select>

      <input
        type="date"
        value={filters.dateFrom}
        onChange={(event) => setFilters((current) => ({ ...current, dateFrom: event.target.value, page: 1 }))}
        className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-600 focus:border-indigo-400 shadow-sm"
      />
      <span className="text-xs text-gray-400">to</span>
      <input
        type="date"
        value={filters.dateTo}
        onChange={(event) => setFilters((current) => ({ ...current, dateTo: event.target.value, page: 1 }))}
        className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-600 focus:border-indigo-400 shadow-sm"
      />

      <button type="button" onClick={onClear} className="rounded-lg px-2 py-2 text-xs text-gray-400 hover:bg-indigo-50 hover:text-indigo-500">
        Clear
      </button>
      <button
        type="button"
        onClick={onExport}
        className="ml-auto inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-gray-600 hover:bg-gray-50 hover:text-gray-900 shadow-sm"
      >
        <Icon d={ICONS.export} size={13} />
        Export CSV
      </button>
      <ColumnMenu columns={columns} visibleCols={visibleCols} onToggle={onToggleColumn} onReset={onResetColumns} />
    </div>
  );
}

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [executives, setExecutives] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [selected, setSelected] = useState(new Set());
  const [visibleCols, setVisibleCols] = useState(DEFAULT_VISIBLE_COLUMNS);
  const [filters, setFilters] = useState({ search: "", status: "", executive: "", dateFrom: "", dateTo: "", page: 1, limit: 25 });
  const [sort, setSort] = useState({ col: "", dir: "asc" });

  const visibleColumns = useMemo(() => COLUMNS.filter((column) => visibleCols.includes(column.key)), [visibleCols]);

  const loadSummary = () => getDashboardSummary().then((response) => setSummary(response.data)).catch(() => {});
  const loadExecutives = () => getExecutives().then((response) => setExecutives(response.data || [])).catch(() => {});

  const loadCases = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page: filters.page, limit: filters.limit,
        ...(filters.search && { search: filters.search }),
        ...(filters.status && { status: filters.status }),
        ...(filters.executive && { assigned_to: filters.executive }),
        ...(filters.dateFrom && { date_from: filters.dateFrom }),
        ...(filters.dateTo && { date_to: filters.dateTo }),
        ...(sort.col && { sort_by: sort.col, sort_dir: sort.dir })
      };
      const response = await getCases(params);
      setRows(response.data.data || []);
      setTotal(response.data.total || 0);
      setSelected(new Set());
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [filters, sort]);

  useEffect(() => { loadSummary(); loadExecutives(); }, []);
  useEffect(() => { loadCases(); }, [loadCases]);

  const totalPages = Math.max(1, Math.ceil(total / filters.limit));
  const pageStart = total === 0 ? 0 : (filters.page - 1) * filters.limit + 1;
  const pageEnd = Math.min(filters.page * filters.limit, total);

  const toggleSort = (column) => {
    if (!column.sortable) return;
    setSort((current) => (current.col === column.key ? { col: column.key, dir: current.dir === "asc" ? "desc" : "asc" } : { col: column.key, dir: "asc" }));
  };

  const clearFilters = () => setFilters({ search: "", status: "", executive: "", dateFrom: "", dateTo: "", page: 1, limit: 25 });
  const toggleColumn = (key) => { setVisibleCols((current) => { if (current.includes(key)) return current.length === 1 ? current : current.filter((item) => item !== key); return [...current, key]; }); };
  const toggleRow = (id) => { setSelected((current) => { const next = new Set(current); if (next.has(id)) next.delete(id); else next.add(id); return next; }); };
  const toggleAll = () => { setSelected((current) => current.size === rows.length ? new Set() : new Set(rows.map((row) => row.id))); };

  const exportCSV = () => {
    const headers = visibleColumns.map((column) => column.label);
    const csvRows = rows.map((row) => visibleColumns.map((column) => exportValue(row, column)));
    const csv = [headers, ...csvRows].map((line) => line.map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "dashboard-accounts.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex h-full min-h-0 flex-col gap-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-gray-900">Dashboard</h1>
        <p className="mt-1 text-sm text-gray-400">{total.toLocaleString("en-IN")} accounts in the master table</p>
      </div>

      <KpiStrip data={summary} />
      <FilterBar filters={filters} setFilters={setFilters} executives={executives} onClear={clearFilters} onExport={exportCSV} columns={COLUMNS} visibleCols={visibleCols} onToggleColumn={toggleColumn} onResetColumns={() => setVisibleCols(DEFAULT_VISIBLE_COLUMNS)} />

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
        <div className="flex-1 overflow-auto">
          <table className="data-table w-full min-w-max text-sm">
            <thead className="sticky top-0 z-10 bg-gray-50">
              <tr className="border-b border-gray-200">
                <th className="w-10 px-4 py-3">
                  <input type="checkbox" checked={rows.length > 0 && selected.size === rows.length} onChange={toggleAll} className="h-3.5 w-3.5 accent-indigo-500" />
                </th>
                <th className="w-10 px-3 py-3 text-left text-xs font-medium text-gray-400">#</th>
                {visibleColumns.map((column) => (
                  <th key={column.key} onClick={() => toggleSort(column)} className={`px-3 py-3 text-left text-xs font-medium text-gray-500 ${column.sortable ? "cursor-pointer select-none hover:text-gray-800" : ""}`}>
                    <div className="flex items-center gap-1.5 whitespace-nowrap">
                      {column.label}
                      {column.sortable && (
                        <span className={sort.col === column.key ? "text-indigo-500" : "text-gray-300"}>
                          <Icon d={sort.col === column.key ? (sort.dir === "asc" ? ICONS.sortAsc : ICONS.sortDesc) : ICONS.sortNone} size={11} />
                        </span>
                      )}
                    </div>
                  </th>
                ))}
                <th className="px-3 py-3 text-left text-xs font-medium text-gray-500">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                Array.from({ length: 8 }).map((_, index) => (
                  <tr key={index} className="animate-pulse">
                    <td className="px-4 py-3"><div className="h-3.5 w-3.5 rounded bg-gray-100" /></td>
                    <td className="px-3 py-3"><div className="h-3 w-5 rounded bg-gray-100" /></td>
                    {visibleColumns.map((column) => (<td key={column.key} className="px-3 py-3"><div className="h-3 w-24 rounded bg-gray-100" /></td>))}
                    <td className="px-3 py-3"><div className="h-3 w-10 rounded bg-gray-100" /></td>
                  </tr>
                ))
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={visibleColumns.length + 3} className="px-4 py-16 text-center">
                    <p className="text-sm font-medium text-gray-500">No accounts found</p>
                    <button type="button" onClick={clearFilters} className="mt-2 text-xs text-indigo-500 hover:text-indigo-600">Clear filters</button>
                  </td>
                </tr>
              ) : (
                rows.map((row, index) => (
                  <tr key={row.id} onClick={() => setSelectedId(row.id)} className={`group cursor-pointer ${selected.has(row.id) ? "bg-indigo-50" : "hover:bg-gray-50"}`}>
                    <td className="px-4 py-3" onClick={(event) => { event.stopPropagation(); toggleRow(row.id); }}>
                      <input type="checkbox" checked={selected.has(row.id)} onChange={() => toggleRow(row.id)} className="h-3.5 w-3.5 accent-indigo-500" />
                    </td>
                    <td className="px-3 py-3 text-xs text-gray-400">{(filters.page - 1) * filters.limit + index + 1}</td>
                    {visibleColumns.map((column) => (
                      <td key={column.key} className="max-w-[260px] px-3 py-3 text-xs">
                        <div className="truncate">{renderCell(row, column)}</div>
                      </td>
                    ))}
                    <td className="px-3 py-3" onClick={(event) => event.stopPropagation()}>
                      <button type="button" onClick={() => setSelectedId(row.id)} className="rounded-md px-2 py-1 text-xs font-medium text-indigo-500 hover:bg-indigo-50 hover:text-indigo-600">
                        View
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 bg-gray-50 px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-400">Rows per page</span>
            <select value={filters.limit} onChange={(event) => setFilters((current) => ({ ...current, limit: Number(event.target.value), page: 1 }))} className="rounded-md border border-gray-200 bg-white px-2 py-1 text-xs text-gray-600">
              {[25, 50, 100].map((size) => <option key={size} value={size}>{size}</option>)}
            </select>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-gray-400">{pageStart}-{pageEnd} of {total.toLocaleString("en-IN")}</span>
            <div className="flex gap-1">
              <button type="button" disabled={filters.page <= 1} onClick={() => setFilters((current) => ({ ...current, page: current.page - 1 }))} className="rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs text-gray-500 hover:bg-gray-100 hover:text-gray-800 disabled:cursor-not-allowed disabled:opacity-30">
                Prev
              </button>
              <button type="button" disabled={filters.page >= totalPages} onClick={() => setFilters((current) => ({ ...current, page: current.page + 1 }))} className="rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs text-gray-500 hover:bg-gray-100 hover:text-gray-800 disabled:cursor-not-allowed disabled:opacity-30">
                Next
              </button>
            </div>
          </div>
        </div>
      </div>

      {selected.size > 0 && (
        <div className="fixed bottom-6 left-1/2 z-30 flex -translate-x-1/2 items-center gap-3 rounded-lg border border-gray-200 bg-white px-5 py-3 shadow-xl">
          <span className="text-sm font-medium text-gray-800">{selected.size} selected</span>
          <button type="button" onClick={() => setSelected(new Set())} className="text-sm text-gray-400 hover:text-gray-600">Clear</button>
        </div>
      )}

      {selectedId && (
        <CaseSlideOver caseId={selectedId} onClose={() => setSelectedId(null)} onUpdated={() => { loadCases(); loadSummary(); }} />
      )}
    </div>
  );
}
