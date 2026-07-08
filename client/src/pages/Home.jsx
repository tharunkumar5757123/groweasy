import { useState } from "react";
import Papa from "papaparse";
import { BarChart3, CheckCircle2, Sparkles, XCircle } from "lucide-react";
import Loader from "../components/Loader.jsx";
import Navbar from "../components/Navbar.jsx";
import PreviewTable from "../components/PreviewTable.jsx";
import ResultTable from "../components/ResultTable.jsx";
import Upload from "../components/Upload.jsx";
import { uploadCsv } from "../services/api.js";

function Home() {
  const [file, setFile] = useState(null);
  const [previewRows, setPreviewRows] = useState([]);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleFileSelect(selectedFile) {
    setError("");
    setResult(null);
    setPreviewRows([]);

    if (!selectedFile) return;
    if (!selectedFile.name.toLowerCase().endsWith(".csv")) {
      setError("Please upload a valid CSV file.");
      return;
    }

    setFile(selectedFile);
    Papa.parse(selectedFile, {
      header: true,
      skipEmptyLines: true,
      complete: ({ data, errors }) => {
        if (errors.length) {
          setError(errors[0].message);
          return;
        }
        setPreviewRows(data);
      },
      error: (parseError) => setError(parseError.message)
    });
  }

  async function confirmImport() {
    if (!file) return;
    setLoading(true);
    setError("");

    try {
      const response = await uploadCsv(file);
      setResult(response);
    } catch (apiError) {
      setError(apiError.response?.data?.message || apiError.response?.data?.error || apiError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="app-bg min-h-screen overflow-x-hidden pb-12">
      <Navbar />
      <div className="mx-auto grid w-full max-w-[1180px] gap-5 px-4">
        <Upload onFileSelect={handleFileSelect} />

        {error && <div className="animate-slide-up rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-bold text-red-700 shadow-sm">{error}</div>}

        {previewRows.length > 0 && (
          <section className="panel animate-slide-up min-w-0">
            <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <p className="flex items-center gap-2 text-xs font-extrabold uppercase text-slate-500">
                  <Sparkles size={14} className="text-mint" />
                  Preview CSV
                </p>
                <h2 className="mt-1 text-xl font-black text-ink">{file?.name}</h2>
              </div>
              <div className="flex h-11 w-full items-center sm:w-[180px] sm:justify-end">
                {loading ? (
                  <Loader />
                ) : (
                  <button className="primary-button w-full sm:w-[180px]" onClick={confirmImport}>
                    <CheckCircle2 size={18} />
                    Confirm Import
                  </button>
                )}
              </div>
            </div>
            <PreviewTable rows={previewRows} />
          </section>
        )}

        {result && (
          <section className="panel animate-slide-up min-w-0 space-y-6">
            <div className="grid gap-3 sm:grid-cols-3">
              <Metric label="Imported" value={result.totalImported} icon={<CheckCircle2 size={22} />} />
              <Metric label="Skipped" value={result.totalSkipped} icon={<XCircle size={22} />} tone="red" />
              <Metric label="Total Rows" value={result.totalRows} icon={<BarChart3 size={22} />} tone="blue" />
            </div>
            <ResultTable title="Imported Records" rows={result.records || []} emptyText="No imported records." />
            <ResultTable
              title="Skipped Records"
              rows={(result.skipped || []).map((row) => ({ ...row, original: JSON.stringify(row.original || {}) }))}
              columns={["rowNumber", "reason", "original"]}
              emptyText="No skipped records."
            />
          </section>
        )}
      </div>
    </main>
  );
}

function Metric({ label, value, icon, tone = "emerald" }) {
  const color = {
    blue: "border-sky-200 bg-sky-50 text-sky-900",
    red: "border-red-200 bg-red-50 text-red-800",
    emerald: "border-emerald-200 bg-emerald-50 text-emerald-900"
  }[tone];

  return (
    <div className={`metric-card rounded-lg border p-5 shadow-sm ${color}`}>
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-extrabold uppercase text-slate-600">{label}</span>
        <span className="rounded-lg bg-white/70 p-2 shadow-sm">{icon}</span>
      </div>
      <strong className="mt-4 block text-4xl font-black tracking-normal">{value}</strong>
    </div>
  );
}

export default Home;
