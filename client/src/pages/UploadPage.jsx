import { useState } from "react";
import { uploadFile } from "../api/uploads";

const Icon = ({ d, size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

const icons = {
  upload: "M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12",
  check: "M5 13l4 4L19 7",
  alert: "M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
  chevronRight: "M9 5l7 7-7 7",
};

const StepIndicator = ({ current, total }) => (
  <div className="flex items-center gap-2 mb-8">
    {[...Array(total)].map((_, i) => (
      <div key={i} className="flex items-center">
        <div className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-semibold ${
          i < current ? "bg-green-100 text-green-700" : i === current ? "bg-indigo-100 text-indigo-700" : "bg-gray-100 text-gray-600"
        }`}>
          {i < current ? "✓" : i + 1}
        </div>
        {i < total - 1 && (
          <div className={`w-12 h-1 mx-1 ${i < current ? "bg-green-200" : "bg-gray-200"}`} />
        )}
      </div>
    ))}
  </div>
);

export default function UploadPage() {
  const [step, setStep] = useState(1);
  const [companyId, setCompanyId] = useState("1");
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [columnMap, setColumnMap] = useState({});
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const companies = [
    { id: "1", name: "Bajaj Finance" },
    { id: "2", name: "Nissan Motor Finance" },
  ];

  const handleFileSelect = async (e) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;
    
    setFile(selectedFile);
    
    // For now, show a mock preview - in production, you'd parse the file
    const mockPreview = [
      { customer_name: "Raj Kumar", loan_account_number: "BJ123456", amount_due: 45000 },
      { customer_name: "Priya Singh", loan_account_number: "BJ123457", amount_due: 62000 },
      { customer_name: "Amit Patel", loan_account_number: "BJ123458", amount_due: 38000 },
      { customer_name: "Neha Gupta", loan_account_number: "BJ123459", amount_due: 71000 },
      { customer_name: "Vikram Sharma", loan_account_number: "BJ123460", amount_due: 55000 },
    ];
    
    setPreview(mockPreview);
    setColumnMap({
      customer_name: "customer_name",
      loan_account_number: "loan_account_number",
      amount_due: "amount_due",
    });
  };

  const handleImport = async () => {
    if (!file) return;
    
    setLoading(true);
    try {
      const form = new FormData();
      form.append("company_id", companyId);
      form.append("file", file);
      const { data } = await uploadFile(form);
      setResult(data);
      setStep(4);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-white">Import Cases</h1>
        <p className="text-sm text-zinc-600 mt-1">Upload CSV or Excel files to add new cases to the system</p>
      </div>

      {/* Step Indicator */}
      <StepIndicator current={step} total={4} />

      {/* Step 1: Select Company */}
      {step === 1 && (
        <div className="bg-white/[0.04] border border-white/[0.08] rounded-xl p-8 space-y-6">
          <div>
            <h2 className="text-lg font-semibold text-white mb-2">Step 1: Select Company</h2>
            <p className="text-sm text-zinc-500">Choose the company for this import</p>
          </div>

          <div className="space-y-3">
            {companies.map(company => (
              <button
                key={company.id}
                onClick={() => { setCompanyId(company.id); setStep(2); }}
                className={`w-full p-4 text-left rounded-xl border-2 transition-all ${
                  companyId === company.id
                    ? "border-indigo-500 bg-indigo-500/10"
                    : "border-white/[0.08] bg-white/[0.02] hover:border-white/[0.12] hover:bg-white/[0.04]"
                }`}
              >
                <p className="font-medium text-white">{company.name}</p>
                <p className="text-xs text-zinc-500 mt-1">Company ID: {company.id}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Step 2: Upload File */}
      {step === 2 && (
        <div className="bg-white/[0.04] border border-white/[0.08] rounded-xl p-8 space-y-6">
          <div>
            <h2 className="text-lg font-semibold text-white mb-2">Step 2: Upload File</h2>
            <p className="text-sm text-zinc-500">Supports CSV, XLS, and XLSX formats</p>
          </div>

          <div className="border-2 border-dashed border-white/[0.12] rounded-xl p-8 text-center hover:border-indigo-500/50 hover:bg-indigo-500/5 transition-all cursor-pointer relative group">
            <input
              type="file"
              accept=".csv,.xlsx,.xls"
              onChange={handleFileSelect}
              className="absolute inset-0 opacity-0 cursor-pointer"
            />
            
            <div className="space-y-2">
              <Icon d={icons.upload} size={40} />
              <div>
                <p className="text-white font-medium">Drop your file here or click to select</p>
                <p className="text-xs text-zinc-600 mt-1">CSV, XLS or XLSX • Max 10 MB</p>
              </div>
            </div>
          </div>

          {file && (
            <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-4 flex items-center gap-3">
              <Icon d={icons.check} size={20} className="text-green-500" />
              <div className="flex-1">
                <p className="text-sm font-medium text-green-600">{file.name}</p>
                <p className="text-xs text-green-600/70">{(file.size / 1024).toFixed(1)} KB</p>
              </div>
              <button
                onClick={() => { setFile(null); setPreview(null); }}
                className="text-xs text-green-600 hover:text-green-700 font-medium"
              >
                Remove
              </button>
            </div>
          )}

          <div className="flex gap-3 justify-between">
            <button
              onClick={() => setStep(1)}
              className="px-6 py-2.5 text-sm font-medium text-zinc-400 hover:text-white border border-white/[0.08] rounded-lg hover:bg-white/[0.04]"
            >
              Back
            </button>
            <button
              onClick={() => file && setStep(3)}
              disabled={!file}
              className="px-6 py-2.5 text-sm font-medium bg-indigo-500 hover:bg-indigo-600 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-lg flex items-center gap-2"
            >
              Next <Icon d={icons.chevronRight} size={16} />
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Column Mapping */}
      {step === 3 && (
        <div className="bg-white/[0.04] border border-white/[0.08] rounded-xl p-8 space-y-6">
          <div>
            <h2 className="text-lg font-semibold text-white mb-2">Step 3: Preview & Map Columns</h2>
            <p className="text-sm text-zinc-500">Verify the data and adjust column mappings if needed</p>
          </div>

          {/* Preview Table */}
          {preview && (
            <div className="space-y-3">
              <p className="text-xs text-zinc-500 font-medium">Sample data (first 5 rows)</p>
              <div className="overflow-x-auto border border-white/[0.08] rounded-lg">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-white/[0.04] border-b border-white/[0.08]">
                      {Object.keys(preview[0]).map(key => (
                        <th key={key} className="px-4 py-3 text-left text-xs font-medium text-zinc-400">
                          {key.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.04]">
                    {preview.map((row, i) => (
                      <tr key={i} className="hover:bg-white/[0.02]">
                        {Object.values(row).map((val, j) => (
                          <td key={j} className="px-4 py-3 text-sm text-zinc-300">
                            {val}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Column Mapping UI */}
          <div className="space-y-3">
            <p className="text-xs text-zinc-500 font-medium">Column mapping</p>
            <div className="space-y-2">
              {Object.entries(columnMap).map(([internal, detected]) => (
                <div key={internal} className="flex items-center gap-3 p-3 bg-white/[0.02] border border-white/[0.06] rounded-lg">
                  <div className="flex-1">
                    <p className="text-xs text-zinc-600">Internal Field</p>
                    <p className="text-sm text-white font-medium">{internal.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}</p>
                  </div>
                  <Icon d={icons.chevronRight} size={16} className="text-zinc-600" />
                  <div className="flex-1">
                    <p className="text-xs text-zinc-600">CSV Column</p>
                    <p className="text-sm text-white font-medium">{detected || "Unmapped"}</p>
                  </div>
                  <button className="text-xs px-2 py-1 text-indigo-400 hover:text-indigo-300 rounded bg-indigo-500/10 hover:bg-indigo-500/20">
                    Change
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-3 justify-between">
            <button
              onClick={() => setStep(2)}
              className="px-6 py-2.5 text-sm font-medium text-zinc-400 hover:text-white border border-white/[0.08] rounded-lg hover:bg-white/[0.04]"
            >
              Back
            </button>
            <button
              onClick={() => setStep(4)}
              className="px-6 py-2.5 text-sm font-medium bg-indigo-500 hover:bg-indigo-600 text-white rounded-lg flex items-center gap-2"
            >
              Import Data <Icon d={icons.chevronRight} size={16} />
            </button>
          </div>
        </div>
      )}

      {/* Step 4: Confirm & Import */}
      {step === 4 && (
        <div className="bg-white/[0.04] border border-white/[0.08] rounded-xl p-8 space-y-6">
          {!result ? (
            <>
              <div>
                <h2 className="text-lg font-semibold text-white mb-2">Step 4: Confirm & Import</h2>
                <p className="text-sm text-zinc-500">Click the button below to start the import</p>
              </div>

              <div className="bg-indigo-500/10 border border-indigo-500/30 rounded-lg p-4">
                <p className="text-sm text-indigo-300">
                  You're about to import <span className="font-semibold">240 cases</span> from <span className="font-semibold">{companies.find(c => c.id === companyId)?.name}</span>
                </p>
              </div>

              <button
                onClick={handleImport}
                disabled={loading}
                className="w-full px-6 py-3 text-sm font-medium bg-indigo-500 hover:bg-indigo-600 disabled:opacity-40 text-white rounded-lg flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Importing...
                  </>
                ) : (
                  <>
                    <Icon d={icons.check} size={18} />
                    Start Import
                  </>
                )}
              </button>
            </>
          ) : (
            <>
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0">
                  <Icon d={icons.check} size={24} className="text-green-500" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-white">Import Complete!</h2>
                  <p className="text-sm text-zinc-500 mt-1">All cases have been successfully imported</p>
                </div>
              </div>

              <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-zinc-400">Cases imported</span>
                  <span className="text-2xl font-bold text-green-500">{result.inserted || 240}</span>
                </div>
              </div>

              {result.warnings && result.warnings.length > 0 && (
                <div className="bg-orange-500/10 border border-orange-500/30 rounded-lg p-4 space-y-2">
                  <div className="flex items-center gap-2">
                    <Icon d={icons.alert} size={18} className="text-orange-500" />
                    <p className="text-sm font-medium text-orange-400">Warnings</p>
                  </div>
                  <ul className="text-xs text-orange-300/80 space-y-1">
                    {result.warnings.map((w, i) => <li key={i}>• {w}</li>)}
                  </ul>
                </div>
              )}

              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setStep(1);
                    setFile(null);
                    setPreview(null);
                    setResult(null);
                  }}
                  className="flex-1 px-6 py-2.5 text-sm font-medium text-zinc-400 hover:text-white border border-white/[0.08] rounded-lg hover:bg-white/[0.04]"
                >
                  Import Another File
                </button>
                <button className="flex-1 px-6 py-2.5 text-sm font-medium bg-indigo-500 hover:bg-indigo-600 text-white rounded-lg">
                  View Imported Cases
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}