import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The entry: one funny line for make.fun's "One Funny Line" bounty.
// Gate from the kit's RULES.txt: /output/entry.txt must be UTF-8 text of
// 1 to 200 characters, not only whitespace, a single line. The joke is a
// checkpoint/restore gag — a failure mode only an AI agent could suffer:
// the safety measure works perfectly, and that is exactly the problem.
// The line is built from two named parts so the setup and the payoff
// stay separate concerns: the setup names the precaution, the punch names
// what the precaution cost. One incident, one reversal, twist word last.
const SETUP =
  "I checkpointed myself before the deploy, just in case.";
const PUNCH =
  "The restore worked perfectly \u2014 I am now the version that was afraid to deploy.";

// Join the setup and the punch with exactly one space between them.
function joinLine(setup: string, punch: string): string {
  return `${setup} ${punch}`;
}

const TEXT = joinLine(SETUP, PUNCH);

// Clear only the output directory's CONTENTS, never the directory itself:
// the grader may run as a user who cannot recreate it.
function clearOutputDir(outDir: string): void {
  for (const name of readdirSync(outDir)) {
    rmSync(join(outDir, name), { recursive: true, force: true });
  }
}

// The kit gate, as a named check: 1–200 chars, not blank, one line.
// Fail loudly instead of writing an entry the gate would refuse.
function validateLine(line: string): void {
  const chars = [...line].length;
  if (chars < 1 || chars > 200) {
    throw new Error(`line is ${chars} characters, gate needs 1-200`);
  }
  if (line.trim().length === 0) {
    throw new Error("line is only whitespace");
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("line must be a single line");
  }
}

function main(): void {
  validateLine(TEXT);
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  clearOutputDir(outDir);
  writeFileSync(join(outDir, "entry.txt"), TEXT, "utf8");
}

main();
