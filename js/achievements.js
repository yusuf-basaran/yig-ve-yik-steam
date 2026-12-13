(function (global) {
  'use strict';

  var YigYik = (global.YigYik = global.YigYik || {});
  var Storage = YigYik.Storage;

  var ACH_KEY = 'achievements_v1';
  var STATS_KEY = 'ach_stats_v1';

  var DEFS = [
    { id: 'FIRST_DROP', steamId: 'FIRST_DROP', icon: 'icon_star' },
    { id: 'ROUND_1_WIN', steamId: 'ROUND_1_WIN', icon: 'icon_trophy' },
    { id: 'ROUND_3_WIN', steamId: 'ROUND_3_WIN', icon: 'icon_trophy' },
    { id: 'FLAWLESS_ROUND', steamId: 'FLAWLESS_ROUND', icon: 'icon_heart' },
    { id: 'HARD_WINNER', steamId: 'HARD_WINNER', icon: 'icon_medal' },
    { id: 'SCORE_2500', steamId: 'SCORE_2500', icon: 'icon_star' },
    { id: 'TALL_STACK_12', steamId: 'TALL_STACK_12', icon: 'icon_medal' },
    { id: 'DAILY_PLAY', steamId: 'DAILY_PLAY', icon: 'icon_timer' },
    { id: 'SURVIVE_QUAKE', steamId: 'SURVIVE_QUAKE', icon: 'icon_chat' },
    { id: 'GIANT_LANDER', steamId: 'GIANT_LANDER', icon: 'icon_vote' },
    { id: 'CHAT_CHAOS', steamId: 'CHAT_CHAOS', icon: 'icon_chat' },
    { id: 'GRAVITY_DEFIER', steamId: 'GRAVITY_DEFIER', icon: 'icon_medal' }
  ];

  var DEF_MAP = Object.create(null);
  for (var i = 0; i < DEFS.length; i++) {
    DEF_MAP[DEFS[i].id] = DEFS[i];
  }

  var unlocked = (Storage && Storage.getJSON(ACH_KEY, null)) || {};
  if (!unlocked || typeof unlocked !== 'object' || Array.isArray(unlocked)) {
    unlocked = {};
  }

  var stats = (Storage && Storage.getJSON(STATS_KEY, null)) || {
    totalDrops: 0,
    roundsWon: 0,
    hardRoundsWon: 0
  };
  if (!stats || typeof stats !== 'object') {
    stats = { totalDrops: 0, roundsWon: 0, hardRoundsWon: 0 };
  }

  var listeners = [];
  var roundLostLife = false;
  var roundHadQuake = false;
  var seenEvents = Object.create(null);

  function persistUnlocked() {
    if (Storage) Storage.setJSON(ACH_KEY, unlocked);
  }

  function persistStats() {
    if (Storage) Storage.setJSON(STATS_KEY, stats);
  }

  function unlock(id) {
    var def = DEF_MAP[id];
    if (!def) return false;
    if (unlocked[id]) return false;

    unlocked[id] = Date.now();
    persistUnlocked();

    if (
      global.YigYikDesktop &&
      typeof global.YigYikDesktop.unlockSteamAchievement === 'function'
    ) {
      try {
        Promise.resolve(global.YigYikDesktop.unlockSteamAchievement(def.steamId)).catch(function () {});
      } catch (err) {
        // Ignore Steam bridge error
      }
    }

    var payload = {
      id: def.id,
      steamId: def.steamId,
      icon: def.icon,
      unlockedAt: unlocked[id]
    };
    for (var j = 0; j < listeners.length; j++) {
      try {
        listeners[j](payload);
      } catch (err) {
        // Ignore listener error
      }
    }
    return true;
  }

  function startRun() {
    roundLostLife = false;
    roundHadQuake = false;
    seenEvents = Object.create(null);
  }

  function startRound() {
    roundLostLife = false;
    roundHadQuake = false;
  }

  function recordLifeLost() {
    roundLostLife = true;
  }

  function recordDrop(meta) {
    var m = meta || {};
    stats.totalDrops = (Number(stats.totalDrops) || 0) + 1;
    persistStats();

    if (stats.totalDrops >= 1) unlock('FIRST_DROP');
    if (stats.totalDrops >= 50) unlock('GRAVITY_DEFIER');
    if ((m.scale && m.scale > 1.05) || m.isHeavySabotage) {
      unlock('GIANT_LANDER');
    }
  }

  function recordChatEvent(eventId) {
    var id = String(eventId || '').trim();
    if (!id) return;
    seenEvents[id] = true;
    if (id === 'deprem') {
      roundHadQuake = true;
    }
    if (Object.keys(seenEvents).length >= 3) {
      unlock('CHAT_CHAOS');
    }
  }

  function checkStackCount(count) {
    if (count >= 12) {
      unlock('TALL_STACK_12');
    }
  }

  function checkScore(score) {
    if (score >= 2500) {
      unlock('SCORE_2500');
    }
  }

  function recordRoundWin(meta) {
    var m = meta || {};
    stats.roundsWon = (Number(stats.roundsWon) || 0) + 1;
    if (m.difficulty === 'hard') {
      stats.hardRoundsWon = (Number(stats.hardRoundsWon) || 0) + 1;
      unlock('HARD_WINNER');
    }
    persistStats();

    var roundNum = Number(m.round) || 1;
    if (roundNum >= 1) unlock('ROUND_1_WIN');
    if (roundNum >= 3) unlock('ROUND_3_WIN');
    if (!roundLostLife) unlock('FLAWLESS_ROUND');
    if (m.playMode === 'daily') unlock('DAILY_PLAY');
    if (roundHadQuake) unlock('SURVIVE_QUAKE');
    if (Number(m.score) >= 2500) unlock('SCORE_2500');
  }

  function recordGameOver(meta) {
    var m = meta || {};
    if (m.playMode === 'daily') unlock('DAILY_PLAY');
    if (Number(m.score) >= 2500) unlock('SCORE_2500');
  }

  function getAll() {
    var list = [];
    for (var k = 0; k < DEFS.length; k++) {
      var d = DEFS[k];
      list.push({
        id: d.id,
        steamId: d.steamId,
        icon: d.icon,
        unlocked: !!unlocked[d.id],
        unlockedAt: unlocked[d.id] || 0
      });
    }
    return list;
  }

  function getSummary() {
    var count = 0;
    for (var k = 0; k < DEFS.length; k++) {
      if (unlocked[DEFS[k].id]) count += 1;
    }
    return {
      unlocked: count,
      total: DEFS.length,
      stats: {
        totalDrops: Number(stats.totalDrops) || 0,
        roundsWon: Number(stats.roundsWon) || 0,
        hardRoundsWon: Number(stats.hardRoundsWon) || 0
      }
    };
  }

  function resetAll() {
    unlocked = {};
    stats = { totalDrops: 0, roundsWon: 0, hardRoundsWon: 0 };
    if (Storage) {
      Storage.remove(ACH_KEY);
      Storage.remove(STATS_KEY);
    }
    startRun();
  }

  YigYik.Achievements = {
    DEFS: DEFS,
    startRun: startRun,
    startRound: startRound,
    recordLifeLost: recordLifeLost,
    recordDrop: recordDrop,
    recordChatEvent: recordChatEvent,
    checkStackCount: checkStackCount,
    checkScore: checkScore,
    recordRoundWin: recordRoundWin,
    recordGameOver: recordGameOver,
    unlock: unlock,
    isUnlocked: function (id) {
      return !!unlocked[id];
    },
    getAll: getAll,
    getSummary: getSummary,
    onUnlock: function (cb) {
      if (typeof cb === 'function') listeners.push(cb);
    },
    resetAll: resetAll
  };
})(window);
