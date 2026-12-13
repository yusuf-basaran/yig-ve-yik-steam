'use strict';

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('YigYikDesktop', {
  isDesktop: true,
  platform: process.platform,
  resolveKickChannel: (slug) => ipcRenderer.invoke('kick:resolve-channel', String(slug || '')),
  negotiateKickRealtime: (channelId) =>
    ipcRenderer.invoke('kick:negotiate-realtime', String(channelId || '')),
  getSteamStatus: () => ipcRenderer.invoke('steam:status'),
  unlockSteamAchievement: (steamId) => ipcRenderer.invoke('steam:unlock', String(steamId || '')),
  startObsServer: () => ipcRenderer.invoke('obs:start'),
  stopObsServer: () => ipcRenderer.invoke('obs:stop'),
  toggleFullscreen: () => ipcRenderer.invoke('window:toggle-fullscreen')
});
