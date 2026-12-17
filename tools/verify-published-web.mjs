import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { setTimeout as sleep } from "node:timers/promises";
import { pathToFileURL } from "node:url";

const root = "https://chizhang-805.github.io/nava-app/";
const repository = "https://github.com/ChiZhang-805/nava-app";

export async function verifyPublishedWeb(sha, request = fetch) {
  assert.match(sha, /^[a-f0-9]{40}$/, "Pass the expected main commit");
  async function read(path) {
    const url = new URL(path, root);
    assert.ok(url.href.startsWith(root), "Unexpected asset origin or path");
    url.searchParams.set("release", sha);
    const res = await request(url, { redirect: "error", signal: AbortSignal.timeout(20000), cache: "no-store" });
    assert.equal(res.status, 200, url.pathname + " returned " + res.status);
    return Buffer.from(await res.arrayBuffer());
  }
  const provenance = JSON.parse((await read("source.json")).toString());
  assert.equal(provenance.sourceRepository, repository);
  assert.equal(provenance.sourceRef, "refs/heads/main");
  assert.equal(provenance.sourceCommit, sha);
  assert.ok(provenance.workflowRun?.startsWith(repository + "/actions/runs/"));
  const html = await read("./");
  assert.equal(createHash("sha256").update(html).digest("hex"), provenance.indexSha256);
  const links = [...html.toString().matchAll(/(?:href|src)="(\.\/assets\/[^"]+\.(?:js|css))"/g)].map(m => m[1]);
  assert.ok(links.some(link => link.endsWith(".js")) && links.some(link => link.endsWith(".css")));
  await Promise.all([...links, "privacy.html", "terms.html"].map(async path => {
    const data = await read(path);
    assert.ok(data.length > 0 && !data.equals(html), "Missing or fallback document: " + path);
    if (!path.endsWith(".html")) assert.doesNotMatch(data.subarray(0, 128).toString(), /<!doctype html|<html/i);
  }));
  return provenance;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const sha = process.argv[2] || process.env.GITHUB_SHA;
  for (let attempt = 1; ; attempt++) {
    try {
      const result = await verifyPublishedWeb(sha);
      console.log("Verified", root, result.sourceCommit, result.workflowRun);
      break;
    } catch (error) {
      if (attempt >= 15) throw error;
      console.warn("Waiting for Pages propagation:", error.message.slice(0, 140));
      await sleep(10000);
    }
  }
}
