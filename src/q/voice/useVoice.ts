// A spoken conversation, as the panel that shows it holds it. Q's voice is on unless the visitor
// turned it off: Q says what it writes, from the moment the panel is ready and shown. Q's hearing
// starts only when the visitor presses the microphone. The voice's code is fetched with the panel's
// first use of it, never with the page.
import { useCallback, useEffect, useRef, useState } from "react";
import type { OrbMode } from "../QOrb";
import type { Voice, VoiceHost, VoiceView } from "./voice";

const OFF: VoiceView = { state: "off", mic: false, citing: [] };

/** The orb's state for each state of the conversation. */
const ORB: Record<VoiceView["state"], OrbMode> = { off: "idle", starting: "thinking", idle: "idle", listening: "listening", hearing: "listening", thinking: "thinking", speaking: "speaking" };

/** What the conversation is doing, in words, for a reader who cannot see or hear it. */
const SAID: Record<VoiceView["state"], string> = { off: "", starting: "Q's hearing is starting", idle: "Q is ready", listening: "Q is listening", hearing: "Q hears you", thinking: "Q is thinking", speaking: "Q is speaking" };

/** Where the visitor's choice is kept: in this browser, and nowhere else. */
const CHOICE = "q.audio";
const GREETED = "q.greeted";
const kept = (store: "localStorage" | "sessionStorage", key: string): string | null => { try { return window[store].getItem(key); } catch { return null; } };
const keep = (store: "localStorage" | "sessionStorage", key: string, value: string) => { try { window[store].setItem(key, value); } catch { /* a browser that keeps nothing still works */ } };

/**
 * Whether Q speaks when the visitor has not said: yes, unless their browser asks sites to save
 * data or the connection is a slow mobile one, where a 65 MB voice is not a fair default.
 */
export function audioByDefault(connection: { saveData?: boolean; effectiveType?: string } | undefined = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection): boolean {
  return !(connection?.saveData || /(^|-)2g$/.test(connection?.effectiveType ?? ""));
}

/** What the panel gives: its host, and whether nothing has been asked yet. */
export type PanelHost = Omit<VoiceHost, "greets" | "greeted"> & { fresh(): boolean };

export function useVoice(host: PanelHost | null, active = true) {
  const [view, setView] = useState<VoiceView>(OFF);
  const [audio, setAudio] = useState<boolean>(() => { const choice = kept("localStorage", CHOICE); return choice ? choice === "on" : audioByDefault(); });
  const voice = useRef<Voice | null>(null);
  const starting = useRef<Promise<Voice | null> | null>(null);
  // Counts the times Q was silenced: a start that finishes after one of them was for a page that has moved on.
  const silenced = useRef(0);
  const hostRef = useRef(host);
  hostRef.current = host;

  const silence = useCallback(() => { silenced.current++; voice.current?.stop(); voice.current = null; starting.current = null; setView(OFF); }, []);

  /** Q's voice, started if it is not: the code is fetched now, and Q's voice begins to arrive. */
  const ensure = useCallback((): Promise<Voice | null> => {
    const at = hostRef.current;
    if (voice.current) return Promise.resolve(voice.current);
    if (!at) return Promise.resolve(null);
    const since = silenced.current;
    starting.current ??= (async () => {
      const { Voice } = await import("./voice");
      if (silenced.current !== since) return null;
      const made = new Voice({
        client: at.client, labelOf: at.labelOf, kernel: () => hostRef.current?.kernel(),
        // Each call reads the page as it is now, so a turn begun now is added by the panel as it is now.
        begin: (question) => (hostRef.current ?? at).begin(question),
        // Q greets a visitor once: before they have asked anything, and not again in this tab.
        greets: () => (hostRef.current?.fresh() ?? false) && kept("sessionStorage", GREETED) === null,
        greeted: () => keep("sessionStorage", GREETED, "1"),
      }, setView);
      voice.current = made;
      await made.start();
      // Silenced while it was starting: it stays silent.
      if (silenced.current !== since) { made.stop(); return null; }
      if (import.meta.env.DEV) (window as unknown as { __qVoice?: Voice }).__qVoice = made;
      return made;
    })().catch(() => { if (silenced.current === since) { starting.current = null; voice.current = null; setView({ ...OFF, note: "Q's voice could not start in this browser." }); } return null; });
    return starting.current;
  }, []);

  // On by default: Q has its voice as soon as the panel is ready and shown, and loses it when the panel closes.
  const ready = host !== null;
  useEffect(() => {
    if (ready && active && audio) void ensure();
    else silence();
  }, [ready, active, audio, ensure, silence]);
  useEffect(() => silence, [silence]);

  // Escape stops Q mid-sentence, wherever the focus is.
  const on = view.state !== "off";
  useEffect(() => {
    if (!on) return;
    const key = (event: KeyboardEvent) => { if (event.key === "Escape") voice.current?.interrupt(); };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [on]);

  const choose = (next: boolean) => { keep("localStorage", CHOICE, next ? "on" : "off"); setAudio(next); };

  return {
    view,
    /** Whether Q says what it writes. */
    audio,
    on,
    orb: ORB[view.state],
    status: SAID[view.state],
    /** Turn Q's voice on or off. Off also closes the microphone. */
    toggleAudio: () => choose(!audio),
    /** Open or close the microphone. Opening it turns Q's voice on: a conversation is spoken both ways. */
    toggleMic: async () => {
      if (voice.current && view.mic) return voice.current.unlisten();
      if (!audio) choose(true);
      await (await ensure())?.listen();
    },
    /** Ask aloud. False when Q has no voice here, and the question should be asked the written way. */
    ask: async (question: string): Promise<boolean> => {
      const mine = await ensure();
      mine?.ask(question);
      return mine !== null;
    },
    interrupt: () => voice.current?.interrupt(),
    level: useCallback(() => voice.current?.level() ?? 0, []),
  };
}
