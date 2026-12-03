import { createContext, useContext, useState, useCallback } from "react";
import { CheckCircle, AlertCircle, Info, X } from "lucide-react";

const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message, type = "success") => {
      const id = Date.now() + Math.random();
      setToasts((prev) => [...prev, { id, message, type }]);
      setTimeout(() => removeToast(id), 4000);
    },
    [removeToast]
  );

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        className="position-fixed bottom-0 end-0 p-3"
        style={{ zIndex: 1080, maxWidth: "380px" }}
      >
        {toasts.map((toast) => {
          const bgClass =
            toast.type === "error"
              ? "bg-danger text-white"
              : toast.type === "info"
              ? "bg-primary text-white"
              : "bg-success text-white";

          return (
            <div
              key={toast.id}
              className={`d-flex align-items-center justify-content-between gap-2 p-3 mb-2 rounded-3 shadow ${bgClass}`}
            >
              <div className="d-flex align-items-center gap-2 small">
                {toast.type === "error" ? (
                  <AlertCircle size={18} />
                ) : toast.type === "info" ? (
                  <Info size={18} />
                ) : (
                  <CheckCircle size={18} />
                )}
                <span>{toast.message}</span>
              </div>
              <button
                type="button"
                className="btn btn-sm p-0 text-white border-0"
                onClick={() => removeToast(toast.id)}
                aria-label="Close"
              >
                <X size={16} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

// Custom hook to access toast notifications easily
export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
};
