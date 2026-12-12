import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const projectRef = "wxteapvwagvhhtrjrbim";
const result = spawnSync(
  process.execPath,
  [path.join(repoRoot, "tools/supabase.mjs"), "functions", "list", "--project-ref", projectRef, "--output", "json"],
  { cwd: repoRoot, encoding: "utf8", shell: false, windowsHide: true },
);
if (result.status !== 0) throw new Error(result.error?.message || result.stderr?.trim() || "Unable to list Supabase functions.");
const payload = JSON.parse(result.stdout);
const functions = Array.isArray(payload) ? payload : payload.functions;
if (!Array.isArray(functions)) throw new Error("Supabase CLI returned an unexpected function-list shape.");

const secure = functions.find((item) => item.slug === "health-sync-ingest");
if (!secure || secure.status !== "ACTIVE" || secure.verify_jwt !== true) {
  throw new Error("health-sync-ingest must be ACTIVE with JWT verification enabled.");
}
const legacy = functions.find((item) => item.slug === "health-auto-export");

console.log("Production health-function audit completed.");
console.log(`- health-sync-ingest: ACTIVE v${secure.version}, JWT verification enabled`);
if (legacy?.status === "ACTIVE") {
  console.log(`- health-auto-export: LEGACY ACTIVE v${legacy.version}; retirement remains a human-authorized production action`);
  console.log("- Rotate/delete HEALTH_EXPORT_API_KEY only after legacy clients and historical imports are reviewed");
} else {
  console.log("- health-auto-export: not active");
}
