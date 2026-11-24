import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { Maximize2, X } from "lucide-react";
import still from "@/assets/q/q-orb-192.webp";
import { Spinner } from "./Braille";
import { Q_API, Q_TITLE } from "./site";

// The panel, the orb's renderer, the kernel runtime and the labeller are one lazy chunk: the page that
// shows the corner orb pays for a small still image until a visitor reaches for it.
const QPanel = lazy(() => import("./QPanel"));
const QOrb = lazy(() => import("./QOrb"));
const warm = () => { void import("./QPanel"); };

// One movement for everything that opens here: quick to leave, slow to settle. Still for a reader who asked for less motion.
const GLIDE = "duration-[377ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none";

/**
 * The corner orb: Q on any page, one click away. It opens a frame that slides out from the right and takes
 * the smaller part of the window's width at the golden section (38.2%), leaving the page beside it. Closed,
 * the frame keeps its conversation; /q/ is the same thing as a page.
 */
export default function QCorner() {
  const [open, setOpen] = useState(false);
  // The frame's contents are loaded when it is first opened, and kept from then on.
  const [opened, setOpened] = useState(false);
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

  const show = () => { setOpened(true); setOpen(true); };
  const hide = useCallback(() => { setOpen(false); button.current?.focus({ preventScroll: true }); }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") hide(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, hide]);

  if (!Q_API) return null;
  return (
    <>
      {/* The page dims a little behind the frame; a click on it closes the frame. */}
      <div aria-hidden="true" onClick={hide} className={`fixed inset-0 z-40 bg-black/40 transition-opacity ${GLIDE} ${open ? "opacity-100" : "pointer-events-none opacity-0"}`} />

      <section
        role="dialog" aria-label={Q_TITLE} aria-hidden={!open} {...(open ? {} : { inert: "" })}
        className={`foundation fixed inset-0 z-50 flex flex-col overflow-y-auto bg-[hsl(var(--fd-bg))] px-[21px] text-[hsl(var(--fd-fg))] transition-transform will-change-transform [scrollbar-color:hsl(var(--fd-line))_transparent] [scrollbar-width:thin] sm:inset-y-[13px] sm:left-auto sm:right-[13px] sm:w-[clamp(377px,38.2vw,610px)] sm:rounded-[34px] sm:border sm:border-[hsl(var(--fd-line))] sm:px-[34px] sm:shadow-[0_0_89px_rgb(0_0_0/0.55)] ${GLIDE} ${open ? "translate-x-0" : "translate-x-[calc(100%+34px)]"}`}
      >
        {/* Words scrolling up fade out under the two controls instead of running into them. */}
        <div aria-hidden="true" className="pointer-events-none sticky top-0 z-10 -mx-[21px] h-0 sm:-mx-[34px]"><div className="h-[55px] bg-gradient-to-b from-[hsl(var(--fd-bg))] from-[62%] to-transparent" /></div>
        <div className="sticky top-[13px] z-20 -mr-[8px] flex h-0 items-start justify-end text-[hsl(var(--fd-dim))] sm:-mr-[21px]">
          <a href="/q/" aria-label="Open Q as a page" title="Open as a page" className="grid h-[34px] w-[34px] place-items-center rounded-full transition-colors hover:text-[hsl(var(--fd-fg))]"><Maximize2 className="h-4 w-4" aria-hidden /></a>
          <button type="button" onClick={hide} aria-label="Close" className="grid h-[34px] w-[34px] place-items-center rounded-full transition-colors hover:text-[hsl(var(--fd-fg))]"><X className="h-5 w-5" aria-hidden /></button>
        </div>
        {opened && (
          <Suspense fallback={<p className="grid flex-1 place-items-center text-[21px] text-[hsl(var(--fd-dim))]"><Spinner /></p>}>
            <QPanel compact autoFocus active={open} />
          </Suspense>
        )}
      </section>

      {/* The orb steps back as the frame comes out, and returns when it goes. */}
      <button
        ref={button} type="button" onClick={show} onPointerEnter={warm} onFocus={warm}
        aria-label="Ask Q, the UOR Foundation's agent" aria-expanded={open} tabIndex={open ? -1 : 0}
        className={`fixed bottom-[21px] right-[21px] z-30 h-[55px] w-[55px] rounded-full transition-[transform,opacity] hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[hsl(0_0%_98%)] ${GLIDE} ${open ? "pointer-events-none scale-50 opacity-0" : "scale-100 opacity-100"}`}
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
