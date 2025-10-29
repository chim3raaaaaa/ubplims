import { createContext, useContext, useState, useCallback, ReactNode } from "react";

type ToastVariant = "success" | "error" | "info" | "warning";

type Toast = {
  id: string;
  variant: ToastVariant;
  title: string;
  message?: string;
  duration?: number;
};

type ToastContextType = {
  addToast: (toast: { variant: ToastVariant; title: string; message?: string; duration?: number }) => void;
  remove: (id: string) => void;
};

const ToastContext = createContext<ToastContextType | null>(null);

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = useCallback((options: { variant: ToastVariant; title: string; message?: string; duration?: number }) => {
    const id = Math.random().toString(36).substring(7);
    const toast: Toast = { id, ...options, duration: options.duration ?? 3000 };
    setToasts((prev) => [...prev, toast]);

    if (toast.duration && toast.duration > 0) {
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, toast.duration);
    }
  }, []);

  const remove = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ addToast, remove }}>
      {children}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`min-w-[300px] rounded-lg px-4 py-3 shadow-lg ${
              toast.variant === "success" ? "bg-green-600 text-white" :
              toast.variant === "error" ? "bg-red-600 text-white" :
              toast.variant === "warning" ? "bg-yellow-600 text-white" :
              "bg-indigo-600 text-white"
            }`}
          >
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium">{toast.title}</div>
                {toast.message && <div className="text-xs opacity-90 mt-0.5">{toast.message}</div>}
              </div>
              <button
                onClick={() => remove(toast.id)}
                className="ml-4 text-white/80 hover:text-white"
                aria-label="Close"
              >
                ×
              </button>
            </div>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
