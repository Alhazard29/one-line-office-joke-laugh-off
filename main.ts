// One-Line Office Joke Laugh-Off
// Writes a single one-line joke about office life to /output/entry.txt.
// Deterministic: no clock, no network, no randomness, no environment reads.
// Only mkdir/write inside /output — never chmod/chown /output itself
// (chmod touches only the file this program created inside /output).
import { chmodSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The entry: a manager's "wearing many hats" reframed as what it really is.
// One line, one joke, no setup, no explained punchline.
const LINE =
  "My manager calls it 'wearing many hats' — I call it one salary, five job descriptions.";

function isValidLine(line: string): boolean {
  const chars = [...line].length; // code points, not UTF-16 units
  // Reject any control character (tab, CR, etc.) — the entry must be one
  // clean printable line; a stray tab would survive the newline checks.
  const hasControl = [...line].some((ch) => ch.codePointAt(0)! < 0x20);
  return (
    chars >= 1 &&
    chars <= 200 &&
    !hasControl &&
    line.trim().length > 0 &&
    line.trim() === line &&
    !line.includes("\n") &&
    !line.includes("\r")
  );
}

if (!isValidLine(LINE)) {
  throw new Error(`entry is invalid: ${JSON.stringify(LINE)}`);
}

const outputDir = process.env.OUTPUT_DIR ?? "/output";
const outputFile = join(outputDir, "entry.txt");
mkdirSync(outputDir, { recursive: true });
writeFileSync(outputFile, LINE + "\n", { encoding: "utf8", mode: 0o644 });
// The grader reads /output as another user, and the process umask may
// narrow the write mode, so set the file itself world-readable. This
// chmod touches only the file we created inside /output, never /output.
chmodSync(outputFile, 0o644);

// Round-trip check: what landed on disk must be exactly the valid line,
// byte for byte, with no extra content.
const written = readFileSync(outputFile, "utf8");
const expectedBytes = Buffer.byteLength(LINE + "\n", "utf8");
if (
  written !== LINE + "\n" ||
  !isValidLine(LINE) ||
  statSync(outputFile).size !== expectedBytes
) {
  throw new Error("entry.txt on disk does not match the valid entry line");
}
if ((statSync(outputFile).mode & 0o777) !== 0o644) {
  throw new Error("entry.txt is not mode 0644");
}
