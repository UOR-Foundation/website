// A spoken conversation, as the panel that shows it holds it. The voice's code and its models are
// fetched only when the visitor starts it: until then this is one small button and nothing else.
import { useCallback, useEffect, useRef, useState } from "react";
import type { OrbMode } from "../QOrb";
import type { Voice, VoiceHost, VoiceView } from "./voice";

const OFF: VoiceView = { state: "off", mic: false, citing: [] };

/** The orb's state for each state of the conversation. */
const ORB: Record<VoiceView["state"], OrbMode> = { off: "idle", starting: "thinking", idle: "idle", listening: "listening", hearing: "listening", thinking: "thinking", speaking: "speaking" };

/** What the conversation is doing, in words, for a reader who cannot see or hear it. */
const SAID: Record<VoiceView["state"], string> = { off: "", starting: "Voice is starting", idle: "Q answers aloud", listening: "Q is listening", hearing: "Q hears you", thinking: "Q is thinking", speaking: "Q is speaking" };

/**
 * A spoken conversation, for the panel that shows it. The voice's code and its models are fetched
 * only when the visitor starts it: until then this is one small button and nothing else.
 */
export function useVoice(host: VoiceHost | null) {
  const [view, setView] = useState<VoiceView>(OFF);
  const voice = useRef<Voice | null>(null);
  const hostRef = useRef(host);
  hostRef.current = host;

  const stop = useCallback(() => { voice.current?.stop(); voice.current = null; setView(OFF); }, []);
  const start = useCallback(async () => {
    const at = hostRef.current;
    if (!at || voice.current) return;
    setView({ ...OFF, state: "starting" });
    try {
      const { Voice } = await import("./voice");
      // Each call reads the page's current callbacks, so a turn begun now is added by the panel as it is now.
      const made = new Voice({ client: at.client, labelOf: at.labelOf, kernel: () => hostRef.current?.kernel(), begin: (question) => (hostRef.current ?? at).begin(question) }, setView);
      voice.current = made;
      if (import.meta.env.DEV) (window as unknown as { __qVoice?: Voice }).__qVoice = made;
      await made.start();
    } catch {
      voice.current = null;
      setView({ ...OFF, note: "Voice could not start in this browser." });
    }
  }, []);

  useEffect(() => stop, [stop]);
  // Escape stops Q mid-sentence, wherever the focus is.
  const on = view.state !== "off";
  useEffect(() => {
    if (!on) return;
    const key = (event: KeyboardEvent) => { if (event.key === "Escape") voice.current?.interrupt(); };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [on]);

  return {
    view,
    on,
    orb: ORB[view.state],
    status: SAID[view.state],
    toggle: () => (voice.current ? stop() : void start()),
    ask: (question: string) => voice.current?.ask(question),
    interrupt: () => voice.current?.interrupt(),
    level: useCallback(() => voice.current?.level() ?? 0, []),
  };
}
