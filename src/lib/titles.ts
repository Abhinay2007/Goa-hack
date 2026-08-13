export const BUILDER_TITLES = [
  "THE NIGHT OWL",
  "THE SHIPPER",
  "THE SYSTEM BREAKER",
  "THE PRODUCT ALCHEMIST",
  "THE DEBUGGER",
  "THE PIXEL ARCHITECT",
  "THE AI TINKERER",
  "THE CODE NOMAD",
  "THE LAST-MINUTE SHIPPER",
  "THE STACK WIZARD",
  "THE LATENCY HUNTER",
  "THE DEMO WHISPERER",
  "THE COCONUT COMPILER",
  "THE 4AM COMMITTER",
];

function hash(str: string) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

/** Deterministic within a session: same seed always maps to the same title. */
export function titleForSeed(seed: string): string {
  return BUILDER_TITLES[hash(seed) % BUILDER_TITLES.length] ?? "THE BUILDER";
}

export function sessionSerial() {
  const n = Math.floor(Math.random() * 9000) + 1000;
  const l = "ABCDEFGHJKMNPQRSTVWXYZ";
  const pick = () => l.charAt(Math.floor(Math.random() * l.length));
  return `GOA-26-${pick()}${pick()}${n}`;
}