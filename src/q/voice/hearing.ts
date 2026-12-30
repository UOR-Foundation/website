// When a person is speaking, when they have finished, and what they said. No audio and no DOM here:
// this file reads one number per 32 ms frame and decides, so every timing in it is tested.
import { HEARING, LEXICON } from "./manifest";

/** What the listener concludes from a frame. Frame numbers count from the first frame it was given. */
export type Heard =
  /** A person began to speak. */
  | { kind: "start" }
  /** A person began to speak over Q: lower Q's voice. */
  | { kind: "duck" }
  /** It was a cough or a short sound: Q's voice comes back. */
  | { kind: "restore" }
  /** They kept speaking over Q: Q stops. */
  | { kind: "interrupt" }
  /** They paused: transcribe these frames ahead of time, in case this is the end. */
  | { kind: "draft"; from: number; to: number }
  /** They went on after the pause: the draft is of half a sentence. */
  | { kind: "resume" }
  /** The turn ended: these frames are what they said. `over` says it began while Q was speaking. */
  | { kind: "end"; from: number; to: number; over: boolean }
  /** Too short to be a turn. */
  | { kind: "drop" };

export interface Frame {
  /** Silero's probability that this frame is speech. */
  speech: number;
  /** How loud the microphone is, 0 to 1. */
  level: number;
  /** Whether Q's own voice is playing. */
  speaking: boolean;
}

/** How loud a frame is, as the orb reads it: the root mean square, scaled so ordinary speech fills the range. */
export const levelOf = (samples: Float32Array): number => {
  let sum = 0;
  for (let i = 0; i < samples.length; i++) sum += samples[i] * samples[i];
  return Math.min(1, Math.sqrt(sum / Math.max(1, samples.length)) * 3.2);
};

/**
 * The listener. Give it every frame in order; it answers with what just became true.
 *
 * Over Q's own voice a speech detector is not enough: it hears Q's echo as a person. So while Q
 * speaks, a frame counts only when the microphone is also clearly louder than the echo measured in
 * the first frames of that reply, when the person was most likely silent.
 */
export function listener(settings: typeof HEARING = HEARING) {
  const frames = (ms: number) => Math.ceil(ms / settings.frameMs);
  let at = -1;
  let run = 0;
  let open = false;
  let from = 0;
  let last = 0;
  let voiced = 0;
  let drafted = false;
  let over = false;
  let stopped = false;
  let lastEnd = 0;
  // The echo of Q's voice in the microphone, measured as each reply starts.
  let wasSpeaking = false;
  let echo = 0;
  let measured = 0;
  const ECHO_FRAMES = 15;

  return {
    frame({ speech, level, speaking }: Frame): Heard[] {
      at++;
      const out: Heard[] = [];
      if (speaking && !wasSpeaking) { echo = 0; measured = 0; }
      wasSpeaking = speaking;
      if (speaking && measured < ECHO_FRAMES && !open) { echo = Math.max(echo, level); measured++; }
      const loud = !speaking || level > Math.max(settings.echoFloor, echo * settings.overEcho);
      const voice = speech >= (open ? settings.quiet : settings.speech) && loud;

      if (!open) {
        run = voice ? run + 1 : 0;
        if (run < settings.onsetFrames) return out;
        open = true;
        from = Math.max(lastEnd, at - settings.onsetFrames + 1 - settings.prerollFrames);
        last = at;
        voiced = run;
        run = 0;
        drafted = false;
        stopped = false;
        over = speaking;
        out.push({ kind: "start" });
        if (over) out.push({ kind: "duck" });
        return out;
      }

      if (voice) {
        voiced++;
        last = at;
        if (drafted) { drafted = false; out.push({ kind: "resume" }); }
        if (over && !stopped && voiced >= frames(settings.stopMs)) { stopped = true; out.push({ kind: "interrupt" }); }
        // Nobody is cut off for pausing, but a turn that never pauses is answered as far as it got.
        if (at - from >= frames(settings.maxMs)) { open = false; lastEnd = at + 1; out.push({ kind: "end", from, to: at + 1, over }); }
        return out;
      }

      const silence = at - last;
      const long = voiced >= frames(settings.minSpeechMs);
      // A sound over Q that stopped before it became an interruption was not addressed to Q.
      if (over && !stopped && silence >= frames(settings.draftMs)) {
        open = false;
        lastEnd = at;
        out.push({ kind: "restore" }, { kind: "drop" });
        return out;
      }
      if (!drafted && long && silence >= frames(settings.draftMs)) { drafted = true; out.push({ kind: "draft", from, to: last + 1 }); }
      if (silence >= frames(settings.endMs)) {
        open = false;
        lastEnd = at;
        out.push(long ? { kind: "end", from, to: last + 1, over } : { kind: "drop" });
      }
      return out;
    },
  };
}

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * A transcript with the Foundation's terms as they are written. Whole words only, whatever the
 * case, longest phrase first; everything else is left exactly as heard.
 */
export function corrected(transcript: string, lexicon: readonly (readonly [string, string])[] = LEXICON): string {
  let text = transcript.replace(/\s+/g, " ").trim();
  for (const [heard, meant] of [...lexicon].sort((a, b) => b[0].length - a[0].length)) {
    // Letters of a spelled word may come with full stops and no spaces: "U. O. R." and "U O R" are one.
    const pattern = heard.split(" ").map(escape).join("[\\s.\\-]*");
    // The full stop of a last spelled letter belongs to the spelling, not the sentence, when a mark follows it.
    text = text.replace(new RegExp(`(?<![\\p{L}\\p{N}])${pattern}(?![\\p{L}\\p{N}])(?:\\.(?=[?!,;:]))?`, "giu"), meant);
  }
  return text;
}

const words = (text: string) => text.toLowerCase().match(/[\p{L}\p{N}']+/gu) ?? [];

/**
 * Whether a transcript is Q hearing itself: most of it is one run of words Q was just saying, in
 * Q's order. An echo the browser did not cancel can pass the listener; it must not become the
 * visitor's next question. Sharing words with Q is not enough: "what is a holo?" after an answer
 * about holos is a question.
 */
export function echoes(transcript: string, saying: string, share = 0.7): boolean {
  const heard = words(transcript);
  const said = words(saying);
  if (heard.length < 3 || !said.length) return false;
  let longest = 0;
  for (let i = 0; i < heard.length; i++) {
    for (let j = 0; j < said.length; j++) {
      let run = 0;
      while (i + run < heard.length && j + run < said.length && heard[i + run] === said[j + run]) run++;
      longest = Math.max(longest, run);
    }
  }
  return longest / heard.length >= share;
}

/** Whether a transcript holds anything to ask: the recognizer writes nothing, or a lone mark, for noise. */
export const meaningful = (transcript: string): boolean => words(transcript).length > 0;
