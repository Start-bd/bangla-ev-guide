import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { CONSENT_RESET_EVENT, readConsent, saveConsent, type ConsentChoice } from "@/lib/consent";

export function CookieConsent() {
  // Hidden during SSR and until the saved choice is read, to avoid a flash.
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(readConsent() === null);
    const onReset = () => setOpen(true);
    window.addEventListener(CONSENT_RESET_EVENT, onReset);
    return () => window.removeEventListener(CONSENT_RESET_EVENT, onReset);
  }, []);

  if (!open) return null;

  const choose = (choice: ConsentChoice) => {
    saveConsent(choice);
    setOpen(false);
  };

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label="কুকি সম্মতি"
      className="fixed inset-x-3 bottom-3 z-[60] mx-auto max-w-2xl rounded-2xl border border-border bg-card p-4 text-card-foreground shadow-2xl sm:inset-x-6 sm:bottom-6 sm:p-5"
    >
      <p className="text-sm leading-relaxed">
        সাইটটি কীভাবে ব্যবহার হচ্ছে তা বুঝতে আমরা Google Analytics কুকি ব্যবহার করি। আপনি সম্মতি
        দিলে তবেই এই কুকি চালু হবে।{" "}
        <Link to="/privacy" className="font-semibold text-primary underline underline-offset-2">
          প্রাইভেসি পলিসি
        </Link>
      </p>
      <div className="mt-3 flex flex-wrap justify-end gap-2">
        <button
          type="button"
          onClick={() => choose("denied")}
          className="inline-flex rounded-full border border-input px-4 py-2 text-sm font-semibold hover:bg-muted"
        >
          প্রত্যাখ্যান
        </button>
        <button
          type="button"
          onClick={() => choose("granted")}
          className="inline-flex rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
        >
          সম্মতি দিন
        </button>
      </div>
    </div>
  );
}
