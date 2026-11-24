// What Q says is on the page as it is said. The voice says a stretch of a text; the page shows that
// stretch over the time it takes to say, and exactly to its end once it has been heard. How long a
// stretch takes is known for a clip, and learned for speech from the stretches before it.

/** A text shown as far as the voice has got. `show` is given how many characters are visible, or undefined for all of them. */
export class Reveal {
  /** Milliseconds per shown character: this voice's pace, corrected by every stretch heard. */
  pace = 80;
  #show: (front: number | undefined) => void;
  #timer: ReturnType<typeof setInterval> | undefined;
  #front = 0;
  #stretch?: { from: number; to: number; at: number; known: boolean };
  #lasts = 0;

  constructor(show: (front: number | undefined) => void) { this.#show = show; }

  /** How far the text is shown. */
  get front(): number { return this.#front; }

  /** The voice begins a stretch that ends at `to` characters, and lasts `ms` when that is known. */
  begin(to: number, ms?: number, now: number = performance.now()): void {
    clearInterval(this.#timer);
    const from = Math.min(this.#front, to);
    const lasts = ms ?? Math.max(240, (to - from) * this.pace);
    this.#stretch = { from, to, at: now, known: ms !== undefined };
    this.#show(Math.floor(from));
    this.#timer = setInterval(() => this.tick(), 40);
    this.#lasts = lasts;
  }

  /** Show as much of the stretch as should have been said by now. */
  tick(now: number = performance.now()): void {
    const stretch = this.#stretch;
    if (!stretch) return;
    this.#front = Math.min(stretch.to, stretch.from + ((stretch.to - stretch.from) * (now - stretch.at)) / this.#lasts);
    this.#show(Math.floor(this.#front));
  }

  /** The stretch has been heard to its end: all of it is shown, and the pace is corrected by how long it took. */
  end(now: number = performance.now()): void {
    const stretch = this.#stretch;
    if (!stretch) return;
    clearInterval(this.#timer);
    const length = stretch.to - stretch.from;
    if (!stretch.known && length >= 12) this.pace = Math.min(140, Math.max(40, 0.6 * this.pace + (0.4 * (now - stretch.at)) / length));
    this.#front = stretch.to;
    this.#stretch = undefined;
    this.#show(stretch.to);
  }

  /** A stretch that was written and not said, because Q had no voice yet: it counts as shown. */
  skip(to: number): void {
    this.#front = Math.max(this.#front, to);
  }

  /** Nothing more will be said: everything written is shown. */
  done(): void {
    clearInterval(this.#timer);
    this.#stretch = undefined;
    this.#show(undefined);
  }
}
