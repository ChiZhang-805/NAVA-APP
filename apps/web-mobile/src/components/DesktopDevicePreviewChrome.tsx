import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ChevronDown, Smartphone } from "lucide-react";
import {
  DEFAULT_IPHONE_PREVIEW_DEVICE_ID,
  findIPhonePreviewDevice,
  IPHONE_PREVIEW_DEVICES,
  REPRESENTATIVE_IPHONE_PREVIEW_DEVICES,
  resolveDeviceDensityTier,
  type IPhonePreviewDevice,
} from "../constants/iphonePreviewDevices";

const SESSION_DEVICE_STORAGE_KEY = "nava.desktop-preview-device.v2";
const DEVICE_CHANGE_EVENT = "nava:desktop-preview-device-change";
const GENERATION_GROUPS: readonly { generation: IPhonePreviewDevice["generation"]; title: string }[] = [
  { generation: "17", title: "iPhone 17 / Air" },
  { generation: "16", title: "iPhone 16" },
  { generation: "15", title: "iPhone 15" },
  { generation: "14", title: "iPhone 14" },
  { generation: "13", title: "iPhone 13" },
  { generation: "SE", title: "iPhone SE" },
];

function currentClock() {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
}

function resolveInitialDeviceId(): string {
  try {
    const queryDevice = new URLSearchParams(window.location.search).get("device");
    if (queryDevice && IPHONE_PREVIEW_DEVICES.some((item) => item.id === queryDevice)) {
      return queryDevice;
    }
    const saved = window.sessionStorage.getItem(SESSION_DEVICE_STORAGE_KEY);
    if (saved && IPHONE_PREVIEW_DEVICES.some((item) => item.id === saved)) {
      return saved;
    }
  } catch {
    // Ignore storage/URL access errors in restricted frames.
  }
  return DEFAULT_IPHONE_PREVIEW_DEVICE_ID;
}

