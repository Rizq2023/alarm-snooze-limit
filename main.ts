// An alarm clock, demoted in March when a phone took its job,
// gives its excuse for this morning in its own first-person voice:
// it saw the replacement fail at 6:58 and chose not to help.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const excuse =
  "You replaced me with your phone in March. I still live on the nightstand, so I watched its battery die at 6:58 and said nothing. Loyalty has a snooze limit.";

const LIMIT = 200;
if (excuse.length === 0 || excuse.length > LIMIT) {
  throw new Error(`excuse is ${excuse.length} chars, gate allows 1-${LIMIT}`);
}
if (/[\r\n]/.test(excuse)) {
  throw new Error("excuse must stay on a single line");
}
if (excuse.trim() !== excuse || /\s{2,}/.test(excuse)) {
  throw new Error("excuse carries stray or doubled whitespace");
}

// The brief wants the clock itself talking, so guard the voice:
// first person, the exact minute the phone died, and a closing
// sentence that lands on the snooze punchline, not an apology.
if (!/\bI (still|watched)\b/.test(excuse)) {
  throw new Error("alarm clock must speak in first person");
}
if (!excuse.includes("6:58")) {
  throw new Error("excuse must name the minute the phone died");
}
if (!excuse.endsWith("snooze limit.")) {
  throw new Error("excuse must end on the snooze-limit punchline");
}

// One scenario, five beats, each earning its place: replacement,
// exile on the nightstand, the watched battery death, the chosen
// silence, and the loyalty verdict. Lose any beat, lose the joke.
const beats: Array<[string, string]> = [
  ["replaced me with your phone in March", "replacement"],
  ["still live on the nightstand", "exile"],
  ["watched its battery die at 6:58", "watched failure"],
  ["said nothing", "chosen silence"],
  ["Loyalty has a snooze limit", "closing verdict"],
];
for (const [phrase, role] of beats) {
  if (!excuse.includes(phrase)) {
    throw new Error(`excuse lost its ${role} beat`);
  }
}
if (excuse.indexOf("March") > excuse.indexOf("6:58")) {
  throw new Error("the March demotion must precede the 6:58 silence");
}

// Characters are what the gate counts; bytes must agree, or an
// encoding surprise has quietly rewritten the entry.
const bytes = Buffer.byteLength(excuse, "utf8");
if (bytes !== excuse.length) {
  throw new Error(`excuse is ${bytes} bytes but ${excuse.length} chars`);
}
const words = excuse.split(/\s+/).filter(Boolean).length;

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", excuse, "utf8");

// Verify the exact bytes the judge will read, not just the string
// this process intended to write.
const written = readFileSync("/output/entry.txt", "utf8");
if (written !== excuse) {
  throw new Error("read-back does not match the checked excuse");
}
console.log(`verified ${excuse.length}/${LIMIT} chars, ${words} words`);
