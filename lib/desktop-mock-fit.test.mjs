import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { desktopFitScript, desktopMockFit } from "./desktop-mock-fit.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const samples = [
  { containerWidth: 300, contentHeight: 800 },
  { containerWidth: 1072, contentHeight: 640 },
  { containerWidth: 1400, contentHeight: 900 },
];

function applyFitScript(script, containerWidth, contentHeight) {
  const inner = {
    offsetHeight: contentHeight,
    style: { transform: "", zoom: "" },
  };
  const outer = {
    clientWidth: containerWidth,
    style: { height: "" },
  };
  const currentScript = { parentNode: outer, previousElementSibling: inner };
  new Function("document", script)({ currentScript });
  return {
    transform: inner.style.transform,
    zoom: inner.style.zoom,
    height: outer.style.height,
  };
}

function assertMatchesFit(script, layoutWidth) {
  for (const sample of samples) {
    const applied = applyFitScript(script, sample.containerWidth, sample.contentHeight);
    const expected = desktopMockFit(
      sample.containerWidth,
      sample.contentHeight,
      layoutWidth,
    );
    assert.equal(applied.zoom, "");
    assert.equal(applied.transform, `scale(${expected.scale})`);
    assert.equal(applied.height, `${expected.height}px`);
  }
}

test("the pre-hydration script matches desktopMockFit and does not set zoom", () => {
  assertMatchesFit(desktopFitScript(1072), 1072);
});

test("the zoom script from d091712 fails the fit contract", () => {
  const zoomScript =
    "(function(s){s.previousElementSibling.style.zoom=Math.min(1,s.parentNode.clientWidth/1072)})(document.currentScript)";
  assert.throws(() => assertMatchesFit(zoomScript, 1072));
});

test("DesktopScale delegates to desktopMockFit and desktopFitScript", () => {
  const source = readFileSync(join(root, "app/components/desktop-scale.tsx"), "utf8");
  assert.match(source, /desktopMockFit\(/);
  assert.match(source, /desktopFitScript\(/);
  assert.doesNotMatch(source, /\bzoom\b/);
});

test("stylesheets do not set the zoom property", () => {
  const files = walk(join(root, "app")).filter((file) => file.endsWith(".css"));
  for (const file of files) {
    const text = readFileSync(file, "utf8")
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/\/\/.*$/gm, "");
    assert.doesNotMatch(text, /(^|[{;\n])\s*zoom\s*:/, file);
  }
});

function walk(dir) {
  const files = [];
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) {
      files.push(...walk(path));
    } else {
      files.push(path);
    }
  }
  return files;
}