// Desktop-only browser preview shell with a collapsed, unobtrusive multi-iPhone
// switcher (6 structural tiers + full 20-model Apple-calibrated catalog).
// Native Capacitor builds replace this entire module with preview-disabled.ts.
export default function DesktopDevicePreviewChrome() {
  const [clock, setClock] = useState(currentClock);
  const [deviceId, setDeviceId] = useState<string>(resolveInitialDeviceId);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const previewRef = useRef<HTMLDivElement>(null);
  const switcherRef = useRef<HTMLElement>(null);
  const device = findIPhonePreviewDevice(deviceId);
  const { calibration } = device;
  const densityTier = resolveDeviceDensityTier(device.logicalWidth, device.logicalHeight);

  const selectDevice = (nextId: string) => {
    const resolved = findIPhonePreviewDevice(nextId);
    setDeviceId(resolved.id);
    try {
      window.sessionStorage.setItem(SESSION_DEVICE_STORAGE_KEY, resolved.id);
    } catch {
      // Ignore storage failures.
    }
    window.dispatchEvent(new CustomEvent(DEVICE_CHANGE_EVENT, { detail: resolved.id }));
  };

  useEffect(() => {
    const onExternalDeviceChange = (event: Event) => {
      const next = (event as CustomEvent<string>).detail;
      if (typeof next === "string") setDeviceId(findIPhonePreviewDevice(next).id);
    };
    window.addEventListener(DEVICE_CHANGE_EVENT, onExternalDeviceChange);
    return () => window.removeEventListener(DEVICE_CHANGE_EVENT, onExternalDeviceChange);
  }, []);

  useEffect(() => {
    if (!drawerOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!switcherRef.current?.contains(event.target as Node)) {
        setDrawerOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [drawerOpen]);

  useEffect(() => {
    const update = () => setClock(currentClock());
    const interval = window.setInterval(update, 30_000);
    window.addEventListener("focus", update);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", update);
    };
  }, []);

  useLayoutEffect(() => {
    const stage = previewRef.current?.parentElement;
    if (!stage) return;
    const desktopPreview = window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 700px)");
    const setMetric = (name: string, value: number) => stage.style.setProperty(name, `${value}px`);
    const previewProperties = [
      "--nava-preview-scale",
      "--nava-device-width",
      "--nava-device-height",
      "--nava-device-radius",
      "--nava-system-safe-top",
      "--nava-system-safe-bottom",
      "--nava-cutout-top",
      "--nava-cutout-width",
      "--nava-cutout-height",
      "--nava-cutout-radius",
      "--nava-status-center",
      "--nava-status-height",
      "--nava-status-time-left",
      "--nava-status-time-width",
      "--nava-status-signal-left",
      "--nava-status-signal-width",
      "--nava-status-wifi-left",
      "--nava-status-wifi-width",
      "--nava-status-battery-left",
      "--nava-status-battery-width",
      "--nava-home-indicator-bottom",
      "--nava-home-indicator-width",
      "--nava-home-indicator-height",
    ] as const;

    const clearPreviewMetrics = () => {
      for (const property of previewProperties) stage.style.removeProperty(property);
      delete stage.dataset.navaPreviewDevice;
      delete stage.dataset.navaPreviewCutout;
      delete stage.dataset.navaPreviewUpperControl;
      delete stage.dataset.navaPreviewCameraControl;
      delete stage.dataset.navaDensityTier;
    };

    const syncDesktopPreview = () => {
      if (!desktopPreview.matches) {
        clearPreviewMetrics();
        return;
      }
      stage.dataset.navaPreviewDevice = device.id;
      stage.dataset.navaPreviewCutout = device.cutout;
      stage.dataset.navaPreviewUpperControl = device.upperControl;
      stage.dataset.navaPreviewCameraControl = device.cameraControl ? "true" : "false";
      stage.dataset.navaDensityTier = densityTier;
      setMetric("--nava-device-width", device.logicalWidth);
      setMetric("--nava-device-height", device.logicalHeight);
      setMetric("--nava-device-radius", calibration.shellRadius);
      setMetric("--nava-system-safe-top", calibration.safeTop);
      setMetric("--nava-system-safe-bottom", calibration.safeBottom);
      setMetric("--nava-cutout-top", calibration.cutout.top);
      setMetric("--nava-cutout-width", calibration.cutout.width);
      setMetric("--nava-cutout-height", calibration.cutout.height);
      setMetric("--nava-cutout-radius", calibration.cutout.radius);
      setMetric("--nava-status-center", calibration.status.centerY);
      setMetric("--nava-status-height", calibration.status.height);
      setMetric("--nava-status-time-left", calibration.status.timeLeft);
      setMetric("--nava-status-time-width", calibration.status.timeWidth);
      setMetric("--nava-status-signal-left", calibration.status.signalLeft);
      setMetric("--nava-status-signal-width", calibration.status.signalWidth);
      setMetric("--nava-status-wifi-left", calibration.status.wifiLeft);
      setMetric("--nava-status-wifi-width", calibration.status.wifiWidth);
      setMetric("--nava-status-battery-left", calibration.status.batteryLeft);
      setMetric("--nava-status-battery-width", calibration.status.batteryWidth);
      setMetric("--nava-home-indicator-bottom", calibration.homeIndicator.bottom);
      setMetric("--nava-home-indicator-width", calibration.homeIndicator.width);
      setMetric("--nava-home-indicator-height", calibration.homeIndicator.height);

      const availableHeight = Math.max(1, window.innerHeight - 52);
      const availableWidth = Math.max(1, window.innerWidth - 52);
      const scale = Math.min(1, availableHeight / device.logicalHeight, availableWidth / device.logicalWidth);
      stage.style.setProperty("--nava-preview-scale", scale.toFixed(6));
    };

    syncDesktopPreview();
    window.addEventListener("resize", syncDesktopPreview);
    desktopPreview.addEventListener("change", syncDesktopPreview);
    return () => {
      window.removeEventListener("resize", syncDesktopPreview);
      desktopPreview.removeEventListener("change", syncDesktopPreview);
      clearPreviewMetrics();
    };
  }, [calibration, densityTier, device]);

  return (
    <>
      <div
        ref={previewRef}
        className="nava-device-preview"
        aria-hidden="true"
        data-preview-only="desktop-device-chrome"
      >
        <span className={`nava-device-side-button nava-device-side-button--${device.upperControl}`} />
        <span className="nava-device-side-button nava-device-side-button--volume-up" />
        <span className="nava-device-side-button nava-device-side-button--volume-down" />
        <span className="nava-device-side-button nava-device-side-button--power" />
        {device.cameraControl && <span className="nava-device-side-button nava-device-side-button--camera-control" />}
        <div className={`nava-device-status-bar${device.cutout === "none" ? " is-classic" : ""}`}>
          <time>{clock}</time>
          {device.cutout === "dynamic-island" && (
            <span className="nava-device-cutout nava-device-dynamic-island"><i /></span>
          )}
          {device.cutout === "notch" && (
            <span className="nava-device-cutout nava-device-notch"><i className="nava-device-notch-speaker" /><i className="nava-device-notch-camera" /></span>
          )}
          <span className="nava-device-status-icons">
            <svg className="nava-device-signal" viewBox="0 0 18 13">
              <rect x="1" y="8" width="2.5" height="4" rx="1" />
              <rect x="5.5" y="6" width="2.5" height="6" rx="1" />
              <rect x="10" y="3.5" width="2.5" height="8.5" rx="1" />
              <rect x="14.5" y="1" width="2.5" height="11" rx="1" />
            </svg>
            <svg className="nava-device-wifi" viewBox="0 0 18 14">
              <path d="M1.3 4.5C5.7.8 12.3.8 16.7 4.5M4.1 7.7c2.8-2.3 7-2.3 9.8 0M7.2 10.7c1-.8 2.6-.8 3.6 0" />
              <circle cx="9" cy="12.4" r="1" />
            </svg>
            <span className="nava-device-battery"><i /></span>
          </span>
        </div>
        {calibration.homeIndicator.height > 0 && <span className="nava-device-home-indicator" />}
      </div>

      <aside
        ref={switcherRef}
        className={`nava-device-switcher${drawerOpen ? " is-open" : ""}`}
        data-preview-only="desktop-device-switcher"
        aria-label="Preview iPhone model"
      >
        <button
          type="button"
          className="nava-device-switcher-pill"
          data-testid="nava-preview-device-toggle"
          aria-expanded={drawerOpen}
          aria-controls="nava-device-switcher-panel"
          onClick={() => setDrawerOpen((open) => !open)}
        >
          <Smartphone size={14} aria-hidden="true" />
          <span className="nava-device-switcher-pill-name">{device.label}</span>
          <span className="nava-device-switcher-pill-meta">
            {device.logicalWidth}×{device.logicalHeight}
          </span>
          <ChevronDown size={14} className="nava-device-switcher-chevron" aria-hidden="true" />
        </button>

        {drawerOpen && (
          <div id="nava-device-switcher-panel" className="nava-device-switcher-panel">
            <div className="nava-device-switcher-section-head">
              <strong>6 档结构代表机型</strong>
              <span>覆盖全部 20 款几何差异</span>
            </div>
            <div className="nava-device-switcher-tiers" role="group" aria-label="Representative iPhone tiers">
              {REPRESENTATIVE_IPHONE_PREVIEW_DEVICES.map((item) => {
                const selected = item.id === device.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`nava-device-tier-chip${selected ? " is-active" : ""}`}
                    data-testid={`nava-preview-tier-${item.id}`}
                    aria-pressed={selected}
                    onClick={() => selectDevice(item.id)}
                  >
                    <strong>{item.label.replace(" (3rd gen)", " 3")}</strong>
                    <span>{item.tierShortLabel}</span>
                    <small>{item.logicalWidth}×{item.logicalHeight} · 顶 {item.calibration.safeTop}pt</small>
                  </button>
                );
              })}
            </div>

            <div className="nava-device-switcher-all">
              <label htmlFor="nava-preview-device-select">全部 {IPHONE_PREVIEW_DEVICES.length} 款 Apple 校准机型</label>
              <select
                id="nava-preview-device-select"
                data-testid="nava-preview-device-select"
                value={device.id}
                onChange={(event) => selectDevice(event.target.value)}
              >
                {GENERATION_GROUPS.map((group) => (
                  <optgroup key={group.generation} label={group.title}>
                    {IPHONE_PREVIEW_DEVICES.filter((item) => item.generation === group.generation).map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.label} ({item.logicalWidth}×{item.logicalHeight}, 顶 {item.calibration.safeTop}pt)
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>

            <dl className="nava-device-switcher-specs">
              <div>
                <dt>画布</dt>
                <dd>{device.logicalWidth}×{device.logicalHeight} pt (@{device.scaleFactor}x)</dd>
              </div>
              <div>
                <dt>安全区</dt>
                <dd>顶 {calibration.safeTop}pt / 底 {calibration.safeBottom}pt</dd>
              </div>
              <div>
                <dt>密度档</dt>
                <dd>{densityTier}</dd>
              </div>
            </dl>
          </div>
        )}
      </aside>
    </>
  );
}
