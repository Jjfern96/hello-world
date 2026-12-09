const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { test } = require("node:test");
const { HtmlValidate } = require("html-validate");

const pagePath = path.join(__dirname, "..", "index.html");

function readPage() {
  return fs.readFileSync(pagePath, "utf8");
}

test("index.html exists at the repo root", () => {
  assert.ok(fs.statSync(pagePath).isFile());
});

test("index.html is valid HTML", async () => {
  const validator = new HtmlValidate({ extends: ["html-validate:recommended"] });
  const report = await validator.validateString(readPage(), pagePath);
  const problems = report.results.flatMap((result) =>
    result.messages.map(
      (message) => `${message.line}:${message.column} ${message.message} (${message.ruleId})`
    )
  );
  assert.deepEqual(problems, []);
});

test('index.html shows the exact text "Hello World!" in its heading', () => {
  const heading = readPage().match(/<h1[^>]*>([\s\S]*?)<\/h1>/);
  assert.ok(heading, "expected an <h1> element");
  assert.equal(heading[1].trim(), "Hello World!");
});

test("index.html has a mobile viewport meta tag", () => {
  const viewport = readPage().match(/<meta\s+name="viewport"\s+content="([^"]*)"/);
  assert.ok(viewport, 'expected <meta name="viewport" content="...">');
  assert.match(viewport[1], /width=device-width/);
  assert.match(viewport[1], /initial-scale=1/);
});
