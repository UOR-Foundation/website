import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import still from "@/assets/q/q-orb-192.webp";
import { Q_API, Q_TITLE } from "./site";

// The panel, the orb's renderer, the kernel runtime and the labeller are one lazy chunk: the page that
// shows the corner orb pays for a small still image until a visitor reaches for it.
const QPanel = lazy(() => import("./QPanel"));
const QOrb = lazy(() => import("./QOrb"));
const warm = () => { void import("./QPanel"); };

/** The corner orb: Q on any page, one click away. Opens a panel in place; /q/ is the same thing as a page. */
export default function QCorner() {
  const [open, setOpen] = useState(false);
  const [alive, setAlive] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  // Once the page is idle the still becomes the living orb, and the connection to Q is opened ahead of the first question.
  useEffect(() => {
    if (!Q_API) return;
    const idle = window.requestIdleCallback ?? ((run: () => void) => window.setTimeout(run, 1200));
    const cancel = window.cancelIdleCallback ?? window.clearTimeout;
    const id = idle(() => {
      setAlive(true);
      const link = document.createElement("link");
      link.rel = "preconnect";
      link.href = Q_API;
      link.crossOrigin = "anonymous";
      document.head.appendChild(link);
    });
    return () => cancel(id as number);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") { setOpen(false); button.current?.focus(); } };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (!Q_API) return null;
  return (
    <>
      {open && (
        <section role="dialog" aria-label={Q_TITLE} className="foundation fixed inset-0 z-40 flex flex-col overflow-y-auto bg-[hsl(var(--fd-bg))] p-5 text-[hsl(var(--fd-fg))] sm:inset-auto sm:bottom-24 sm:right-5 sm:max-h-[min(78vh,760px)] sm:w-[440px] sm:rounded-3xl sm:border sm:border-[hsl(var(--fd-line))] sm:shadow-2xl">
          <div className="mb-2 flex items-center justify-between">
            <a href="/q/" className="fd-mono text-sm uppercase tracking-[0.2em] text-[hsl(var(--fd-dim))] hover:text-[hsl(var(--fd-fg))]">Open as a page</a>
            <button type="button" onClick={() => { setOpen(false); button.current?.focus(); }} aria-label="Close" className="grid h-9 w-9 place-items-center rounded-full text-[hsl(var(--fd-dim))] hover:text-[hsl(var(--fd-fg))]"><X className="h-5 w-5" aria-hidden /></button>
          </div>
          <Suspense fallback={<p className="py-10 text-center text-[hsl(var(--fd-dim))]">Waking Q…</p>}>
            <QPanel compact autoFocus />
          </Suspense>
        </section>
      )}
      <button
        ref={button} type="button" onClick={() => setOpen(!open)} onPointerEnter={warm} onFocus={warm}
        aria-label={open ? "Close Q" : "Ask Q, the UOR Foundation's agent"} aria-expanded={open}
        className={`fixed bottom-5 right-5 z-50 h-16 w-16 rounded-full transition-transform duration-300 hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[hsl(0_0%_98%)] ${open ? "max-sm:hidden" : ""}`}
      >
        {alive && !open ? (
          <Suspense fallback={<img src={still} alt="" className="h-full w-full" />}><QOrb mode="idle" className="h-full w-full" /></Suspense>
        ) : (
          <img src={still} alt="" className="h-full w-full" />
        )}
      </button>
    </>
  );
}
