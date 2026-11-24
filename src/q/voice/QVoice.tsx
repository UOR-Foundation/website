import { Mic, Square } from "lucide-react";
import { Q_VOICE_PRIVACY as VOICE_PRIVACY } from "../site";
import type { VoiceView } from "./voice";

/**
 * The one control: start talking with Q, or stop. Until it is pressed Q is silent and nothing of
 * the voice is fetched. While the voice arrives, the button is its progress: a ring that closes as
 * the bytes come in, around the figure. Pressing it then still stops.
 */
export function VoiceButton({ on, loading, toggle, disabled }: { on: boolean; /** How much of the voice has arrived, 0 to 1, while it is arriving. */ loading?: number; toggle: () => void; disabled?: boolean }) {
  const percent = on && loading !== undefined ? Math.min(99, Math.floor(loading * 100)) : undefined;
  const arriving = percent !== undefined;
  return (
    <button
      type="button" onClick={toggle} disabled={disabled} aria-pressed={on} aria-busy={arriving}
      aria-label={arriving ? `Q's voice is arriving: ${percent}%. Press to stop.` : on ? "End the voice conversation" : "Talk with Q"}
      title={arriving ? `Q's voice is arriving: ${percent}%` : on ? "End voice" : `Talk with Q. ${VOICE_PRIVACY}`}
      className={`relative grid h-[42px] w-[42px] shrink-0 place-items-center rounded-full transition-colors disabled:opacity-20 ${arriving ? "text-[hsl(var(--fd-fg))]" : on ? "bg-[hsl(var(--fd-fg)/0.12)] text-[hsl(var(--fd-fg))]" : "text-[hsl(var(--fd-dim))] hover:bg-[hsl(var(--fd-fg)/0.06)] hover:text-[hsl(var(--fd-fg))]"}`}
    >
      {arriving ? (
        <>
          {/* The ring starts at the top and closes clockwise. Its length is 100, so a percent is a length. */}
          <svg viewBox="0 0 42 42" className="absolute inset-0 h-full w-full -rotate-90" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
            <circle cx="21" cy="21" r="20.25" strokeOpacity="0.14" />
            <circle cx="21" cy="21" r="20.25" pathLength="100" strokeDasharray={`${percent} 100`} strokeLinecap={percent > 0 ? "round" : "butt"} className="transition-[stroke-dasharray] duration-300 ease-out motion-reduce:transition-none" />
          </svg>
          <span className="font-mono text-[11px] leading-none tabular-nums" aria-hidden>{percent}<span className="text-[hsl(var(--fd-dim))]">%</span></span>
        </>
      ) : on ? <Square className="h-4 w-4" fill="currentColor" aria-hidden /> : <Mic className="h-5 w-5" aria-hidden />}
    </button>
  );
}

/**
 * One quiet line under the question box, and only when there is something to say: what is
 * limited, or, while the microphone is open, what leaves the browser.
 */
export function VoiceLine({ view, className = "" }: { view: VoiceView; className?: string }) {
  const words = view.note ?? (view.mic ? VOICE_PRIVACY : null);
  if (!words) return null;
  return <p role="status" aria-live="polite" className={`text-balance text-center text-[13px] leading-[21px] text-[hsl(var(--fd-dim))] ${className}`}>{words}</p>;
}
