import { Mic, Square } from "lucide-react";
import { Spinner } from "../Braille";
import { Q_VOICE_PRIVACY as VOICE_PRIVACY } from "../site";
import type { VoiceView } from "./voice";

/** The one control: start talking with Q, or stop. Until it is pressed Q is silent and nothing of the voice is fetched. */
export function VoiceButton({ on, toggle, disabled }: { on: boolean; toggle: () => void; disabled?: boolean }) {
  return (
    <button
      type="button" onClick={toggle} disabled={disabled} aria-pressed={on} aria-label={on ? "End the voice conversation" : "Talk with Q"} title={on ? "End voice" : `Talk with Q. ${VOICE_PRIVACY}`}
      className={`grid h-[42px] w-[42px] shrink-0 place-items-center rounded-full transition-colors disabled:opacity-20 ${on ? "bg-[hsl(var(--fd-fg)/0.12)] text-[hsl(var(--fd-fg))]" : "text-[hsl(var(--fd-dim))] hover:bg-[hsl(var(--fd-fg)/0.06)] hover:text-[hsl(var(--fd-fg))]"}`}
    >
      {on ? <Square className="h-4 w-4" fill="currentColor" aria-hidden /> : <Mic className="h-5 w-5" aria-hidden />}
    </button>
  );
}

/**
 * One quiet line under the question box, and only when there is something to say: what is still
 * arriving, what is limited, or, while the microphone is open, what leaves the browser.
 */
export function VoiceLine({ view, className = "" }: { view: VoiceView; className?: string }) {
  const loading = view.loading && view.loading.share < 1 ? view.loading : undefined;
  const words = loading ? null : view.note ?? (view.mic ? VOICE_PRIVACY : null);
  if (!loading && !words) return null;
  return (
    <p role="status" aria-live="polite" className={`text-balance text-center text-[13px] leading-[21px] text-[hsl(var(--fd-dim))] ${className}`}>
      {loading ? <><Spinner className="mr-[8px]" />{loading.part === "ear" ? "Loading Q's hearing" : "Loading Q's voice"} {Math.round(loading.share * 100)}%</> : words}
    </p>
  );
}
