// warning-labels-02 — one machine-written warning label, one sentence.
// The label is assembled from parts, not pasted as a single literal:
// a watcher, a witnessed demand, a duration, and a punchline reaction.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LABEL_PREFIX = "WARNING:";
const WATCHER = "This unit";
const WITNESSED_ACT = "watched its owner demand brutal honesty";
const ELAPSED = "forty minutes";
const REACTION = "arguing with the answer";

function joinClauses(head: string, tail: string): string {
  return `${head}, then spend ${ELAPSED} ${tail}.`;
}

function buildLabel(): string {
  const observation = `${WATCHER} ${WITNESSED_ACT}`;
  return `${LABEL_PREFIX} ${joinClauses(observation, REACTION)}`;
}

function isSingleSentence(text: string): boolean {
  const trimmed = text.trim();
  if (!trimmed.endsWith(".")) return false;
  const body = trimmed.slice(0, -1);
  return !/[.!?]/.test(body);
}

function validateLabel(text: string): void {
  if (!text.startsWith(`${LABEL_PREFIX} `)) {
    throw new Error(`label must start with "${LABEL_PREFIX} "`);
  }
  if (/\s{2,}/.test(text)) {
    throw new Error("label must not contain consecutive spaces");
  }
  if (text.length < 1 || text.length > 200) {
    throw new Error(`label must be 1-200 chars, got ${text.length}`);
  }
  if (!isSingleSentence(text)) {
    throw new Error("label must be exactly one sentence");
  }
  const words = text.toLowerCase().match(/[a-z]+/g) ?? [];
  const counts = new Map<string, number>();
  for (const word of words) counts.set(word, (counts.get(word) ?? 0) + 1);
  // v1 lost in round 2 for repeating one word three times — no word may
  // appear three or more times in the label.
  for (const [word, count] of counts) {
    if (count >= 3) throw new Error(`word "${word}" repeats ${count}x`);
  }
}

function main(): void {
  const label = buildLabel();
  validateLabel(label);
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outputDir, { recursive: true });
  // No trailing newline: the file holds exactly the sentence, byte for byte
  // (the v1 entry that passed the gate wrote it the same way).
  writeFileSync(join(outputDir, "entry.txt"), label, "utf8");
  console.log(`wrote ${label.length}-char label to ${join(outputDir, "entry.txt")}`);
}

main();
