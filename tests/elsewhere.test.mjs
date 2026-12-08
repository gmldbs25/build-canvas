import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { mediaEntries } from "../extras/elsewhere/entries.js";

test("elsewhere cards stay data-driven and valid", async () => {
  // Content is user-editable; validate the schema, not exact titles, reviews or count.
  assert.ok(Array.isArray(mediaEntries));
  assert.equal(new Set(mediaEntries.map((entry) => entry.id)).size, mediaEntries.length);
  for (const entry of mediaEntries) {
    for (const field of ["id", "title", "image"]) {
      assert.equal(typeof entry[field], "string", `Expected ${field} to be a string`);
      assert.ok(entry[field].trim(), `Expected non-empty ${field}`);
    }
    assert.equal(typeof entry.review, "string", "Review may be empty, but must be a string");
    if (entry.image.startsWith("./")) {
      const bytes = await readFile(new URL(entry.image, new URL("../extras/elsewhere/", import.meta.url)));
      assert.equal(bytes.toString("ascii", 0, 4), "RIFF");
      assert.equal(bytes.toString("ascii", 8, 12), "WEBP");
      assert.ok(bytes.length > 10000, "Local poster must contain the actual image");
    } else {
      assert.match(entry.image, /^https:\/\//);
    }
  }
});

test("elsewhere is a static, isolated, mobile-first Pages route", async () => {
  const [page, stylesheet, buildFile, home] = await Promise.all([
    readFile(new URL("../extras/elsewhere/index.html", import.meta.url), "utf8"),
    readFile(new URL("../extras/elsewhere/style.css", import.meta.url), "utf8"),
    readFile(new URL("../scripts/build-pages.sh", import.meta.url), "utf8"),
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
  ]);
  assert.match(page, /<h1>elsewhere\.<\/h1>/);
  assert.match(page, /rel="icon" type="image\/svg\+xml" href="\.\/favicon\.svg\?v=star-1"/);
  const favicon = await readFile(new URL("../extras/elsewhere/favicon.svg", import.meta.url), "utf8");
  assert.match(favicon, /viewBox="0 0 64 64"/);
  assert.match(favicon, /fill="#f4f1ea"/);
  assert.match(favicon, /fill="#c86f52"/);
  assert.doesNotMatch(page, /한 문장씩 기록하기/);
  assert.match(page, /<header class="intro">\s*<h1>elsewhere\.<\/h1>\s*<\/header>/);
  assert.match(page, /name="viewport"/);
  assert.match(page, /noindex/);
  assert.match(stylesheet, /grid-template-columns:\s*94px/);
  assert.match(stylesheet, /prefers-reduced-motion/);
  assert.match(buildFile, /cp -R extras\/elsewhere\/\. dist-pages\/elsewhere\//);
  assert.match(home, /<p className="statement">\s*<a className="identity-link" href="\.\/elsewhere\/">by heeyoon\. ✦<\/a>\s*<\/p>/);
  assert.doesNotMatch(home, /GitHub ↗|elsewhere →/);
  const renderer = await readFile(new URL("../extras/elsewhere/main.js", import.meta.url), "utf8");
  assert.match(renderer, /frame\.className = "poster-frame"/);
  assert.match(renderer, /document\.createElement\("button"\)/);
  assert.match(renderer, /viewer\.showModal\(\)/);
  assert.match(renderer, /event\.target === viewer/);
  assert.match(renderer, /lastPosterTrigger\.focus\(\)/);
  assert.match(renderer, /viewer\?\.open/);
  assert.match(page, /<dialog class="poster-dialog"/);
  assert.match(page, /id="poster-viewer-close"/);
  assert.match(page, /main\.js\?v=aot-poster-local-1/);
  assert.match(renderer, /entries\.js\?v=aot-poster-local-1/);
  assert.match(stylesheet, /\.poster-viewer-image/);
  assert.match(stylesheet, /max-height: calc\(100dvh - 140px\)/);
  assert.match(renderer, /if \(entry\.review && entry\.review\.trim\(\)\)/);
  assert.doesNotMatch(renderer, /document\.createElement\("a"\)/);
  assert.doesNotMatch(stylesheet, /\.poster-link/);
  const workRegistry = home.match(/const works = \[([\s\S]*?)\];/)?.[1];
  assert.ok(workRegistry, "The numbered Works are registered separately from the archive");
  assert.doesNotMatch(workRegistry, /href:\s*["']\.\/elsewhere\//);
});
