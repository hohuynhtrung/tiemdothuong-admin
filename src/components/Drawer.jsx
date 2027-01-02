import { useEffect, useRef } from "react";
import { Button } from "./ui";

export default function Drawer({ title, onClose, children }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!ref.current.open) ref.current.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => e.target === ref.current && onClose()}
      className="fixed inset-y-0 left-auto right-0 m-0 h-dvh max-h-none w-full max-w-2xl bg-white p-0 text-ink shadow-2xl transition-transform duration-300 backdrop:bg-ink/40 starting:open:translate-x-full"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between gap-3 border-b border-brand-100 p-5">
          <h2 className="text-lg font-extrabold">{title}</h2>
          <Button variant="outline" onClick={onClose}>
            Đóng
          </Button>
        </div>
        <div className="relative min-h-0 flex-1 space-y-5 overflow-y-auto p-5 text-sm">
          {children}
        </div>
      </div>
    </dialog>
  );
}
