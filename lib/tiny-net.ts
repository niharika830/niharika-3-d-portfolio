/** A neural network small enough to train in the browser: 2 inputs, two hidden tanh layers, 1 output. */
export type Point = { x: number; y: number; label: 0 | 1 };

type Layer = { inputs: number; outputs: number; w: Float64Array; m: Float64Array; v: Float64Array; g: Float64Array };

const layer = (inputs: number, outputs: number): Layer => {
  const size = (inputs + 1) * outputs;
  const w = Float64Array.from({ length: size }, () => (Math.random() * 2 - 1) * Math.sqrt(3 / inputs));
  return { inputs, outputs, w, m: new Float64Array(size), v: new Float64Array(size), g: new Float64Array(size) };
};

export class TinyNet {
  layers: Layer[];
  steps = 0;

  constructor(hidden = 12) {
    this.layers = [layer(2, hidden), layer(hidden, hidden), layer(hidden, 1)];
  }

  get size() {
    return this.layers.reduce((sum, entry) => sum + entry.w.length, 0);
  }

  /** Activations of every layer; the last one is the probability of class 1. */
  private forward(x: number, y: number) {
    // Inputs are scaled up a little so sharp boundaries are easier to learn.
    const all: Float64Array[] = [Float64Array.of(x * 2, y * 2)];
    this.layers.forEach(({ inputs, outputs, w }, depth) => {
      const input = all[depth];
      const out = new Float64Array(outputs);
      for (let o = 0; o < outputs; o++) {
        let sum = w[o * (inputs + 1) + inputs];
        for (let i = 0; i < inputs; i++) sum += w[o * (inputs + 1) + i] * input[i];
        out[o] = depth === this.layers.length - 1 ? 1 / (1 + Math.exp(-sum)) : Math.tanh(sum);
      }
      all.push(out);
    });
    return all;
  }

  predict(x: number, y: number) {
    return this.forward(x, y)[this.layers.length][0];
  }

  /** One pass over all points with the Adam optimiser. Returns the average loss. */
  train(points: Point[], rate = 0.02) {
    if (!points.length) return 0;
    let loss = 0;
    for (const entry of this.layers) entry.g.fill(0);

    for (const point of points) {
      const all = this.forward(point.x, point.y);
      const guess = all[all.length - 1][0];
      loss -= Math.log(Math.max(1e-9, point.label ? guess : 1 - guess));
      let delta = Float64Array.of(guess - point.label);
      for (let depth = this.layers.length - 1; depth >= 0; depth--) {
        const { inputs, outputs, w, g } = this.layers[depth];
        const input = all[depth];
        const next = new Float64Array(inputs);
        for (let o = 0; o < outputs; o++) {
          const row = o * (inputs + 1);
          for (let i = 0; i < inputs; i++) {
            g[row + i] += delta[o] * input[i];
            next[i] += delta[o] * w[row + i];
          }
          g[row + inputs] += delta[o];
        }
        // Derivative of tanh for the layer below.
        for (let i = 0; i < inputs; i++) next[i] *= 1 - input[i] * input[i];
        delta = next;
      }
    }

    this.steps++;
    const fixM = 1 - 0.9 ** this.steps;
    const fixV = 1 - 0.999 ** this.steps;
    for (const { w, m, v, g } of this.layers) {
      for (let i = 0; i < w.length; i++) {
        const grad = g[i] / points.length;
        m[i] = 0.9 * m[i] + 0.1 * grad;
        v[i] = 0.999 * v[i] + 0.001 * grad * grad;
        w[i] -= (rate * (m[i] / fixM)) / (Math.sqrt(v[i] / fixV) + 1e-8);
      }
    }
    return loss / points.length;
  }

  accuracy(points: Point[]) {
    if (!points.length) return 0;
    return points.filter((point) => (this.predict(point.x, point.y) > 0.5 ? 1 : 0) === point.label).length / points.length;
  }
}

const jitter = (amount: number) => (Math.random() - 0.5) * amount;

/** Ready-made puzzles. Coordinates run from -1 to 1. */
export const puzzles: Record<"ring" | "corners" | "spiral", () => Point[]> = {
  ring: () =>
    Array.from({ length: 90 }, (_, i) => {
      const label = (i % 2) as 0 | 1;
      const angle = Math.random() * Math.PI * 2;
      const radius = label ? Math.random() * 0.35 : 0.6 + Math.random() * 0.25;
      return { x: Math.cos(angle) * radius, y: Math.sin(angle) * radius, label };
    }),
  corners: () =>
    Array.from({ length: 90 }, () => {
      const x = Math.random() * 1.7 - 0.85;
      const y = Math.random() * 1.7 - 0.85;
      return { x: x + Math.sign(x) * 0.06, y: y + Math.sign(y) * 0.06, label: x * y > 0 ? 1 : 0 };
    }),
  spiral: () =>
    Array.from({ length: 120 }, (_, i) => {
      const label = (i % 2) as 0 | 1;
      const along = Math.floor(i / 2) / 60;
      const angle = along * Math.PI * 2.6 + label * Math.PI;
      const radius = 0.1 + along * 0.78;
      return { x: Math.cos(angle) * radius + jitter(0.03), y: Math.sin(angle) * radius + jitter(0.03), label };
    }),
};
