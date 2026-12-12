const { app, BrowserWindow, shell } = require("electron");

// 桌面端与网页、手机端共用同一站点与云端数据，
// 因此这里直接加载线上应用，确保三端始终是同一份最新版本。
const APP_URL = process.env.LV_APP_URL || "https://lczl.bbroot.com/";

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 860,
    minWidth: 960,
    minHeight: 640,
    backgroundColor: "#0f1729",
    autoHideMenuBar: true,
    title: "LinguaVerse",
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      spellcheck: false,
    },
  });

  win.loadURL(APP_URL);

  // 外部链接交给系统浏览器，避免应用窗口被跳走。
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith("http")) shell.openExternal(url);
    return { action: "deny" };
  });
}

app.whenReady().then(() => {
  createWindow();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
