// A spoken conversation, as the panel that shows it holds it. One button starts it and ends it.
// Until it is pressed Q writes and is silent, and nothing of the voice is fetched: not its code,
// not its models. Pressed, Q greets, says what it writes, and listens once the microphone is allowed.
import { useCallback, useEffect, useRef, useState } from "react";
import type { OrbMode } from "../QOrb";
import type { Voice, VoiceHost, VoiceView } from "./voice";

const OFF: VoiceView = { state: "off", mic: false, citing: [] };

/** The orb's state for each state of the conversation. */
const ORB: Record<VoiceView["state"], OrbMode> = { off: "idle", starting: "thinking", idle: "idle", listening: "listening", hearing: "listening", thinking: "thinking", speaking: "speaking" };

/** What the conversation is doing, in words, for a reader who cannot see or hear it. */
const SAID: Record<VoiceView["state"], string> = { off: "", starting: "Voice is starting", idle: "Q answers aloud", listening: "Q is listening", hearing: "Q hears you", thinking: "Q is thinking", speaking: "Q is speaking" };

/** Q greets once in a tab. That it has is kept in this browser, and nowhere else. */
const GREETED = "q.greeted";
const kept = (key: string): string | null => { try { return window.sessionStorage.getItem(key); } catch { return null; } };
const keep = (key: string, value: string) => { try { window.sessionStorage.setItem(key, value); } catch { /* a browser that keeps nothing still works */ } };

/** What the panel gives: its host, and whether nothing has been asked yet. */
export type PanelHost = Omit<VoiceHost, "greets" | "greeted"> & { fresh(): boolean };

export function useVoice(host: PanelHost | null, active = true) {
  const [view, setView] = useState<VoiceView>(OFF);
  // Pressed: true from the click itself, before any of the voice has arrived.
  const [on, setOn] = useState(false);
  const voice = useRef<Voice | null>(null);
  // Counts the times the conversation was ended: a start that finishes after one of them was for a page that has moved on.
  const ended = useRef(0);
  const hostRef = useRef(host);
  hostRef.current = host;

  const stop = useCallback(() => { ended.current++; voice.current?.stop(); voice.current = null; setOn(false); setView(OFF); }, []);

  const start = useCallback(async () => {
    const at = hostRef.current;
    if (!at || voice.current) return;
    const since = ended.current;
    setOn(true);
    // Nothing has arrived yet: the button shows that from the press itself.
    setView({ ...OFF, state: "starting", loading: 0 });
    try {
      const { Voice } = await import("./voice");
      if (ended.current !== since) return;
      const made = new Voice({
        client: at.client, labelOf: at.labelOf, kernel: () => hostRef.current?.kernel(),
        // Each call reads the page as it is now, so a turn begun now is added by the panel as it is now.
        begin: (question) => (hostRef.current ?? at).begin(question),
        // Q greets a visitor once: before they have asked anything, and not again in this tab.
        greets: () => (hostRef.current?.fresh() ?? false) && kept(GREETED) === null,
        greeted: () => keep(GREETED, "1"),
      }, setView);
      voice.current = made;
      if (import.meta.env.DEV) (window as unknown as { __qVoice?: Voice }).__qVoice = made;
      await made.start(true);
      if (ended.current === since) await made.listen();
    } catch {
      if (ended.current !== since) return;
      voice.current?.stop();
      voice.current = null;
      setOn(false);
      setView({ ...OFF, note: "Voice could not start in this browser." });
    }
  }, []);

  // The conversation ends with the panel that holds it.
  const open = host !== null && active;
  useEffect(() => { if (!open) stop(); }, [open, stop]);
  useEffect(() => stop, [stop]);

  // Escape stops Q mid-sentence, wherever the focus is.
  useEffect(() => {
    if (!on) return;
    const key = (event: KeyboardEvent) => { if (event.key === "Escape") voice.current?.interrupt(); };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [on]);

  return {
    view,
    /** Whether the voice conversation is on. */
    on,
    orb: ORB[view.state],
    status: SAID[view.state],
    /** The one control: start the conversation, or end it. */
    toggle: () => (on ? stop() : void start()),
    /** Ask in the conversation: the answer is said aloud. False while there is none, and the question is asked the written way. */
    ask: (question: string): boolean => { voice.current?.ask(question); return voice.current !== null; },
    interrupt: () => voice.current?.interrupt(),
    level: useCallback(() => voice.current?.level() ?? 0, []),
  };
}
