#!/usr/bin/env node
/**
 * Zero-dependency deterministic build script for `p5.paymos`.
 * Generates browser/UMD `dist/p5.paymos.js` directly from ESM `src/p5.paymos.mjs`
 * and verifies byte-for-byte parity when invoked with `--check`.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..");
const SRC_PATH = path.join(REPO_ROOT, "src", "p5.paymos.mjs");
const DIST_PATH = path.join(REPO_ROOT, "dist", "p5.paymos.js");

const START_MARKER = "// === UMD_BODY_START ===";
const END_MARKER = "// === UMD_BODY_END ===";

export function buildUmdFromSource(esmSource) {
  const normalized = esmSource.replace(/\r\n/g, "\n");
  const startIdx = normalized.indexOf(START_MARKER);
  const endIdx = normalized.indexOf(END_MARKER);
  if (startIdx === -1 || endIdx === -1 || endIdx <= startIdx) {
    throw new Error("Could not locate UMD body markers in src/p5.paymos.mjs.");
  }

  const body = normalized
    .slice(startIdx + START_MARKER.length, endIdx)
    .trim();

  const indentedBody = body
    .split("\n")
    .map((line) => (line.length > 0 ? `  ${line}` : ""))
    .join("\n");

  return [
    "/*!",
    " * p5.paymos v1.0.0 — Generated from src/p5.paymos.mjs (do not edit directly)",
    " * Zero-dependency p5.js addon for Paymos crypto checkout cards, canvas badges,",
    " * scannable QR codes, and Paymos Merchant API v1 crypto utilities.",
    " * License: MIT | Copyright (c) 2026 Paymos Labs | https://paymos.io/docs/overview",
    " */",
    "(function (root, factory) {",
    '  "use strict";',
    "  var api = factory();",
    '  if (typeof module === "object" && module && typeof module.exports === "object") {',
    "    module.exports = api;",
    '  } else if (typeof define === "function" && define.amd) {',
    "    define([], function () {",
    "      return api;",
    "    });",
    "  } else if (root) {",
    "    root.PaymosP5 = api;",
    "    if (root.p5) {",
    "      api.registerPaymosAddon(root.p5);",
    "    }",
    "  }",
    '})(typeof globalThis !== "undefined" ? globalThis : typeof self !== "undefined" ? self : this, function () {',
    '  "use strict";',
    "",
    indentedBody,
    "",
    "  return PaymosP5;",
    "});",
    "",
  ].join("\n");
}

function main() {
  const checkOnly = process.argv.includes("--check");
  const src = fs.readFileSync(SRC_PATH, "utf8");
  const expected = buildUmdFromSource(src);

  if (checkOnly) {
    if (!fs.existsSync(DIST_PATH)) {
      console.error("FAIL: dist/p5.paymos.js is missing. Run `npm run build`.");
      process.exit(1);
    }
    const actual = fs.readFileSync(DIST_PATH, "utf8").replace(/\r\n/g, "\n");
    if (actual !== expected) {
      console.error("FAIL: dist/p5.paymos.js is out of sync with src/p5.paymos.mjs. Run `npm run build`.");
      process.exit(1);
    }
    console.log("OK: dist/p5.paymos.js matches src/p5.paymos.mjs byte-for-byte.");
    return;
  }

  fs.mkdirSync(path.dirname(DIST_PATH), { recursive: true });
  fs.writeFileSync(DIST_PATH, expected, "utf8");
  console.log(`Built ${path.relative(REPO_ROOT, DIST_PATH)} (${Buffer.byteLength(expected, "utf8")} bytes).`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
