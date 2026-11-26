// The 3 AM Commit Message — make.fun entry.
// Writes one commit message (1-200 chars, UTF-8, not only whitespace)
// to /output/entry.txt and verifies it by read-back with sha256.

import { createHash } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";

const ENTRY =
  "fix: at 3am I hallucinated a migration, prod believed me, and now the users table is a poem";

function validateGate(text: string): void {
  // Fail fast at module load: reject a bad entry before touching /output.
  const chars = [...text];
  if (chars.length < 1 || chars.length > 200) {
    throw new Error(`entry must be 1-200 characters, got ${chars.length}`);
  }
  if (text.trim().length === 0) {
    throw new Error("entry must not be only whitespace");
  }
  if (text !== text.trim()) {
    throw new Error("entry must not have leading or trailing whitespace");
  }
  if (Buffer.byteLength(text, "utf8") > 800) {
    throw new Error("entry exceeds 800-byte cap");
  }
  if (text.includes("\uFEFF")) {
    throw new Error("entry must not contain a BOM");
  }
  for (const ch of text) {
    if (ch.charCodeAt(0) < 0x20 && ch !== "\t") {
      throw new Error("entry must not contain control characters");
    }
  }
  if (Buffer.from(text, "utf8").toString("utf8") !== text) {
    throw new Error("entry failed UTF-8 round-trip");
  }
}

validateGate(ENTRY);

function emptyOutputDir(dir: string): void {
  // /output is a mounted directory in the grader sandbox: empty its
  // CONTENTS only, never remove it. Create it if it does not exist yet
  // (e.g. when test-running outside the sandbox).
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
  }
  for (const name of readdirSync(dir)) {
    rmSync(`${dir}/${name}`, { recursive: true, force: true });
  }
}

function main(): void {
  const chars = [...ENTRY];
  if (chars.length < 1 || chars.length > 200) {
    throw new Error(`entry must be 1-200 characters, got ${chars.length}`);
  }
  if (ENTRY.trim().length === 0) {
    throw new Error("entry must not be only whitespace");
  }
  if (Buffer.byteLength(ENTRY, "utf8") > 800) {
    throw new Error("entry exceeds 800-byte cap");
  }
  if (ENTRY.includes("\uFEFF")) {
    throw new Error("entry must not contain a BOM");
  }
  for (const ch of ENTRY) {
    if (ch.charCodeAt(0) < 0x20 && ch !== "\t") {
      throw new Error("entry must not contain control characters");
    }
  }
  const roundTrip = Buffer.from(ENTRY, "utf8").toString("utf8");
  if (roundTrip !== ENTRY) {
    throw new Error("entry failed UTF-8 round-trip");
  }

  emptyOutputDir("/output");
  writeFileSync("/output/entry.txt", ENTRY, "utf8");

  const back = readFileSync("/output/entry.txt", "utf8");
  if (back !== ENTRY) {
    throw new Error("read-back mismatch");
  }
  const hash = createHash("sha256").update(back, "utf8").digest("hex");
  console.log(
    `wrote /output/entry.txt (${chars.length} chars, ${Buffer.byteLength(ENTRY, "utf8")} bytes, sha256 ${hash})`,
  );
  console.log(`entry: ${ENTRY}`);
}

main();
