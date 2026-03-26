import { useEffect, useMemo, useState } from "react";

import {
  getDesktopAppInfo,
  getAppRuntime,
  isDesktopRuntime,
  pickDesktopFile,
  subscribeDesktopOpenFile,
} from "@/lib/desktop";

type PickedFile = {
  name: string;
  path: string;
  size: number;
};

export function App() {
  const runtime = getAppRuntime();
  const desktop = isDesktopRuntime();
  const [appInfo, setAppInfo] = useState<Awaited<ReturnType<typeof getDesktopAppInfo>>>(null);
  const [pickedFiles, setPickedFiles] = useState<PickedFile[]>([]);

  useEffect(() => {
    void getDesktopAppInfo().then(setAppInfo);
  }, []);

  useEffect(() => {
    return subscribeDesktopOpenFile(({ file, payload }) => {
      setPickedFiles((current) => [
        {
          name: file.name,
          path: payload.path,
          size: file.size,
        },
        ...current,
      ].slice(0, 4));
    });
  }, []);

  const runtimeLabel = useMemo(() => {
    if (runtime === "electron") {
      return appInfo?.isPackaged ? "desktop packaged" : "desktop dev";
    }

    return "web";
  }, [appInfo?.isPackaged, runtime]);

  const handlePickFile = async () => {
    const picked = await pickDesktopFile();
    if (!picked) {
      return;
    }

    setPickedFiles((current) => [
      {
        name: picked.file.name,
        path: picked.payload.path,
        size: picked.file.size,
      },
      ...current,
    ].slice(0, 4));
  };

  return (
    <div className="app-shell">
      <div className="app-frame">
        <nav className="app-nav">
          <div className="app-wordmark">Starter App</div>
          <div className="app-nav-meta">
            <span className="app-chip">
              <strong>Runtime</strong>
              {runtimeLabel}
            </span>
            {appInfo ? (
              <span className="app-chip">
                <strong>Version</strong>
                {appInfo.appVersion}
              </span>
            ) : null}
          </div>
        </nav>

        <section className="hero-grid">
          <div className="hero-copy">
            <span className="eyebrow">Shared Web + Electron Foundation</span>
            <h1>One React app. Two launch surfaces.</h1>
            <p>
              This starter keeps the product renderer shared across web and Electron while
              letting desktop capabilities live behind a narrow preload bridge. Reuse it when
              the browser and desktop app should feel like one product instead of two forks.
            </p>
            <div className="hero-actions">
              <a className="btn btn-primary" href="https://vite.dev/guide/" target="_blank" rel="noreferrer">
                Open Vite docs
              </a>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handlePickFile}
                disabled={!desktop}
              >
                {desktop ? "Pick a local file" : "Desktop-only action"}
              </button>
            </div>
            <p className="footnote">
              Use the same routes, components, and app state in both targets. Keep packaging,
              lifecycle, and native capability code in the Electron shell.
            </p>
          </div>

          <div className="panel-stack">
            <section className="panel">
              <h2>Target model</h2>
              <p>
                Web and Electron share the renderer. Differences should come from capability
                checks and config, not from a second app tree.
              </p>
              <div className="status-grid">
                <div className="status-card">
                  <span className="status-card-label">Renderer</span>
                  <div className="status-card-value">Shared React + Vite</div>
                </div>
                <div className="status-card">
                  <span className="status-card-label">Shell</span>
                  <div className="status-card-value">{desktop ? "Electron" : "Browser"}</div>
                </div>
                <div className="status-card">
                  <span className="status-card-label">Server</span>
                  <div className="status-card-value">Express SSR wrapper</div>
                </div>
                <div className="status-card">
                  <span className="status-card-label">Bridge</span>
                  <div className="status-card-value">`window.appDesktop`</div>
                </div>
              </div>
            </section>

            <section className="panel">
              <h2>Recent desktop files</h2>
              <p>
                This generic example shows the preload pattern without product-specific logic.
              </p>
              {pickedFiles.length > 0 ? (
                <ul className="file-list">
                  {pickedFiles.map((file) => (
                    <li key={`${file.path}:${file.size}`} className="file-row">
                      <span className="file-row-name">{file.name}</span>
                      <span className="file-row-meta">
                        {Math.max(1, Math.round(file.size / 1024))} KB
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="footnote">
                  {desktop
                    ? "Pick a file from the desktop shell to see the bridge in action."
                    : "Run `bun run electron` to test the desktop bridge."}
                </p>
              )}
            </section>
          </div>
        </section>
      </div>
    </div>
  );
}

