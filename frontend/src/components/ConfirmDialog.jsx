import { useEffect, useRef } from "react";

/** A calm yes/no pop-up. Escape or "Cancel" closes it. */
export default function ConfirmDialog({ title, message, confirmLabel, cancelLabel = "Cancel", onConfirm, onCancel }) {
  const confirmRef = useRef(null);
  const cancelRef = useRef(onCancel);
  cancelRef.current = onCancel;
  useEffect(() => {
    confirmRef.current?.focus();
    const onKey = (e) => { if (e.key === "Escape") cancelRef.current(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return (
    <div className="scrim">
      <section className="sheet" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" aria-describedby="confirm-message">
        <h2 id="confirm-title" className="h2" style={{ fontSize: 20 }}>{title}</h2>
        <p id="confirm-message" className="body">{message}</p>
        <button ref={confirmRef} className="btn btn-primary" onClick={onConfirm}>{confirmLabel}</button>
        <button className="btn btn-outline" onClick={onCancel}>{cancelLabel}</button>
      </section>
    </div>
  );
}
