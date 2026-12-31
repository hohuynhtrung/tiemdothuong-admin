import { useEffect, useRef } from "react";
import { Button } from "./ui";

export default function ConfirmDialog({
  title,
  message,
  confirmText,
  onConfirm,
  onCancel,
}) {
  const ref = useRef(null);

  useEffect(() => {
    if (!ref.current.open) ref.current.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        onCancel();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-3xl p-8 text-center text-ink backdrop:bg-ink/40"
    >
      <h2 className="text-xl font-extrabold">{title}</h2>
      <p className="mt-3 text-sm text-ink/70">{message}</p>
      <div className="mt-6 flex justify-center gap-3">
        <Button variant="outline" onClick={onCancel}>
          Không
        </Button>
        <Button onClick={onConfirm}>{confirmText}</Button>
      </div>
    </dialog>
  );
}
