import { useState } from "react";
import { useNavigate } from "react-router-dom";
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
          i < current ? "bg-green-100 text-green-700" : i === current ? "bg-indigo-100 text-indigo-700" : "bg-gray-100 text-gray-500"
        }`}>
          {i < current ? "OK" : i + 1}
        </div>
        {i < total - 1 && (
          <div className={`w-12 h-1 mx-1 rounded ${i < current ? "bg-green-200" : "bg-gray-200"}`} />
        )}
      </div>
    ))}
  </div>
);

export default function UploadPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [companyId, setCompanyId] = useState("1");
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [columnMap, setColumnMap] = useState({});
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const companies = [
    { id: "1", name: "Bajaj Finance" },
    { id: "2", name: "Nissan Motor Finance" },
  ];
  const importSucceeded = (result?.inserted || 0) > 0;

  const handleFileSelect = async (e) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;
    setFile(selectedFile);
    setError("");
  };

  const handleImport = async () => {
    if (!file) return;
    setLoading(true);
    setError("");
    try {
      const form = new FormData();
      form.append("company_id", companyId);
      form.append("file", file);
      const { data } = await uploadFile(form);
      setResult(data);
      setStep(3);
    } catch (e) {
      console.error(e);
      setError(e.response?.data?.message || "Upload failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-gray-900">Import Accounts</h1>
        <p className="text-sm text-gray-400 mt-1">Upload CSV or Excel files to add accounts to the dashboard master table</p>
      </div>

      {/* Step Indicator */}
      <StepIndicator current={step} total={3} />

      {/* Step 1: Select Company & Upload File */}
      {step === 1 && (
        <div className="bg-white border border-gray-200 rounded-xl p-8 space-y-6 shadow-sm">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">Step 1: Select Company</h2>
            <p className="text-sm text-gray-400">Choose the company for this import</p>
          </div>

          <div className="space-y-3">
            {companies.map(company => (
              <button
                key={company.id}
                onClick={() => setCompanyId(company.id)}
                className={`w-full p-4 text-left rounded-xl border-2 transition-all ${
                  companyId === company.id
                    ? "border-indigo-500 bg-indigo-50"
                    : "border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50"
                }`}
              >
                <p className="font-medium text-gray-900">{company.name}</p>
                <p className="text-xs text-gray-400 mt-1">Company ID: {company.id}</p>
              </button>
            ))}
          </div>

          <button
            onClick={() => setStep(2)}
            className="w-full px-6 py-2.5 text-sm font-medium bg-indigo-500 hover:bg-indigo-600 text-white rounded-lg flex items-center justify-center gap-2 shadow-md shadow-indigo-200"
          >
            Next <Icon d={icons.chevronRight} size={16} />
          </button>
        </div>
      )}

      {/* Step 2: Upload File */}
      {step === 2 && (
        <div className="bg-white border border-gray-200 rounded-xl p-8 space-y-6 shadow-sm">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">Step 2: Upload File</h2>
            <p className="text-sm text-gray-400">Supports CSV, XLS, and XLSX formats. Columns are auto-mapped intelligently.</p>
          </div>

          <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-indigo-400 hover:bg-indigo-50/30 transition-all cursor-pointer relative group">
            <input
              type="file"
              accept=".csv,.xlsx,.xls"
              onChange={handleFileSelect}
              className="absolute inset-0 opacity-0 cursor-pointer"
            />
            <div className="space-y-2 text-gray-400">
              <div className="flex justify-center">
                <Icon d={icons.upload} size={40} />
              </div>
              <div>
                <p className="text-gray-700 font-medium">Drop your file here or click to select</p>
                <p className="text-xs text-gray-400 mt-1">CSV, XLS or XLSX - Max 10 MB</p>
              </div>
            </div>
          </div>

          {file && (
            <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-center gap-3">
              <div className="text-green-600"><Icon d={icons.check} size={20} /></div>
              <div className="flex-1">
                <p className="text-sm font-medium text-green-700">{file.name}</p>
                <p className="text-xs text-green-500">{(file.size / 1024).toFixed(1)} KB</p>
              </div>
              <button
                onClick={() => { setFile(null); setPreview(null); }}
                className="text-xs text-green-600 hover:text-green-700 font-medium"
              >
                Remove
              </button>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          <div className="flex gap-3 justify-between">
            <button
              onClick={() => setStep(1)}
              className="px-6 py-2.5 text-sm font-medium text-gray-500 hover:text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50"
            >
              Back
            </button>
            <button
              onClick={handleImport}
              disabled={!file || loading}
              className="px-6 py-2.5 text-sm font-medium bg-indigo-500 hover:bg-indigo-600 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-lg flex items-center gap-2 shadow-md shadow-indigo-200"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Importing...
                </>
              ) : (
                <>
                  <Icon d={icons.check} size={18} />
                  Import Data
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Results */}
      {step === 3 && result && (
        <div className="bg-white border border-gray-200 rounded-xl p-8 space-y-6 shadow-sm">
          <div className="flex items-start gap-3">
            <div className={importSucceeded ? "text-green-500" : "text-orange-500"}>
              <Icon d={importSucceeded ? icons.check : icons.alert} size={24} />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                {importSucceeded ? "Import Complete!" : "Import Finished With Warnings"}
              </h2>
              <p className="text-sm text-gray-400 mt-1">
                {importSucceeded
                  ? "Accounts from the uploaded file were imported successfully."
                  : "No accounts were imported. Review the warnings below and try again."}
              </p>
            </div>
          </div>

          <div className={`${importSucceeded ? "bg-green-50 border-green-200" : "bg-orange-50 border-orange-200"} border rounded-lg p-6 space-y-3`}>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500">Accounts imported</span>
              <span className={`text-2xl font-bold ${importSucceeded ? "text-green-600" : "text-orange-600"}`}>{result.inserted || 0}</span>
            </div>
          </div>

          {result.warnings && result.warnings.length > 0 && (
            <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 space-y-2">
              <div className="flex items-center gap-2">
                <div className="text-orange-500"><Icon d={icons.alert} size={18} /></div>
                <p className="text-sm font-medium text-orange-600">Warnings</p>
              </div>
              <ul className="text-xs text-orange-500 space-y-1">
                {result.warnings.map((w, i) => <li key={i}>- {w}</li>)}
              </ul>
            </div>
          )}

          {result.unmatched_executives && result.unmatched_executives.length > 0 && (
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 space-y-2">
              <p className="text-sm font-medium text-amber-700">Unmatched Executives</p>
              <ul className="text-xs text-amber-600 space-y-1">
                {result.unmatched_executives.map((u, i) => <li key={i}>- {u.fe_name} ({u.rows_affected} rows)</li>)}
              </ul>
            </div>
          )}

          {result.created_executives && result.created_executives.length > 0 && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-2">
              <p className="text-sm font-medium text-blue-700">Auto-created Executives</p>
              <ul className="text-xs text-blue-600 space-y-1">
                {result.created_executives.map((name, i) => <li key={i}>- {name}</li>)}
              </ul>
            </div>
          )}

          {result.created_teams && result.created_teams.length > 0 && (
            <div className="bg-sky-50 border border-sky-200 rounded-lg p-4 space-y-2">
              <p className="text-sm font-medium text-sky-700">Auto-created Teams</p>
              <ul className="text-xs text-sky-600 space-y-1">
                {result.created_teams.map((name, i) => <li key={i}>- {name}</li>)}
              </ul>
            </div>
          )}

          <div className="flex gap-3">
            <button
              onClick={() => { setStep(1); setFile(null); setPreview(null); setResult(null); setError(""); }}
              className="flex-1 px-6 py-2.5 text-sm font-medium text-gray-500 hover:text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50"
            >
              Import Another File
            </button>
            <button
              onClick={() => navigate("/dashboard")}
              className="flex-1 px-6 py-2.5 text-sm font-medium bg-indigo-500 hover:bg-indigo-600 text-white rounded-lg shadow-md shadow-indigo-200"
            >
              View Dashboard
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
