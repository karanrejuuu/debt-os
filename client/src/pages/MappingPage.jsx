import { useEffect, useState } from "react";
import { getMappings, saveMappings } from "../api/mappings";

const Icon = ({ d, size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

export default function MappingPage() {
  const [companyId, setCompanyId] = useState("1");
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const companies = [
    { id: "1", name: "Bajaj Finance" },
    { id: "2", name: "Nissan Motor Finance" },
  ];

  const load = async () => {
    setLoading(true);
    try {
      const res = await getMappings(companyId);
      setRows(res.data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [companyId]);

  const submit = async () => {
    setSaving(true);
    try {
      await saveMappings({ company_id: companyId, mappings: rows });
      alert("Mappings saved successfully");
    } catch (e) {
      console.error(e);
      alert("Failed to save mappings");
    } finally {
      setSaving(false);
    }
  };

  const updateMapping = (idx, field, value) => {
    const copy = [...rows];
    copy[idx] = { ...copy[idx], [field]: value };
    setRows(copy);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold text-white">Column Mapping</h1>
        <p className="text-sm text-zinc-600 mt-1">Define how CSV columns map to database fields for each company</p>
      </div>

      {/* Company Selector */}
      <div className="flex gap-3">
        {companies.map(company => (
          <button
            key={company.id}
            onClick={() => setCompanyId(company.id)}
            className={`px-4 py-2 text-sm font-medium rounded-lg border transition-all ${
              companyId === company.id
                ? "bg-indigo-500/15 text-indigo-300 border-indigo-500/30"
                : "text-zinc-400 border-white/[0.08] hover:text-white hover:border-white/[0.12]"
            }`}
          >
            {company.name}
          </button>
        ))}
      </div>

      {/* Mapping Table */}
      <div className="bg-[#111111] border border-white/[0.06] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="sticky top-0 z-10">
              <tr className="bg-[#0f0f0f] border-b border-white/[0.06]">
                <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500">Internal Field</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500">CSV Column</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500">Status</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500">Ignore</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04]">
              {loading ? (
                [...Array(8)].map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="px-4 py-3"><div className="h-4 bg-white/[0.06] rounded w-32" /></td>
                    <td className="px-4 py-3"><div className="h-4 bg-white/[0.06] rounded w-40" /></td>
                    <td className="px-4 py-3"><div className="h-4 bg-white/[0.06] rounded w-16" /></td>
                    <td className="px-4 py-3"><div className="h-4 bg-white/[0.06] rounded w-6" /></td>
                  </tr>
                ))
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-12 text-center">
                    <p className="text-zinc-600 text-sm">No mappings configured</p>
                  </td>
                </tr>
              ) : (
                rows.map((r, idx) => (
                  <tr key={r.internal_field} className="hover:bg-white/[0.02]">
                    <td className="px-4 py-3">
                      <p className="text-sm text-white font-medium">{r.internal_field.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase())}</p>
                      <p className="text-xs text-zinc-600 mt-0.5 font-mono">{r.internal_field}</p>
                    </td>
                    <td className="px-4 py-3">
                      <input
                        type="text"
                        value={r.csv_column_name || ""}
                        onChange={(e) => updateMapping(idx, "csv_column_name", e.target.value)}
                        placeholder="e.g., customer_name"
                        className="w-full bg-[#1a1a1a] border border-white/[0.08] rounded-lg px-3 py-1.5 text-sm text-white placeholder-zinc-600 focus:border-indigo-500/50"
                      />
                    </td>
                    <td className="px-4 py-3">
                      {r.csv_column_name ? (
                        <div className="flex items-center gap-1.5">
                          <div className="w-2 h-2 rounded-full bg-green-500" />
                          <span className="text-xs text-green-400">Mapped</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5">
                          <div className="w-2 h-2 rounded-full bg-yellow-500" />
                          <span className="text-xs text-yellow-400">Unmapped</span>
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={!!r.is_ignored}
                          onChange={(e) => updateMapping(idx, "is_ignored", e.target.checked ? 1 : 0)}
                          className="accent-indigo-500 w-4 h-4 rounded"
                        />
                        <span className="text-xs text-zinc-500">{r.is_ignored ? "Ignored" : "Active"}</span>
                      </label>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3 justify-end">
        <button className="px-6 py-2.5 text-sm font-medium text-zinc-400 hover:text-white border border-white/[0.08] rounded-lg hover:bg-white/[0.04]">
          Reset to Defaults
        </button>
        <button
          onClick={submit}
          disabled={saving || loading}
          className="px-6 py-2.5 text-sm font-medium bg-indigo-500 hover:bg-indigo-600 disabled:opacity-40 text-white rounded-lg flex items-center gap-2"
        >
          {saving ? (
            <>
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Icon d="M5 13l4 4L19 7" size={16} />
              Save Mappings
            </>
          )}
        </button>
      </div>
    </div>
  );
}