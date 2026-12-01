import { createContext, useContext, useRef, useState } from 'react';

/* Toast kecil di pojok layar — dipakai semua modul lewat useToast(). */
const ToastContext = createContext(null);
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }) {
  const [toastMsg, setToastMsg] = useState('');
  const toastTimer = useRef(null);

  function toast(msg) {
    setToastMsg(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(''), 2400);
  }

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div id="toast" className="toast" role="status" aria-live="polite"
        style={{ display: toastMsg ? 'block' : 'none' }}>{toastMsg}</div>
    </ToastContext.Provider>
  );
}
