'use strict';

const path = require('path');
const https = require('https');
const crypto = require('crypto');
const { app, BrowserWindow, ipcMain, shell } = require('electron');
const steam = require('./steam');
const { startObsServer } = require('./obs-server');

const ROOT_DIR = path.resolve(__dirname, '..');
let mainWindow = null;
let obsServerInfo = null;

function httpJsonRequest(targetUrl, options) {
  const opts = options || {};
  return new Promise((resolve) => {
    let parsedUrl = null;
    try {
      parsedUrl = new URL(targetUrl);
    } catch (err) {
      resolve(null);
      return;
    }
    if (parsedUrl.protocol !== 'https:') {
      resolve(null);
      return;
    }

    const bodyText = opts.body ? String(opts.body) : '';
    const headers = Object.assign(
      {
        Accept: 'application/json',
        'User-Agent': 'YigVeYikDesktop/1.0'
      },
      opts.headers || {}
    );
    if (bodyText && !headers['Content-Length']) {
      headers['Content-Length'] = Buffer.byteLength(bodyText, 'utf8');
    }

    const req = https.request(
      parsedUrl,
      {
        method: opts.method || 'GET',
        headers,
        timeout: 8000
      },
      (res) => {
        if (!res.statusCode || res.statusCode < 200 || res.statusCode >= 300) {
          res.resume();
          resolve(null);
          return;
        }
        const chunks = [];
        res.on('data', (chunk) => chunks.push(chunk));
        res.on('end', () => {
          try {
            const raw = Buffer.concat(chunks).toString('utf8');
            resolve(JSON.parse(raw));
          } catch (err) {
            resolve(null);
          }
        });
      }
    );

    req.on('timeout', () => {
      req.destroy();
      resolve(null);
    });
    req.on('error', () => resolve(null));

    if (bodyText) req.write(bodyText);
    req.end();
  });
}

async function resolveKickChannel(rawSlug) {
  const clean = String(rawSlug || '')
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '');
  if (!clean) return null;

  const urls = [
    'https://kick.com/api/v2/channels/' + encodeURIComponent(clean),
    'https://kick.com/api/v1/channels/' + encodeURIComponent(clean)
  ];

  for (let i = 0; i < urls.length; i += 1) {
    const data = await httpJsonRequest(urls[i], { method: 'GET' });
    if (data && data.chatroom && data.chatroom.id) {
      return {
        channelId: data.id ? String(data.id) : '',
        chatroomId: String(data.chatroom.id)
      };
    }
  }
  return null;
}

async function negotiateKickRealtime(rawChannelId) {
  const channelId = String(rawChannelId || '')
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '');
  const clientId = typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : crypto.randomBytes(16).toString('hex');

  const payload = JSON.stringify({
    client: { id: clientId, type: 'web' },
    capabilities: { accepted_providers: [{ provider: 'pusher' }] }
  });
  const reqOpts = {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: payload
  };

  const first = await httpJsonRequest('https://web.kick.com/api/v1/realtime/connection', reqOpts);
  if (first) return first;

  if (channelId) {
    return httpJsonRequest(
      'https://web.kick.com/api/v1/realtime/channels/' + encodeURIComponent(channelId) + '/chat/connection',
      reqOpts
    );
  }
  return null;
}

async function ensureObsServer() {
  if (obsServerInfo) {
    return { url: obsServerInfo.url, port: obsServerInfo.port };
  }
  obsServerInfo = await startObsServer(ROOT_DIR, 47291);
  return { url: obsServerInfo.url, port: obsServerInfo.port };
}

function registerIpc() {
  ipcMain.handle('kick:resolve-channel', async (_ev, slug) => resolveKickChannel(slug));
  ipcMain.handle('kick:negotiate-realtime', async (_ev, channelId) =>
    negotiateKickRealtime(channelId)
  );
  ipcMain.handle('steam:status', () => steam.getStatus());
  ipcMain.handle('steam:unlock', (_ev, steamId) => steam.unlockAchievement(steamId));
  ipcMain.handle('obs:start', () => ensureObsServer());
  ipcMain.handle('obs:stop', async () => {
    if (obsServerInfo) {
      await obsServerInfo.close();
      obsServerInfo = null;
    }
    return { stopped: true };
  });
  ipcMain.handle('window:toggle-fullscreen', () => {
    if (!mainWindow || mainWindow.isDestroyed()) return false;
    const next = !mainWindow.isFullScreen();
    mainWindow.setFullScreen(next);
    return next;
  });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 720,
    minWidth: 960,
    minHeight: 540,
    useContentSize: true,
    autoHideMenuBar: true,
    backgroundColor: '#1B1B2F',
    title: 'YIĞ & YIK (STACK & SMASH)',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url)) {
      shell.openExternal(url).catch(() => {});
    }
    return { action: 'deny' };
  });

  mainWindow.webContents.on('will-navigate', (ev, url) => {
    if (!url.startsWith('file://')) {
      ev.preventDefault();
      if (/^https?:\/\//i.test(url)) {
        shell.openExternal(url).catch(() => {});
      }
    }
  });

  mainWindow.loadFile(path.join(ROOT_DIR, 'index.html'));
  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  steam.initSteam();
  registerIpc();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('before-quit', () => {
  if (obsServerInfo) {
    obsServerInfo.close().catch(() => {});
    obsServerInfo = null;
  }
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
