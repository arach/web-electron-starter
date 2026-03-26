import { contextBridge, ipcRenderer, type IpcRendererEvent } from "electron";

type DesktopFilePayload = {
  name: string;
  path: string;
  bytes: ArrayBuffer;
};

type DesktopAppInfo = {
  productName: string;
  appVersion: string;
  isPackaged: boolean;
  platform: string;
};

const appDesktop = {
  isDesktop: true,
  getAppInfo: () => ipcRenderer.invoke("starter:get-app-info") as Promise<DesktopAppInfo>,
  pickFile: () => ipcRenderer.invoke("starter:pick-file") as Promise<DesktopFilePayload | null>,
  onOpenFile: (callback: (payload: DesktopFilePayload) => void) => {
    const listener = (_event: IpcRendererEvent, payload: DesktopFilePayload) => {
      callback(payload);
    };

    ipcRenderer.on("starter:open-file", listener);
    return () => {
      ipcRenderer.removeListener("starter:open-file", listener);
    };
  },
};

contextBridge.exposeInMainWorld("appDesktop", appDesktop);

