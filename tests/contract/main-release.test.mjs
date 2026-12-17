import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { checkBuild } from "../../tools/verify-testflight-build.mjs";
import { verifyPublishedWeb } from "../../tools/verify-published-web.mjs";

test("main deploys its own Pages artifact and signs only after validation", () => {
  const web = readFileSync(".github/workflows/web-canonical.yml", "utf8");
  const ios = readFileSync(".github/workflows/ios-testflight.yml", "utf8");
  assert.match(web, /push:\s+branches: \[main\]/);
  assert.match(web, /upload-pages-artifact@v\d+/);
  assert.match(web, /deploy-pages@v\d+/);
  assert.match(web, /needs: build\s+if: github.ref == 'refs\/heads\/main' && github.event_name != 'pull_request'/);
  assert.doesNotMatch(web, /git push|PREVIEW_REPOSITORY_TOKEN|nava-app-preview/);
  assert.match(ios, /needs: validate\s+if: github.ref == 'refs\/heads\/main' && inputs.mode == 'upload'/);
  assert.ok(ios.includes("verify-published-web.mjs") && ios.indexOf("verify-published-web.mjs") < ios.indexOf("NAVA_UPLOAD:"));
  assert.match(ios, /needs: upload[\s\S]+verify-testflight-build\.mjs/);
  assert.doesNotMatch(ios, /release\/testflight-cloud/);
});

const sha = "a".repeat(40);
const html = '<script src="./assets/app.js"></script><link href="./assets/app.css">';
function site(change = {}, fallback = false) {
  const sourceRepository = "https://github.com/ChiZhang-805/nava-app";
  return async url => {
    assert.equal(url.origin, "https://chizhang-805.github.io");
    assert.ok(url.pathname.startsWith("/nava-app/"));
    if (url.pathname.endsWith("source.json")) return Response.json({
      sourceRepository, sourceCommit: sha, sourceRef: "refs/heads/main",
      workflowRun: sourceRepository + "/actions/runs/12",
      indexSha256: createHash("sha256").update(html).digest("hex"), ...change
    });
    return new Response(url.pathname.endsWith("/") || fallback ? html : "content");
  };
}

test("reject stale versions, incorrect index and fallback HTML for release assets", async () => {
  assert.equal((await verifyPublishedWeb(sha, site())).sourceCommit, sha);
  await assert.rejects(verifyPublishedWeb(sha, site({ sourceCommit: "b".repeat(40) })));
  await assert.rejects(verifyPublishedWeb(sha, site({ indexSha256: "stale" })));
  await assert.rejects(verifyPublishedWeb(sha, site({}, true)));
});

test("an upload receipt or pending build is insufficient for release confirmation", async () => {
  function apple(state, expired = false) {
    return async (path, params) => {
      if (path === "apps") return { data: [{ id: "12" }] };
      assert.equal(params["filter[app]"], "12");
      assert.equal(params["filter[version]"], "42");
      return {
        data: [{ attributes: { processingState: state, version: "42", expired } }],
        included: [{ type: "preReleaseVersions", attributes: { platform: "IOS", version: "1.0.0" } }]
      };
    };
  }
  const check = (...args) => checkBuild("app.id", "1.0.0", "42", apple(...args));
  assert.equal(await check("PROCESSING"), false);
  assert.equal(await check("VALID"), true);
  await assert.rejects(check("INVALID"));
  await assert.rejects(check("VALID", true));
});
