const path = require("node:path");
const { app, BrowserWindow, session, shell } = require("electron");

const APP_ID = "com.lazutinkirill468.ryadom";

function createWindow() {
  const window = new BrowserWindow({
    width: 1280,
    height: 900,
    minWidth: 360,
    minHeight: 640,
    title: "Рядом",
    backgroundColor: "#10110f",
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  window.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith("https://")) void shell.openExternal(url);
    return { action: "deny" };
  });

  void window.loadFile(path.join(__dirname, "index.html"));
}

app.whenReady().then(() => {
  app.setAppUserModelId(APP_ID);
  session.defaultSession.setPermissionRequestHandler((webContents, permission, callback, details) => {
    const isLocalApp = webContents.getURL().startsWith("file://");
    const requestsMedia = details.mediaTypes?.length > 0
      && details.mediaTypes.every((type) => type === "audio" || type === "video");
    callback(permission === "media" && isLocalApp && requestsMedia);
  });

  createWindow();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
}).catch((error) => {
  console.error("Не удалось запустить приложение:", error);
  app.quit();
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
