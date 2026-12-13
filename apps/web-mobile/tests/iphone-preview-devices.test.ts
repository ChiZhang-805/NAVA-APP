import assert from "node:assert/strict";
import test from "node:test";
import {
  DEFAULT_IPHONE_PREVIEW_DEVICE_ID,
  findIPhonePreviewDevice,
  IPHONE_PREVIEW_DEVICES,
  REPRESENTATIVE_IPHONE_PREVIEW_DEVICES,
  resolveDeviceDensityTier,
} from "../src/constants/iphonePreviewDevices.ts";

test("preview catalog covers 20 calibrated iPhone models across SE, 13 mini, and 14-17", () => {
  assert.equal(IPHONE_PREVIEW_DEVICES.length, 20);
  assert.deepEqual(
    Object.fromEntries(["17", "16", "15", "14", "13", "SE"].map((generation) => [
      generation,
      IPHONE_PREVIEW_DEVICES.filter((device) => device.generation === generation).length,
    ])),
    { 17: 5, 16: 5, 15: 4, 14: 4, 13: 1, SE: 1 },
  );
  assert.deepEqual(
    IPHONE_PREVIEW_DEVICES.filter((device) => device.cutout === "notch").map((device) => device.id),
    ["iphone-17e", "iphone-16e", "iphone-14", "iphone-14-plus", "iphone-13-mini"],
  );
  assert.deepEqual(
    IPHONE_PREVIEW_DEVICES.filter((device) => device.cutout === "none").map((device) => device.id),
    ["iphone-se-3"],
  );
  assert.deepEqual(
    REPRESENTATIVE_IPHONE_PREVIEW_DEVICES.map((device) => device.id),
    ["iphone-se-3", "iphone-16e", "iphone-16", "iphone-17-pro", "iphone-air", "iphone-17-pro-max"],
  );
});

test("logical canvases and safe areas follow official Apple scale and geometry specs", () => {
  const ids = new Set<string>();
  for (const device of IPHONE_PREVIEW_DEVICES) {
    assert.equal(ids.has(device.id), false, `duplicate device id ${device.id}`);
    ids.add(device.id);
    if (device.id === "iphone-13-mini") {
      // Physical 1080x2340 display downsampled from @3x 375x812 logical canvas.
      assert.equal(device.logicalWidth, 375);
      assert.equal(device.logicalHeight, 812);
      assert.equal(device.pixelWidth, 1080);
      assert.equal(device.pixelHeight, 2340);
    } else {
      assert.equal(device.pixelWidth / device.scaleFactor, device.logicalWidth, `${device.label} width`);
      assert.equal(device.pixelHeight / device.scaleFactor, device.logicalHeight, `${device.label} height`);
    }
    assert.match(device.officialSpecUrl, /^https:\/\/(support\.)?apple\.com\//);
    assert.match(device.officialGeometryUrl, /^https:\/\/(?:devimages-cdn\.apple\.com|developer\.apple\.com)\//);
    assert.ok(device.calibration.status.batteryLeft + device.calibration.status.batteryWidth <= device.logicalWidth, `${device.label} status right edge`);
    if (device.cutout === "none") {
      assert.equal(device.calibration.cutout.width, 0);
      assert.equal(device.calibration.cutout.height, 0);
      assert.equal(device.calibration.safeTop, 20);
      assert.equal(device.calibration.safeBottom, 0);
      assert.equal(device.calibration.homeIndicator.height, 0);
    } else {
      assert.ok(device.calibration.cutout.width > 120 && device.calibration.cutout.width < 180, `${device.label} cutout width`);
      assert.ok(device.calibration.cutout.height > 30 && device.calibration.cutout.height < 40, `${device.label} cutout height`);
      const cutoutLeft = (device.logicalWidth - device.calibration.cutout.width) / 2;
      const cutoutRight = cutoutLeft + device.calibration.cutout.width;
      assert.ok(device.calibration.status.timeLeft + device.calibration.status.timeWidth < cutoutLeft, `${device.label} time/cutout separation`);
      assert.ok(device.calibration.status.signalLeft > cutoutRight, `${device.label} cutout/status separation`);
      assert.ok(device.calibration.safeTop > device.calibration.cutout.top + device.calibration.cutout.height, `${device.label} safe top`);
      assert.equal(device.calibration.safeBottom, 34);
    }
  }
});

test("official geometry calibrations preserve model-specific cutout and density tiers", () => {
  assert.equal(findIPhonePreviewDevice("iphone-14").calibration.cutout.width, 171.333);
  assert.equal(findIPhonePreviewDevice("iphone-14-plus").calibration.cutout.width, 171.333);
  assert.equal(findIPhonePreviewDevice("iphone-16e").calibration.cutout.width, 161.785);
  assert.equal(findIPhonePreviewDevice("iphone-17e").calibration.cutout.width, 161.785);
  assert.equal(findIPhonePreviewDevice("iphone-16").calibration.cutout.top, 11.333);
  assert.equal(findIPhonePreviewDevice("iphone-17").calibration.cutout.top, 14.333);
  assert.equal(findIPhonePreviewDevice("iphone-air").calibration.cutout.top, 20.333);
  assert.equal(findIPhonePreviewDevice("iphone-air").calibration.safeTop, 68);
  assert.equal(findIPhonePreviewDevice("iphone-air").calibration.status.centerY, 38.5);
  assert.equal(findIPhonePreviewDevice("iphone-se-3").calibration.safeTop, 20);
  assert.equal(findIPhonePreviewDevice("iphone-13-mini").calibration.safeTop, 50);

  assert.equal(resolveDeviceDensityTier(375, 667), "compact");
  assert.equal(resolveDeviceDensityTier(375, 812), "compact");
  assert.equal(resolveDeviceDensityTier(360, 740), "compact");
  assert.equal(resolveDeviceDensityTier(390, 844), "regular");
  assert.equal(resolveDeviceDensityTier(393, 852), "regular");
  assert.equal(resolveDeviceDensityTier(402, 874), "regular");
  assert.equal(resolveDeviceDensityTier(420, 912), "spacious");
  assert.equal(resolveDeviceDensityTier(430, 932), "spacious");
  assert.equal(resolveDeviceDensityTier(440, 956), "spacious");
});

test("camera and upper-control details follow the model generations", () => {
  const withCameraControl = IPHONE_PREVIEW_DEVICES.filter((device) => device.cameraControl).map((device) => device.id);
  assert.deepEqual(withCameraControl, [
    "iphone-17",
    "iphone-air",
    "iphone-17-pro",
    "iphone-17-pro-max",
    "iphone-16",
    "iphone-16-plus",
    "iphone-16-pro",
    "iphone-16-pro-max",
  ]);
  assert.equal(findIPhonePreviewDevice(DEFAULT_IPHONE_PREVIEW_DEVICE_ID).label, "iPhone 15 Plus");
  assert.equal(findIPhonePreviewDevice("unknown").id, DEFAULT_IPHONE_PREVIEW_DEVICE_ID);
});
