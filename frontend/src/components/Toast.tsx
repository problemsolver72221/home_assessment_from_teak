import { useToast } from "../contexts/ToastContext";
import type { ToastType } from "../contexts/ToastContext";

const styles: Record<ToastType, string> = {
  success: "bg-green-50 border-green-400 text-green-800",
  error:   "bg-red-50 border-red-400 text-red-800",
  warning: "bg-orange-50 border-orange-400 text-orange-800",
  info:    "bg-blue-50 border-blue-400 text-blue-800",
};

const icons: Record<ToastType, string> = {
  success: "✓",
  error:   "✕",
  warning: "!",
  info:    "i",
};

export default function ToastContainer() {
  const { toasts, dismiss } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 w-80">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`flex items-start gap-3 border-l-4 rounded-md px-4 py-3 shadow-md text-sm ${styles[t.type]}`}
        >
          <span className="font-bold mt-0.5">{icons[t.type]}</span>
          <span className="flex-1">{t.message}</span>
          <button
            onClick={() => dismiss(t.id)}
            className="opacity-50 hover:opacity-100 font-bold text-lg leading-none"
          >
            ×
          </button>
        </div>
      ))}
    </div>
  );
}
