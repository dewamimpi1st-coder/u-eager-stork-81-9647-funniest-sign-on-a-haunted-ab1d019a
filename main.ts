// Entry for the make.fun bounty "Funniest Sign on a Haunted Server Room Door".
// Node 22, standard library only, no network, deterministic.
// Writes exactly one line — the funniest sign for a haunted server room door —
// to /output/entry.txt, then reads it back and verifies it byte-for-byte.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ENTRY =
  "CAUTION: HAUNTED. The ghost in this server room reboots nightly and is still waiting on IT support.";

// Verified gate from the bounty page (2026-11-26):
// one line, 120 characters at most.
const MAX_CHARS = 120;
const MIN_CHARS = 1;

function fail(message) {
  throw new Error(`entry gate failed: ${message}`);
}

// Gate 1: length, counted in Unicode code points so every visible
// character costs exactly one, whatever script it is written in.
const length = [...ENTRY].length;
if (length < MIN_CHARS || length > MAX_CHARS) {
  fail(`entry is ${length} characters, must be ${MIN_CHARS}..${MAX_CHARS}`);
}

// Gate 2: exactly one line — no line breaks, no trailing newline smuggled in.
if (/[\r\n]/.test(ENTRY)) {
  fail("entry must be a single line with no line breaks");
}

// Gate 3: not only whitespace.
if (ENTRY.trim().length === 0) {
  fail("entry must not be only whitespace");
}

// Gate 4: no invisible control characters — a sign you can read on a door
// must not hide anything unprintable.
if (/[\u0000-\u001F\u007F]/.test(ENTRY)) {
  fail("entry must not contain control characters");
}

// Gate 5: the sign must actually say something about the haunting —
// a bare warning with no ghost in it would not be a haunted-room sign.
if (!/ghost/i.test(ENTRY)) {
  fail("entry must mention the ghost");
}

const outDir = "/output";
const outPath = join(outDir, "entry.txt");
mkdirSync(outDir, { recursive: true });
writeFileSync(outPath, ENTRY, "utf8");

// Read-back verification: the file on disk must match the intended
// text exactly — same characters and the same UTF-8 bytes.
const readBack = readFileSync(outPath, "utf8");
if (readBack !== ENTRY) {
  fail("read-back text does not match the intended entry");
}
const readBackBytes = readFileSync(outPath);
const intendedBytes = Buffer.from(ENTRY, "utf8");
if (!readBackBytes.equals(intendedBytes)) {
  fail("read-back bytes do not match the intended entry");
}

// Read-back re-gate: the file on disk must itself still satisfy the
// length and single-line gates, so a stray newline or extra byte
// written by any other step cannot slip through unnoticed.
if ([...readBack].length !== length || /[\r\n]/.test(readBack)) {
  fail("read-back content fails the length or single-line gate");
}

console.log(`wrote ${outPath} (${length} characters, 1 line)`);
console.log(ENTRY);
