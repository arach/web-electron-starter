/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_APP_NAME?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

declare global {
  interface Window {
    __INITIAL_STATE__?: unknown;
    appDesktop?: {
      isDesktop: true;
      getAppInfo?: () => Promise<{
        productName: string;
        appVersion: string;
        isPackaged: boolean;
        platform: string;
      }>;
      pickFile?: () => Promise<{
        name: string;
        path: string;
        bytes: ArrayBuffer;
      } | null>;
      onOpenFile?: (
        callback: (payload: {
          name: string;
          path: string;
          bytes: ArrayBuffer;
        }) => void,
      ) => () => void;
    };
  }
}

export {};

