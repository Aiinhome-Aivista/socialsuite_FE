import { useEffect } from "react";
import { createPortal } from "react-dom";
import AuthFormCard from "./AuthFormCard";

interface AuthModalProps {
  open: boolean;
  initialMode?: "login" | "register";
  onClose: () => void;
}

export default function AuthModal({
  open,
  initialMode = "login",
  onClose,
}: AuthModalProps) {
  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Sign In or Sign Up"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-gray-900/50 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal Container (no internal scroll) */}
      <div className="relative z-10 w-full max-w-md rounded-3xl animate-in fade-in zoom-in-95 duration-200">
        <AuthFormCard
          initialMode={initialMode}
          onClose={onClose}
          onSuccess={onClose}
        />
      </div>
    </div>,
    document.body
  );
}
