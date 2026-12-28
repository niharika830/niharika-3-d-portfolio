/** Small page-wide signals, so distant parts of the page can react to each other. */
type Signals = {
  /** The chat started or stopped working on an answer. */
  thinking: boolean;
  /** Open the hidden terminal. */
  terminal: true;
  /** Put a question into the chat and send it. */
  ask: string;
};

export function emit<K extends keyof Signals>(name: K, detail: Signals[K]) {
  window.dispatchEvent(new CustomEvent(`site:${name}`, { detail }));
}

export function listen<K extends keyof Signals>(name: K, handler: (detail: Signals[K]) => void) {
  const wrapped = (event: Event) => handler((event as CustomEvent<Signals[K]>).detail);
  window.addEventListener(`site:${name}`, wrapped);
  return () => window.removeEventListener(`site:${name}`, wrapped);
}
