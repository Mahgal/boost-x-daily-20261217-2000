// main.ts — offline audit of POSTS.json for boost-x-daily-20261217-2000.
// Written fresh in the build session after the competition opened.
// Node standard library only; no network. Usage:
//   node main.ts POSTS.json out.json
// The audited file is copied byte for byte to the output path, so two
// runs over the same input produce identical output bytes.
import { readFileSync, writeFileSync } from "node:fs";

const STATUS_RE = /^https:\/\/x\.com\/([A-Za-z0-9_]{1,15})\/status\/([0-9]{5,25})$/;

function audit(raw: string): string[] {
  const problems: string[] = [];
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return ["POSTS.json is not valid JSON"];
  }
  if (typeof data !== "object" || data === null || Array.isArray(data)) {
    return ["top level must be an object"];
  }
  const keys = Object.keys(data as Record<string, unknown>);
  if (keys.length !== 1 || keys[0] !== "posts") {
    problems.push('the only top-level key must be "posts"');
  }
  const posts = (data as Record<string, unknown>).posts;
  if (!Array.isArray(posts)) {
    problems.push('"posts" must be an array');
    return problems;
  }
  if (posts.length < 1 || posts.length > 4) {
    problems.push(`expected 1-4 posts, found ${posts.length}`);
  }
  const seen = new Set<string>();
  let account: string | null = null;
  for (const entry of posts) {
    if (typeof entry !== "string") {
      problems.push("every post address must be a string");
      continue;
    }
    if (entry !== entry.trim() || /[?#\s]/.test(entry)) {
      problems.push(`address is not bare: ${entry}`);
    }
    if (/placeholder|example|your[-_]/i.test(entry)) {
      problems.push(`address looks like a placeholder: ${entry}`);
    }
    const match = STATUS_RE.exec(entry);
    if (!match) {
      problems.push(`not a bare https status address: ${entry}`);
      continue;
    }
    if (account === null) account = match[1].toLowerCase();
    else if (match[1].toLowerCase() !== account) {
      problems.push(`posts must share one account: ${entry}`);
    }
    if (seen.has(match[2])) problems.push(`duplicate post id: ${match[2]}`);
    seen.add(match[2]);
    if (/^0+$/.test(match[2])) {
      problems.push(`post id is all zeros: ${entry}`);
    }
  }
  return problems;
}

function selfTest(): void {
  const good = JSON.stringify({
    posts: ["https://x.com/someone/status/1234567890123456789"],
  });
  const cases: Array<[string, boolean]> = [
    [good, true],
    [JSON.stringify({ posts: [] }), false],
    [JSON.stringify({ posts: ["https://x.com/a/status/1?x=2"] }), false],
    [
      JSON.stringify({
        posts: [
          "https://x.com/a/status/1111111111",
          "https://x.com/b/status/2222222222",
        ],
      }),
      false,
    ],
    [
      JSON.stringify({
        posts: [
          "https://x.com/a/status/1111111111",
          "https://x.com/a/status/1111111111",
        ],
      }),
      false,
    ],
    ["not json", false],
  ];
  for (const [input, shouldPass] of cases) {
    const ok = audit(input).length === 0;
    if (ok !== shouldPass) {
      throw new Error(`self-test failed for input: ${input}`);
    }
  }
}

function main(argv: string[]): number {
  selfTest();
  const [inputPath, outputPath] = argv;
  if (!inputPath || !outputPath) {
    console.error("usage: node main.ts POSTS.json out.json");
    return 2;
  }
  const raw = readFileSync(inputPath);
  const problems = audit(raw.toString("utf8"));
  if (problems.length > 0) {
    for (const problem of problems) console.error(`audit: ${problem}`);
    return 1;
  }
  writeFileSync(outputPath, raw);
  return 0;
}

process.exit(main(process.argv.slice(2)));
