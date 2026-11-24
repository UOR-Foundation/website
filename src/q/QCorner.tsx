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

/** The side panel's width, and the window width from which the page makes room for it instead of being covered. */
const WIDTH = 377;
const ROOMY = "(min-width: 1024px)";
// One movement for the panel and for the page making room: quick to leave, slow to settle.
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const GLIDE = "duration-[377ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none";

/**
 * The corner orb: Q on any page, one click away. It opens a side panel docked to the right edge, the way a
 * browser's own side panel sits: the page is not covered or dimmed, it moves over and stays whole and usable
 * beside Q. On a narrow window there is no room to share, so the panel lies over the page, and on a phone it
 * fills the screen. Closed, the panel keeps its conversation; /q/ is the same thing as a page.
 */
export default function QCorner() {
  const [open, setOpen] = useState(false);
  // The panel's contents are loaded when it is first opened, and kept from then on.
  const [opened, setOpened] = useState(false);
  const [alive, setAlive] = useState(false);
  // The orb is offered only once Q's host has answered: a visitor is never shown a way in to nothing.
  const [reachable, setReachable] = useState(false);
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
      fetch(`${Q_API}/healthz`).then((response) => { if (response.ok) setReachable(true); }).catch(() => {});
    });
    return () => cancel(id as number);
  }, []);

  const show = () => { setOpened(true); setOpen(true); };
  const hide = useCallback(() => { setOpen(false); button.current?.focus({ preventScroll: true }); }, []);

  // The page makes room: its right edge moves in by the panel's width, in step with the panel.
  useEffect(() => {
    const page = document.documentElement;
    const roomy = window.matchMedia(ROOMY);
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    page.style.transition = calm ? "" : `margin-right 377ms ${EASE}`;
    const place = () => { page.style.marginRight = open && roomy.matches ? `${WIDTH}px` : ""; };
    place();
    roomy.addEventListener("change", place);
    return () => roomy.removeEventListener("change", place);
  }, [open]);
  useEffect(() => () => { document.documentElement.style.marginRight = ""; document.documentElement.style.transition = ""; }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") hide(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, hide]);

  if (!Q_API || !reachable) return null;
  return (
    <>
      <aside
        aria-label={Q_TITLE} aria-hidden={!open} {...(open ? {} : { inert: "" })}
        className={`foundation fixed inset-0 z-50 flex flex-col overflow-y-auto bg-[hsl(var(--fd-bg))] px-[21px] text-[hsl(var(--fd-fg))] transition-transform will-change-transform [scrollbar-color:hsl(var(--fd-line))_transparent] [scrollbar-width:thin] sm:left-auto sm:w-[377px] sm:border-l sm:border-[hsl(var(--fd-line))] sm:shadow-[-21px_0_55px_rgb(0_0_0/0.45)] lg:shadow-none ${GLIDE} ${open ? "translate-x-0" : "translate-x-full"}`}
      >
        {/* Words scrolling up fade out under the two controls instead of running into them. */}
        <div aria-hidden="true" className="pointer-events-none sticky top-0 z-10 -mx-[21px] h-0"><div className="h-[55px] bg-gradient-to-b from-[hsl(var(--fd-bg))] from-[62%] to-transparent" /></div>
        <div className="sticky top-[13px] z-20 -mr-[8px] flex h-0 items-start justify-end text-[hsl(var(--fd-dim))]">
          <a href="/q/" aria-label="Open Q as a page" title="Open as a page" className="grid h-[34px] w-[34px] place-items-center rounded-[8px] transition-colors hover:bg-[hsl(var(--fd-fg)/0.06)] hover:text-[hsl(var(--fd-fg))]"><Maximize2 className="h-4 w-4" aria-hidden /></a>
          <button type="button" onClick={hide} aria-label="Close" title="Close" className="grid h-[34px] w-[34px] place-items-center rounded-[8px] transition-colors hover:bg-[hsl(var(--fd-fg)/0.06)] hover:text-[hsl(var(--fd-fg))]"><X className="h-[18px] w-[18px]" aria-hidden /></button>
        </div>
        {opened && (
          <Suspense fallback={<p className="grid flex-1 place-items-center text-[21px] text-[hsl(var(--fd-dim))]"><Spinner /></p>}>
            <QPanel compact autoFocus active={open} />
          </Suspense>
        )}
      </aside>

      {/* The orb steps back as the panel comes out, and returns when it goes. */}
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
