import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import {
  BrowserWindow,
  Menu,
  app,
  dialog,
  ipcMain,
  shell,
  type MenuItemConstructorOptions,
} from "electron";

type NativeFilePayload = {
  name: string;
  path: string;
  bytes: ArrayBuffer;
};

type StartedAppServer = {
  port: number;
  close: () => Promise<void>;
};

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const preloadPath = path.resolve(__dirname, "preload.js");
const pendingOpenPaths: string[] = [];

let mainWindow: BrowserWindow | null = null;
let appServer: StartedAppServer | null = null;

function resolveProductName() {
  return process.env.STARTER_PRODUCT_NAME?.trim() || app.getName() || "Starter App";
}

function pathExists(filePath: string) {
  return fs
    .access(filePath)
    .then(() => true)
    .catch(() => false);
}

async function readFilePayload(filePath: string): Promise<NativeFilePayload> {
  const bytes = await fs.readFile(filePath);
  return {
    name: path.basename(filePath),
    path: filePath,
    bytes: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
  };
}

function getStartUrl(port?: number) {
  const explicitUrl = process.env.ELECTRON_START_URL?.trim();
  if (explicitUrl) {
    return explicitUrl;
  }

  if (!port) {
    throw new Error("Desktop start URL requires a server port when ELECTRON_START_URL is not set.");
  }

  return `http://127.0.0.1:${port}`;
}

async function ensureAppServer() {
  if (process.env.ELECTRON_START_URL?.trim()) {
    return null;
  }

  if (appServer) {
    return appServer;
  }

  const serverModuleUrl = pathToFileURL(path.resolve(__dirname, "..", "index.js")).href;
  const serverModule = (await import(serverModuleUrl)) as {
    startAppServer: (options?: { host?: string; port?: number; log?: boolean }) => Promise<StartedAppServer>;
  };

  appServer = await serverModule.startAppServer({
    host: "127.0.0.1",
    port: 0,
    log: false,
  });

  return appServer;
}

async function emitOpenFile(filePath: string) {
  if (!(await pathExists(filePath))) {
    return;
  }

  const payload = await readFilePayload(filePath);
  if (mainWindow) {
    mainWindow.webContents.send("starter:open-file", payload);
    return;
  }

  pendingOpenPaths.push(filePath);
}

async function flushPendingOpenFiles() {
  if (!mainWindow || pendingOpenPaths.length === 0) {
    return;
  }

  while (pendingOpenPaths.length > 0) {
    const filePath = pendingOpenPaths.shift();
    if (!filePath) {
      continue;
    }

    await emitOpenFile(filePath);
  }
}

async function createMainWindow() {
  const server = await ensureAppServer();
  const window = new BrowserWindow({
    width: 1320,
    height: 920,
    minWidth: 980,
    minHeight: 720,
    title: resolveProductName(),
    backgroundColor: "#f7f4ef",
    webPreferences: {
      preload: preloadPath,
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  mainWindow = window;

  await window.loadURL(getStartUrl(server?.port));

  window.webContents.setWindowOpenHandler(({ url }) => {
    void shell.openExternal(url);
    return { action: "deny" };
  });

  window.on("closed", () => {
    mainWindow = null;
  });

  await flushPendingOpenFiles();

  return window;
}

function createAppMenu() {
  const template: MenuItemConstructorOptions[] = [
    {
      label: resolveProductName(),
      submenu: [
        { role: "about" },
        { type: "separator" },
        { role: "services" },
        { type: "separator" },
        { role: "hide" },
        { role: "hideOthers" },
        { role: "unhide" },
        { type: "separator" },
        { role: "quit" },
      ],
    },
    {
      label: "File",
      submenu: [
        {
          label: "Open File",
          accelerator: "CmdOrCtrl+O",
          click: async () => {
            if (!mainWindow) {
              return;
            }

            const selection = await dialog.showOpenDialog(mainWindow, {
              properties: ["openFile"],
            });

            if (selection.canceled || selection.filePaths.length === 0) {
              return;
            }

            await emitOpenFile(selection.filePaths[0]);
          },
        },
        { role: "close" },
      ],
    },
    {
      label: "View",
      submenu: [
        { role: "reload" },
        { role: "forceReload" },
        { role: "toggleDevTools" },
        { type: "separator" },
        { role: "resetZoom" },
        { role: "zoomIn" },
        { role: "zoomOut" },
        { type: "separator" },
        { role: "togglefullscreen" },
      ],
    },
    {
      label: "Window",
      submenu: [{ role: "minimize" }, { role: "zoom" }, { role: "front" }],
    },
  ];

  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

ipcMain.handle("starter:get-app-info", async () => ({
  productName: resolveProductName(),
  appVersion: app.getVersion(),
  isPackaged: app.isPackaged,
  platform: process.platform,
}));

ipcMain.handle("starter:pick-file", async () => {
  if (!mainWindow) {
    return null;
  }

  const selection = await dialog.showOpenDialog(mainWindow, {
    properties: ["openFile"],
  });

  if (selection.canceled || selection.filePaths.length === 0) {
    return null;
  }

  return readFilePayload(selection.filePaths[0]);
});

app.on("open-file", (event, filePath) => {
  event.preventDefault();
  void emitOpenFile(filePath);
});

app.whenReady().then(async () => {
  createAppMenu();
  await createMainWindow();

  app.on("activate", async () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      await createMainWindow();
    }
  });
});

app.on("window-all-closed", async () => {
  if (process.platform !== "darwin") {
    await appServer?.close();
    app.quit();
  }
});

app.on("before-quit", async () => {
  await appServer?.close();
});
