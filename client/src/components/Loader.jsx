import { Loader2 } from "lucide-react";

function Loader({ label = "Processing..." }) {
  return (
    <div className="animate-soft-pop flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 text-sm font-extrabold text-emerald-900 shadow-sm sm:w-[180px]">
        <Loader2 className="animate-spin" size={18} />
        {label}
    </div>
  );
}

export default Loader;
