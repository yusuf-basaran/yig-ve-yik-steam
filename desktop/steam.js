'use strict';

const fs = require('fs');
const path = require('path');

let steamworks = null;
let client = null;
let initialized = false;
let resolvedAppId = 480;
let initError = '';
let cachedPersonaName = '';

function resolveAppId(explicitId) {
  if (explicitId && Number.isFinite(Number(explicitId)) && Number(explicitId) > 0) {
    return Number(explicitId);
  }
  if (process.env.STEAM_APP_ID && /^\d+$/.test(process.env.STEAM_APP_ID.trim())) {
    return Number(process.env.STEAM_APP_ID.trim());
  }
  const appIdPath = path.resolve(__dirname, '..', 'steam_appid.txt');
  try {
    if (fs.existsSync(appIdPath)) {
      const raw = fs.readFileSync(appIdPath, 'utf8').trim();
      if (/^\d+$/.test(raw)) {
        return Number(raw);
      }
    }
  } catch (err) {
    // Ignore file read failure
  }
  return 480;
}

function initSteam(appId) {
  if (initialized) {
    return getStatus();
  }
  resolvedAppId = resolveAppId(appId);
  initialized = true;

  try {
    steamworks = require('steamworks.js');
  } catch (err) {
    steamworks = null;
    initError = 'steamworks.js not installed (offline/local mode)';
    return getStatus();
  }

  try {
    client = steamworks.init(resolvedAppId);
    if (client && client.localplayer && typeof client.localplayer.getName === 'function') {
      cachedPersonaName = String(client.localplayer.getName() || '');
    }
    initError = '';
  } catch (err) {
    client = null;
    initError = err && err.message ? err.message : 'Steam client not running';
  }

  return getStatus();
}

function getStatus() {
  return {
    active: Boolean(client),
    available: Boolean(steamworks),
    appId: resolvedAppId,
    personaName: cachedPersonaName,
    error: initError
  };
}

function unlockAchievement(steamId) {
  const id = String(steamId || '').trim();
  if (!id || !/^[A-Za-z0-9_.-]{1,64}$/.test(id)) {
    return { ok: false, active: Boolean(client), reason: 'invalid_id' };
  }
  if (!client || !client.achievement || typeof client.achievement.activate !== 'function') {
    return { ok: false, active: false, reason: initError || 'steam_inactive' };
  }
  try {
    const activated = Boolean(client.achievement.activate(id));
    return { ok: activated, active: true, id: id };
  } catch (err) {
    return {
      ok: false,
      active: true,
      reason: err && err.message ? err.message : 'activate_failed'
    };
  }
}

module.exports = {
  initSteam,
  getStatus,
  unlockAchievement,
  resolveAppId
};
