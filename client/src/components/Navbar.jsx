import { FileSpreadsheet, WandSparkles } from "lucide-react";

function Navbar() {
  return (
    <header className="animate-fade-in mx-auto flex w-full max-w-[1180px] items-center justify-between gap-4 px-4 py-8">
      <div>
        <p className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/80 px-3 py-1 text-xs font-extrabold uppercase text-emerald-800 shadow-sm backdrop-blur">
          <WandSparkles size={14} />
          GrowEasy CRM
        </p>
        <h1 className="mt-3 text-3xl font-black text-ink sm:text-5xl">AI CSV Importer</h1>
        <p className="mt-2 max-w-2xl text-sm font-medium text-slate-600 sm:text-base">
          Upload, preview, and transform messy lead exports into clean CRM records.
        </p>
      </div>
      <div className="hidden items-center gap-2 rounded-lg border border-slate-200 bg-white/85 px-3 py-2 text-sm font-bold text-slate-700 shadow-sm backdrop-blur sm:inline-flex">
        <FileSpreadsheet size={18} />
        MERN Stack
      </div>
    </header>
  );
}

export default Navbar;
