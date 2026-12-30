// The microphone, as 32 ms frames at 16 kHz, sent straight from the audio thread to the worker that
// listens. Whatever rate the device records at, each output sample is the mean of the input samples
// it spans, which is enough of a filter for speech. Nothing is kept here and nothing leaves the page.
class Capture extends AudioWorkletProcessor {
  constructor() {
    super();
    this.frame = new Float32Array(512);
    this.filled = 0;
    this.step = sampleRate / 16000;
    this.due = this.step;
    this.sum = 0;
    this.count = 0;
    this.out = null;
    this.port.onmessage = (event) => { if (event.data && event.data.port) this.out = event.data.port; };
  }

  process(inputs) {
    const input = inputs[0] && inputs[0][0];
    if (!input || !this.out) return true;
    for (let i = 0; i < input.length; i++) {
      this.sum += input[i];
      this.count++;
      this.due -= 1;
      if (this.due > 0) continue;
      this.due += this.step;
      this.frame[this.filled++] = this.sum / this.count;
      this.sum = 0;
      this.count = 0;
      if (this.filled < 512) continue;
      this.out.postMessage(this.frame);
      this.frame = new Float32Array(512);
      this.filled = 0;
    }
    return true;
  }
}

registerProcessor("q-capture", Capture);
