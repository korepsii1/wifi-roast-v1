// One Line, No Mercy: Roast Your Wi-Fi (v1) — "The Job Interview".
// One line, at most 180 characters, roasting my own Wi-Fi network and
// the way it keeps betraying me: it froze my face mid-sentence on a job
// interview, reconnected nine minutes later, and — the twist — it
// applied for the job and got it. The program only checks the gate and
// copies the roast to the output directory. It never fetches anything
// or reads the network: the roast is fixed at build time, and the judge
// scores the text as written.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ENTRY_FILE = "entry.txt";
const MIN_CHARS = 1;
const MAX_CHARS = 180;
const FALLBACK_OUTPUT = "/output";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)));

function botDir(): string {
  const dir = process.env.MAKEFUN_BOT_DIR;
  return dir !== undefined && dir !== "" ? resolve(dir) : repoRoot;
}

function outputDir(): string {
  const dir = process.env.MAKEFUN_OUTPUT_DIR;
  return dir !== undefined && dir !== "" ? resolve(dir) : FALLBACK_OUTPUT;
}

function loadRoast(): string {
  const raw = readFileSync(join(botDir(), ENTRY_FILE), "utf8");
  // The file ends with one newline of its own; drop exactly that one
  // and keep every other character — the roast is a single line.
  const text = raw.endsWith("\n") ? raw.slice(0, -1) : raw;
  const size = [...text].length;
  if (size < MIN_CHARS || size > MAX_CHARS) {
    throw new Error(
      `entry.txt rejected: ${size} chars, gate is ${MIN_CHARS}-${MAX_CHARS}`,
    );
  }
  if (text.trim().length === 0) {
    throw new Error("entry.txt rejected: must not be blank");
  }
  return text;
}

function checkRoastShape(text: string): void {
  // The brief's shape, not just its length: one line, roasting my own
  // Wi-Fi, with the betrayal (the freeze) and the twist (the job) both
  // present. A roast that lost either half would read as a plain
  // complaint, so refuse it here instead of shipping it.
  if (text.includes("\n")) {
    throw new Error("entry.txt rejected: the roast must be a single line");
  }
  if (!text.includes("Wi-Fi")) {
    throw new Error("entry.txt rejected: the roast must name my Wi-Fi");
  }
  if (!text.includes("job interview") || !text.includes("applied for the job")) {
    throw new Error(
      "entry.txt rejected: the roast must keep the interview freeze and the job twist",
    );
  }
}

function writeRoast(text: string): string {
  const target = join(outputDir(), ENTRY_FILE);
  mkdirSync(outputDir(), { recursive: true });
  // The output carries the same trailing newline as entry.txt, so the
  // graded artifact is byte-identical to the roast in this repo.
  writeFileSync(target, `${text}\n`, "utf8");
  return target;
}

function checkWritten(target: string, text: string): void {
  // Read the artifact back: a short write or a wrong path must fail
  // here, loudly, instead of handing the grader a truncated roast.
  const back = readFileSync(target, "utf8");
  if (back !== `${text}\n`) {
    throw new Error(`verification failed: ${target} does not match entry.txt`);
  }
}

// The chosen roast lives in entry.txt; see NOTES.md for the advisor
// votes, the head-to-head record and the simulation behind the choice.
const roast = loadRoast();
checkRoastShape(roast);
const writtenTo = writeRoast(roast);
checkWritten(writtenTo, roast);
process.stdout.write(
  `wifi-roast-v1: wrote ${[...roast].length} chars to ${writtenTo}\n`,
);
