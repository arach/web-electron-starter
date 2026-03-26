export type AppDesktopFilePayload = {
  name: string;
  path: string;
  bytes: ArrayBuffer;
};

export type AppDesktopInfo = {
  productName: string;
  appVersion: string;
  isPackaged: boolean;
  platform: string;
};

export type AppDesktopBridge = {
  isDesktop: true;
  getAppInfo?: () => Promise<AppDesktopInfo>;
  pickFile?: () => Promise<AppDesktopFilePayload | null>;
  onOpenFile?: (callback: (payload: AppDesktopFilePayload) => void) => () => void;
};

export function getAppDesktop() {
  if (typeof window === "undefined") {
    return null;
  }

  return window.appDesktop ?? null;
}

export function isElectronApp() {
  return Boolean(getAppDesktop());
}

export function filePayloadToFile(payload: AppDesktopFilePayload) {
  return new File([payload.bytes], payload.name, {
    type: "application/octet-stream",
    lastModified: Date.now(),
  });
}

