import {
  filePayloadToFile,
  getAppDesktop,
  type AppDesktopFilePayload,
  type AppDesktopInfo,
} from "@/lib/electron";

export type AppRuntime = "electron" | "web";

export function getAppRuntime(): AppRuntime {
  return getAppDesktop() ? "electron" : "web";
}

export function isDesktopRuntime() {
  return getAppRuntime() === "electron";
}

export async function getDesktopAppInfo(): Promise<AppDesktopInfo | null> {
  return (await getAppDesktop()?.getAppInfo?.()) ?? null;
}

export async function pickDesktopFile() {
  const payload = await getAppDesktop()?.pickFile?.();
  if (!payload) {
    return null;
  }

  return {
    file: filePayloadToFile(payload),
    payload,
  };
}

export function subscribeDesktopOpenFile(
  callback: (selection: { file: File; payload: AppDesktopFilePayload }) => void,
) {
  const desktop = getAppDesktop();
  if (!desktop?.onOpenFile) {
    return () => {};
  }

  return desktop.onOpenFile((payload) => {
    callback({
      file: filePayloadToFile(payload),
      payload,
    });
  });
}

