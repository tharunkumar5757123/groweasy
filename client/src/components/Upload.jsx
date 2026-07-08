import { useDropzone } from "react-dropzone";
import { UploadCloud } from "lucide-react";

function Upload({ onFileSelect }) {
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {
      "text/csv": [".csv"]
    },
    multiple: false,
    onDrop: (acceptedFiles) => onFileSelect(acceptedFiles[0])
  });

  return (
    <section
      {...getRootProps()}
      className={`upload-zone animate-slide-up grid min-h-64 w-full max-w-full cursor-pointer place-items-center rounded-lg border-2 border-dashed p-8 text-center transition ${
        isDragActive ? "is-active border-mint bg-emerald-50" : "border-slate-300 bg-white/90"
      }`}
    >
      <input {...getInputProps()} />
      <div className="space-y-4">
        <div className="upload-icon mx-auto grid size-16 place-items-center rounded-2xl bg-emerald-50 text-mint shadow-sm">
          <UploadCloud size={34} />
        </div>
        <div>
          <h2 className="text-xl font-black text-ink">Upload CSV</h2>
          <p className="mt-1 text-sm text-slate-600">Drag and drop a CSV file here, or click to choose one.</p>
        </div>
        <span className="inline-flex rounded-lg bg-mint px-4 py-2 text-sm font-extrabold text-white shadow-lg shadow-emerald-900/10 transition hover:-translate-y-0.5 hover:bg-emerald-800">
          Choose CSV
        </span>
      </div>
    </section>
  );
}

export default Upload;
