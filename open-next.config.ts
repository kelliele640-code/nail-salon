import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

// Every page is prerendered at build time and never revalidated, so prerendered pages are served
// straight from Workers static assets. No R2 bucket or KV namespace needed.
export default defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
});
