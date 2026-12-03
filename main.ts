/**
 * make.fun entry — "Name the Final Boss"
 * (competition u-shino-name-the-final-boss-bba81f6d)
 *
 * The entry is one original final-boss name, written by this program to
 * entry.txt. The name was chosen against the judge's brief, in order:
 *   1. one to three words and nothing else;
 *   2. epic when said aloud — the title a last encounter deserves;
 *   3. memorable — a player can repeat it days later and it still lands;
 *   4. fits a final boss — scale, power and menace without explaining itself;
 *   5. fresh — not a blend of familiar fantasy / sci-fi name parts.
 *
 * "The Godless Hour" — the hour when the gods are gone and something else
 * keeps the time. Three words, a hard spoken rhythm, an ending that sounds
 * like a boss fight rather than a description of one.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The name. One line, one to three words, nothing else.
const BOSS_NAME = "The Godless Hour";

// Famous final-boss names (and the generic label itself) that the entry
// must never reproduce: the name has to be ours, not a copy of a known one.
const KNOWN_BOSS_NAMES = [
  "ganon",
  "sephiroth",
  "bowser",
  "giygas",
  "the final boss",
  "final boss",
  "sauron",
  "diablo",
  "malenia",
  "the elden beast",
  "the ender dragon",
  "wither",
  "m bison",
  "sin",
  "lavos",
  "zeromus",
  "kefka",
  "mithrix",
];

// Words that would make the name a blend of familiar fantasy / sci-fi parts
// rather than something fresh. The gate refuses the entry if any of them
// shows up as a whole word in the name.
const CLICHE_WORDS = [
  "shadow",
  "dark",
  "void",
  "doom",
  "death",
  "demon",
  "dragon",
  "king",
  "lord",
  "eternal",
  "chaos",
  "abyss",
  "nightmare",
  "soul",
  "blood",
  "hell",
  "fallen",
  "ancient",
  "supreme",
  "ultimate",
];

/**
 * verifyGate — the entry's own originality gate, run before anything is
 * written. Any failure exits non-zero, so a bad name can never ship.
 * Mirrors the sealed gate (UTF-8 text, 1 to 60 characters, not only
 * whitespace) and adds the judge's own brief on top of it.
 */
function verifyGate(name: string): void {
  const failures: string[] = [];

  if (name.length < 1 || name.length > 60) {
    failures.push(`length ${name.length} is outside 1-60 characters`);
  }
  if (name.trim().length === 0) {
    failures.push("name is only whitespace");
  }
  if (name !== name.trim()) {
    failures.push("name has leading or trailing whitespace");
  }
  if (name.includes("\n") || name.includes("\r") || name.includes("\t")) {
    failures.push("name must be a single line with no control characters");
  }

  const words = name.trim().split(/\s+/);
  if (words.length < 1 || words.length > 3) {
    failures.push(`name has ${words.length} words, must be 1-3`);
  }

  const lowered = words.map((w) => w.toLowerCase());
  for (const cliche of CLICHE_WORDS) {
    if (lowered.includes(cliche)) {
      failures.push(`name reuses the cliche word "${cliche}"`);
    }
  }

  // Every word must carry letters; a word of pure punctuation is not a name.
  for (const word of words) {
    if (!/[a-z]/i.test(word)) {
      failures.push(`word "${word}" has no letters`);
    }
  }

  // No digits: a boss name is words, not a code or a version number.
  if (/\d/.test(name)) {
    failures.push("name must not contain digits");
  }

  // No word twice: "Hour Hour Hour" is a chant, not a name.
  const seen = new Set<string>();
  for (const word of lowered) {
    if (seen.has(word)) {
      failures.push(`word "${word}" is repeated`);
    }
    seen.add(word);
  }

  // Title case: each word starts with a capital, the way a boss title is
  // presented on screen.
  for (const word of words) {
    if (word[0] !== word[0].toUpperCase()) {
      failures.push(`word "${word}" does not start with a capital letter`);
    }
  }

  // Never reproduce a famous final-boss name or the generic label itself.
  const normalized = name.trim().toLowerCase().replace(/\s+/g, " ");
  for (const known of KNOWN_BOSS_NAMES) {
    if (normalized === known || normalized.includes(known)) {
      failures.push(`name copies the known boss name "${known}"`);
    }
  }

  if (failures.length > 0) {
    for (const failure of failures) {
      console.error(`verifyGate: FAIL — ${failure}`);
    }
    process.exit(1);
  }
  console.error(`verifyGate: PASS — "${name}" (${words.length} words, ${name.length} chars)`);
}

const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outputDir, { recursive: true });

verifyGate(BOSS_NAME);

const entryPath = join(outputDir, "entry.txt");
writeFileSync(entryPath, BOSS_NAME, "utf8");

// Deterministic output check: what was written must be byte-identical to
// the name the gate just passed, nothing more and nothing less.
const written = readFileSync(entryPath, "utf8");
if (written !== BOSS_NAME) {
  console.error("verifyGate: FAIL — entry.txt differs from the gated name");
  process.exit(1);
}
if (Buffer.byteLength(written, "utf8") !== Buffer.byteLength(BOSS_NAME, "utf8")) {
  console.error("verifyGate: FAIL — entry.txt byte length differs from the gated name");
  process.exit(1);
}
console.error(
  `verifyGate: PASS — entry.txt is byte-identical (${Buffer.byteLength(written, "utf8")} bytes)`,
);

console.log(BOSS_NAME);
