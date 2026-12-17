import assert from "node:assert/strict";
import { sign } from "node:crypto";
import { setTimeout as sleep } from "node:timers/promises";
import { pathToFileURL } from "node:url";

const encode = obj => Buffer.from(JSON.stringify(obj)).toString("base64url");

async function apple(path, params) {
  const { ASC_KEY_ID, ASC_ISSUER_ID, ASC_PRIVATE_KEY } = process.env;
  const iat = Math.floor(Date.now() / 1000);
  const unsigned = encode({ alg: "ES256", kid: ASC_KEY_ID, typ: "JWT" }) + "." +
    encode({ iss: ASC_ISSUER_ID, iat, exp: iat + 300, aud: "appstoreconnect-v1" });
  const signature = sign("sha256", Buffer.from(unsigned), {
    key: ASC_PRIVATE_KEY, dsaEncoding: "ieee-p1363"
  }).toString("base64url");
  const response = await fetch("https://api.appstoreconnect.apple.com/v1/" + path + "?" + new URLSearchParams(params), {
    headers: { Authorization: "Bearer " + unsigned + "." + signature },
    signal: AbortSignal.timeout(20000), redirect: "error"
  });
  if (response.status === 429 || response.status >= 500) return null;
  if (!response.ok) throw new Error("Apple " + path + " API: HTTP " + response.status);
  return response.json();
}

export async function checkBuild(bundle, version, build, read = apple) {
  assert.ok(bundle && /^\d+\.\d+\.\d+$/.test(version) && /^\d+$/.test(build), "Missing app or build identity");
  const apps = await read("apps", { "filter[bundleId]": bundle, "fields[apps]": "bundleId" });
  if (!apps) return false;
  assert.equal(apps.data.length, 1, "Expected one App Store app");
  const result = await read("builds", {
    "filter[app]": apps.data[0].id, "filter[version]": build,
    "filter[preReleaseVersion.version]": version,
    include: "preReleaseVersion,buildBetaDetail"
  });
  if (!result || !result.data.length) return false;
  assert.equal(result.data.length, 1);
  const release = result.included?.find(item => item.type === "preReleaseVersions")?.attributes;
  assert.equal(release?.platform, "IOS");
  assert.equal(release.version, version);
  const { version: number, processingState, expired } = result.data[0].attributes;
  assert.equal(number, build);
  if (processingState === "PROCESSING") return false;
  assert.equal(processingState, "VALID");
  assert.equal(expired, false);
  const detail = result.included?.find(item => item.type === "buildBetaDetails")?.attributes;
  if (read === apple) console.log("Apple verified", version, build, processingState, "internal:", detail?.internalBuildState,
    "external:", detail?.externalBuildState);
  return true;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { NAVA_IOS_BUNDLE_ID, NAVA_IOS_VERSION, NAVA_IOS_BUILD_NUMBER } = process.env;
  for (let attempt = 1; ; attempt++) {
    if (await checkBuild(NAVA_IOS_BUNDLE_ID, NAVA_IOS_VERSION, NAVA_IOS_BUILD_NUMBER)) break;
    if (attempt >= 44) throw new Error("Processing unconfirmed. Recheck in status mode, do not upload again.");
    console.log("Waiting for Apple processing", attempt);
    await sleep(30000);
  }
}
