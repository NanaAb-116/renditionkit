import { defineConfig } from "tsup";

export default defineConfig({
  entry: {
    index: "src/index.ts",
    core: "src/core.ts",
    image: "src/image.ts",
    bullmq: "src/bullmq.ts",
    "storage-s3": "src/storage-s3.ts",
    "repository-postgres": "src/repository-postgres.ts",
  },
  format: ["esm"],
  target: "node20",
  platform: "node",
  bundle: true,
  // Entry points must share one copy of core, or `instanceof MediaRejectedError`
  // fails between them and rejected files are retried.
  splitting: true,
  sourcemap: true,
  dts: true,
  clean: true,
  noExternal: [/^@renditionkit\//],
});
