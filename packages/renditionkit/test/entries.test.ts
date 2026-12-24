import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import test from "node:test";
import { MediaRejectedError, processMediaAsset } from "renditionkit/core";
import { createImageEngine } from "renditionkit/image";

// These tests read the built package, so run `pnpm build` first.
const dist = new URL("../dist/", import.meta.url);

test("a file rejected by one entry point is recognized by another", async () => {
  let rejectedWith: string | undefined;
  const result = await processMediaAsset(
    { assetId: "broken" },
    {
      engines: [createImageEngine()],
      repository: {
        async get(id) {
          return { id, mediaType: "image", sourceKey: "broken.jpg" };
        },
        async markProcessing() {},
        async markReady() {},
        async markRejected(_asset, rejection) {
          rejectedWith = rejection.code;
        },
        async markFailed() {},
      },
      storage: {
        async get() {
          return { body: Buffer.from("not an image") };
        },
        async put() {},
      },
    },
  );

  assert.equal(result.status, "rejected");
  assert.equal(rejectedWith, "unsupported_type");
});

test("every entry point shares one MediaRejectedError", async () => {
  const files = (await readdir(dist)).filter((file) => file.endsWith(".js"));
  const defining: string[] = [];
  for (const file of files) {
    const code = await readFile(new URL(file, dist), "utf8");
    if (/class extends Error|class MediaRejectedError/.test(code))
      defining.push(file);
  }
  assert.equal(defining.length, 1, `Defined in ${defining.join(", ")}`);

  for (const entry of ["index.js", "core.js"]) {
    const loaded = (await import(new URL(entry, dist).href)) as {
      MediaRejectedError: unknown;
    };
    assert.equal(loaded.MediaRejectedError, MediaRejectedError);
  }
});
