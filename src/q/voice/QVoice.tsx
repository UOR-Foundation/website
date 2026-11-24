import { Mic, Volume2, VolumeX } from "lucide-react";
import { Spinner } from "../Braille";
import { Q_VOICE_PRIVACY as VOICE_PRIVACY } from "../site";
import type { VoiceView } from "./voice";

const button = "grid h-[42px] w-[42px] shrink-0 place-items-center rounded-full transition-colors disabled:opacity-20";
const resting = "text-[hsl(var(--fd-dim))] hover:bg-[hsl(var(--fd-fg)/0.06)] hover:text-[hsl(var(--fd-fg))]";
const pressed = "bg-[hsl(var(--fd-fg)/0.12)] text-[hsl(var(--fd-fg))]";

/** Whether Q says what it writes. On unless the visitor turns it off; the choice is kept in their browser. */
export function SpeakerButton({ audio, toggle, disabled }: { audio: boolean; toggle: () => void; disabled?: boolean }) {
  return (
    <button type="button" onClick={toggle} disabled={disabled} aria-pressed={audio} aria-label={audio ? "Turn Q's voice off" : "Turn Q's voice on"} title={audio ? "Q's voice is on" : "Q's voice is off"} className={`${button} ${resting}`}>
      {audio ? <Volume2 className="h-5 w-5" aria-hidden /> : <VolumeX className="h-5 w-5" aria-hidden />}
    </button>
  );
}

/** The microphone: open it to talk with Q, close it to type. The browser asks the visitor when it is first opened. */
export function MicButton({ view, toggle, disabled }: { view: VoiceView; toggle: () => void; disabled?: boolean }) {
  return (
    <button type="button" onClick={toggle} disabled={disabled} aria-pressed={view.mic} aria-label={view.mic ? "Close the microphone" : "Talk with Q"} title={view.mic ? "Close the microphone" : `Talk with Q. ${VOICE_PRIVACY}`} className={`${button} ${view.mic ? pressed : resting}`}>
      <Mic className="h-5 w-5" aria-hidden />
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
