(function (global) {
  'use strict';

  var YigYik = (global.YigYik = global.YigYik || {});
  var Art = YigYik.Art;

  function $(id) {
    return document.getElementById(id);
  }

  function t(key, vars) {
    if (YigYik.I18n && typeof YigYik.I18n.t === 'function') {
      return YigYik.I18n.t(key, vars);
    }
    return key;
  }

  function getPlatformMeta(plat) {
    if (YigYik.I18n && typeof YigYik.I18n.getPlatformMeta === 'function') {
      return YigYik.I18n.getPlatformMeta(plat);
    }
    return {
      label: plat === 'kick' ? 'Kick' : plat === 'tiktok' ? 'TikTok' : 'Twitch',
      iconKey: 'icon_platform_' + (plat === 'kick' || plat === 'tiktok' ? plat : 'twitch'),
      placeholder: '',
      bridgePlaceholder: '',
      hint: '',
      showBridge: plat !== 'twitch'
    };
  }

  function normalizePlatform(raw) {
    if (YigYik.Chat && typeof YigYik.Chat.sanitizePlatform === 'function') {
      return YigYik.Chat.sanitizePlatform(raw);
    }
    var p = String(raw || '').toLowerCase().trim();
    if (p === 'kick' || p === 'tiktok') return p;
    return 'twitch';
  }

  function formatTime(sec) {
    var s = Math.max(0, Math.ceil(sec || 0));
    var m = Math.floor(s / 60);
    var r = s % 60;
    return m + ':' + (r < 10 ? '0' + r : r);
  }

  function createUI(handlers) {
    var h = handlers || {};
    var toastTimer = null;
    var voteOptionEls = [];
    var eventChipEls = [];
    var selectedPlatform = 'twitch';
    var selectedDifficulty = 'medium';
    var activeGuideTab = 'twitch';
    var lastChatPlatform = 'twitch';
    var lastChatState = { status: 'idle', detail: '', platform: 'twitch' };
    var lastHudData = null;
    var lastEndSummary = null;
    var chatGuideOpen = false;
    var settingsOpen = false;
    var achievementsOpen = false;
    var desktopObsBaseUrl = '';
    var steamStatusCache = null;
    var bannerQueue = [];
    var bannerTimer = null;
    var bannerActive = false;

    var els = {
      loadingScreen: $('loading-screen'),
      loadingBarFill: $('loading-bar-fill'),
      loadingStatusText: $('loading-status-text'),

      hud: $('hud'),
      hudHearts: $('hud-hearts'),
      hudRound: $('hud-round'),
      hudDifficulty: $('hud-difficulty'),
      hudScore: $('hud-score'),
      hudBest: $('hud-best'),
      hudSeedPill: $('hud-seed-pill'),
      hudTimerIcon: $('hud-timer-icon'),
      hudTimerText: $('hud-timer-text'),
      hudModifiers: $('hud-modifiers'),
      chatStatus: $('chat-status'),
      chatStatusText: $('chat-status-text'),
      btnHudChatGuide: $('btn-hud-chat-guide'),
      hudNextImg: $('hud-next-img'),
      hudNextName: $('hud-next-name'),
      btnSound: $('btn-sound'),
      btnSoundIcon: $('btn-sound-icon'),
      btnFullscreen: $('btn-fullscreen'),
      btnSettings: $('btn-settings'),
      btnSettingsIcon: $('btn-settings-icon'),
      btnPause: $('btn-pause'),
      hudToast: $('hud-toast'),

      achBanner: $('achievement-banner'),
      achBannerIcon: $('ach-banner-icon'),
      achBannerTitle: $('ach-banner-title'),
      achBannerDesc: $('ach-banner-desc'),

      votePanel: $('vote-panel'),
      voteIcon: $('vote-icon'),
      votePlatformBadge: $('vote-platform-badge'),
      votePlatformImg: $('vote-platform-img'),
      votePlatformLabel: $('vote-platform-label'),
      voteTimerFill: $('vote-timer-fill'),
      voteTimerText: $('vote-timer-text'),
      voteCards: $('vote-cards'),
      eventVoteTitle: $('event-vote-title'),
      eventVoteStatus: $('event-vote-status'),
      eventTimerFill: $('event-timer-fill'),
      eventVoteGrid: $('event-vote-grid'),
      voteGiftChip: $('vote-gift-chip'),

      touchControls: $('touch-controls'),
      touchLeft: $('touch-left'),
      touchRight: $('touch-right'),
      touchRotL: $('touch-rot-l'),
      touchRotR: $('touch-rot-r'),
      touchDrop: $('touch-drop'),

      rotateOverlay: $('rotate-overlay'),
      btnIgnoreRotate: $('btn-ignore-rotate'),

      menuOverlay: $('menu-overlay'),
      menuGamepadPill: $('menu-gamepad-pill'),
      menuGamepadIcon: $('menu-gamepad-icon'),
      menuGamepadText: $('menu-gamepad-text'),
      btnMenuAchievements: $('btn-menu-achievements'),
      menuMedalIcon: $('menu-medal-icon'),
      menuAchCount: $('menu-ach-count'),
      btnLangToggle: $('btn-lang-toggle'),
      menuGlobeIcon: $('menu-globe-icon'),
      btnLangLabel: $('btn-lang-label'),
      menuLogo: $('menu-logo'),
      menuBestScore: $('menu-best-score'),
      menuDailyBest: $('menu-daily-best'),
      menuDailyDate: $('menu-daily-date'),
      menuTrophyIcon: $('menu-trophy-icon'),
      menuStarIcon: $('menu-star-icon'),
      menuChatIcon: $('menu-chat-icon'),
      diffBtnEasy: $('diff-btn-easy'),
      diffBtnMedium: $('diff-btn-medium'),
      diffBtnHard: $('diff-btn-hard'),
      diffSummaryText: $('diff-summary-text'),
      btnPlayNormal: $('btn-play-normal'),
      btnPlayDaily: $('btn-play-daily'),
      platBtnTwitch: $('plat-btn-twitch'),
      platBtnKick: $('plat-btn-kick'),
      platBtnTiktok: $('plat-btn-tiktok'),
      twitchInput: $('twitch-channel-input'),
      menuBridgeRow: $('menu-bridge-row'),
      chatBridgeInput: $('chat-bridge-input'),
      chatPlatformHint: $('chat-platform-hint'),
      btnMenuChatGuide: $('btn-menu-chat-guide'),
      btnMenuChatGuideLabel: $('btn-menu-chat-guide-label'),
      menuGuideIcon: $('menu-guide-icon'),
      btnMenuObsGuide: $('btn-menu-obs-guide'),
      menuObsGuideIcon: $('menu-obs-guide-icon'),
      btnMenuClearChat: $('btn-menu-clear-chat'),
      btnPlayChat: $('btn-play-chat'),
      btnMenuSettings: $('btn-menu-settings'),
      btnMenuFullscreen: $('btn-menu-fullscreen'),
      menuSigIcon: $('menu-sig-icon'),
      menuCreditLink: $('menu-credit-link'),
      menuCreditText: $('menu-credit-text'),
      watermarkSigIcon: $('watermark-sig-icon'),
      watermarkCreditText: $('watermark-credit-text'),

      settingsOverlay: $('settings-overlay'),
      setSound: $('set-sound'),
      setStreamer: $('set-streamer'),
      setLowFx: $('set-lowfx'),
      setHitbox: $('set-hitbox'),
      setLang: $('set-lang'),
      setDifficulty: $('set-difficulty'),
      setTouch: $('set-touch'),
      setPlatform: $('set-platform'),
      btnSetChatGuide: $('btn-set-chat-guide'),
      btnSetChatGuideLabel: $('btn-set-chat-guide-label'),
      setGuideIcon: $('set-guide-icon'),
      setBridgeRow: $('set-bridge-row'),
      setBridge: $('set-bridge'),
      setChannel: $('set-channel'),
      btnSetClearChat: $('btn-set-clear-chat'),
      btnSetConnect: $('btn-set-connect'),
      btnSetDisconnect: $('btn-set-disconnect'),
      btnSettingsClose: $('btn-settings-close'),

      achievementsOverlay: $('achievements-overlay'),
      achHeaderIcon: $('ach-header-icon'),
      achProgressPill: $('ach-progress-pill'),
      btnAchClose: $('btn-ach-close'),
      achSteamBadge: $('ach-steam-badge'),
      achievementsGrid: $('achievements-grid'),

      chatGuideOverlay: $('chat-guide-overlay'),
      guideHeaderIcon: $('guide-header-icon'),
      btnGuideClose: $('btn-guide-close'),
      guideTabTwitch: $('guide-tab-twitch'),
      guideTabKick: $('guide-tab-kick'),
      guideTabTiktok: $('guide-tab-tiktok'),
      guideTabObs: $('guide-tab-obs'),
      guidePanelTwitch: $('guide-panel-twitch'),
      guidePanelKick: $('guide-panel-kick'),
      guidePanelTiktok: $('guide-panel-tiktok'),
      guidePanelObs: $('guide-panel-obs'),
      guideKickSlug: $('guide-kick-slug'),
      guideKickApiUrl: $('guide-kick-api-url'),
      guideKickHelperNote: $('guide-kick-helper-note'),
      btnGuideKickOpen: $('btn-guide-kick-open'),
      btnGuideKickCopy: $('btn-guide-kick-copy'),
      btnGuideApplyTwitch: $('btn-guide-apply-twitch'),
      btnGuideApplyKick: $('btn-guide-apply-kick'),
      btnGuideApplyTiktok: $('btn-guide-apply-tiktok'),
      btnGuideFillTiktok: $('btn-guide-fill-tiktok'),
      guideObsUrl: $('guide-obs-url'),
      btnGuideCopyObs: $('btn-guide-copy-obs'),

      pauseOverlay: $('pause-overlay'),
      btnResume: $('btn-resume'),
      btnRestart: $('btn-restart'),
      btnPauseMenu: $('btn-pause-menu'),

      endOverlay: $('end-overlay'),
      endTitle: $('end-title'),
      endSubtitle: $('end-subtitle'),
      endScore: $('end-score'),
      endRound: $('end-round'),
      endBest: $('end-best'),
      endDifficulty: $('end-difficulty'),
      endDifficultyBadge: $('end-difficulty-badge'),
      endNewRecord: $('end-new-record'),
      endRecordStar: $('end-record-star'),
      endReplayPill: $('end-replay-pill'),
      btnPlayAgain: $('btn-play-again'),
      btnEndMenu: $('btn-end-menu'),

      lowFxPrompt: $('low-fx-prompt'),
      btnEnableLowFx: $('btn-enable-lowfx'),
      btnDismissLowFx: $('btn-dismiss-lowfx')
    };

    function setPlatformIcon(btn, uri) {
      if (!btn || !uri) return;
      var icon = btn.querySelector('.plat-btn-icon');
      if (icon) icon.src = uri;
    }

    function populateIcons() {
      var uris = Art.dataUris;
      var credits = YigYik.CONFIG && YigYik.CONFIG.credits;
      if (els.menuLogo && uris.logo) els.menuLogo.src = uris.logo;
      if (els.hudTimerIcon && uris.icon_timer) els.hudTimerIcon.src = uris.icon_timer;
      if (els.btnSettingsIcon && uris.icon_settings) els.btnSettingsIcon.src = uris.icon_settings;
      if (els.voteIcon && uris.icon_vote) els.voteIcon.src = uris.icon_vote;
      if (els.menuTrophyIcon && uris.icon_trophy) els.menuTrophyIcon.src = uris.icon_trophy;
      if (els.menuStarIcon && uris.icon_star) els.menuStarIcon.src = uris.icon_star;
      if (els.menuChatIcon && uris.icon_chat) els.menuChatIcon.src = uris.icon_chat;
      if (els.menuMedalIcon && uris.icon_medal) els.menuMedalIcon.src = uris.icon_medal;
      if (els.achHeaderIcon && uris.icon_medal) els.achHeaderIcon.src = uris.icon_medal;
      if (els.menuGamepadIcon && uris.icon_gamepad) els.menuGamepadIcon.src = uris.icon_gamepad;
      if (els.menuGlobeIcon && uris.icon_globe) els.menuGlobeIcon.src = uris.icon_globe;
      if (els.endRecordStar && uris.icon_star) els.endRecordStar.src = uris.icon_star;
      if (els.menuSigIcon && uris.icon_signature) els.menuSigIcon.src = uris.icon_signature;
      if (els.watermarkSigIcon && uris.icon_signature) els.watermarkSigIcon.src = uris.icon_signature;
      if (els.menuGuideIcon && uris.icon_help) els.menuGuideIcon.src = uris.icon_help;
      if (els.menuObsGuideIcon && uris.icon_help) els.menuObsGuideIcon.src = uris.icon_help;
      if (els.setGuideIcon && uris.icon_help) els.setGuideIcon.src = uris.icon_help;
      if (els.guideHeaderIcon && uris.icon_help) els.guideHeaderIcon.src = uris.icon_help;

      if (credits) {
        if (els.menuCreditLink && credits.url) {
          els.menuCreditLink.href = credits.url;
        }
        if (els.menuCreditText && credits.displayName) {
          var strong = els.menuCreditText.querySelector('strong');
          if (strong) strong.textContent = credits.displayName;
        }
        if (els.watermarkCreditText && credits.displayName) {
          els.watermarkCreditText.textContent = 'by ' + credits.displayName;
        }
      }

      setPlatformIcon(els.platBtnTwitch, uris.icon_platform_twitch);
      setPlatformIcon(els.platBtnKick, uris.icon_platform_kick);
      setPlatformIcon(els.platBtnTiktok, uris.icon_platform_tiktok);
      setPlatformIcon(els.guideTabTwitch, uris.icon_platform_twitch);
      setPlatformIcon(els.guideTabKick, uris.icon_platform_kick);
      setPlatformIcon(els.guideTabTiktok, uris.icon_platform_tiktok);
      setPlatformIcon(els.guideTabObs, uris.icon_chat);
      if (els.votePlatformImg && uris.icon_platform_twitch) {
        els.votePlatformImg.src = uris.icon_platform_twitch;
      }

      // Build 3 heart elements inside #hud-hearts
      if (els.hudHearts) {
        els.hudHearts.innerHTML = '';
        for (var i = 0; i < 3; i++) {
          var img = document.createElement('img');
          img.className = 'hud-heart';
          img.alt = 'Can';
          img.src = uris.icon_heart;
          els.hudHearts.appendChild(img);
        }
      }

      // Build 3 vote option cards
      if (els.voteCards) {
        els.voteCards.innerHTML = '';
        voteOptionEls = [];
        for (var j = 0; j < 3; j++) {
          var card = document.createElement('div');
          card.className = 'vote-option';
          card.innerHTML =
            '<div class="vote-opt-top">' +
              '<span class="vote-cmd">!' + (j + 1) + '</span>' +
              '<span class="vote-count">0</span>' +
            '</div>' +
            '<img class="vote-item-img" alt="Item" />' +
            '<div class="vote-item-name">-</div>' +
            '<div class="vote-bar-track"><div class="vote-bar-fill"></div></div>';
          els.voteCards.appendChild(card);
          voteOptionEls.push({
            root: card,
            count: card.querySelector('.vote-count'),
            img: card.querySelector('.vote-item-img'),
            name: card.querySelector('.vote-item-name'),
            fill: card.querySelector('.vote-bar-fill')
          });
        }
      }

      // Build 9 Olay Oylaması event chips dynamically from YigYik.CONFIG.chat.events
      if (els.eventVoteGrid) {
        els.eventVoteGrid.innerHTML = '';
        eventChipEls = [];
        var evDefs =
          (YigYik.CONFIG && YigYik.CONFIG.chat && Array.isArray(YigYik.CONFIG.chat.events) && YigYik.CONFIG.chat.events) ||
          [];
        for (var k = 0; k < evDefs.length; k++) {
          var def = evDefs[k];
          if (!def) continue;
          var chip = document.createElement('div');
          chip.className = 'event-chip' + (def.kind === 'help' ? ' is-help' : '');
          chip.setAttribute('data-event-id', def.id);
          chip.title = (YigYik.I18n && YigYik.I18n.getEventLabel(def.id)) || def.label;

          var top = document.createElement('div');
          top.className = 'event-chip-top';
          var cmdEl = document.createElement('span');
          cmdEl.className = 'event-chip-cmd';
          cmdEl.textContent = def.shortLabel || def.cmd || ('!' + def.id);
          var countEl = document.createElement('span');
          countEl.className = 'event-chip-count';
          countEl.textContent = '0';
          top.appendChild(cmdEl);
          top.appendChild(countEl);

          var bar = document.createElement('div');
          bar.className = 'event-chip-bar';
          var fill = document.createElement('div');
          fill.className = 'event-chip-fill';
          bar.appendChild(fill);

          chip.appendChild(top);
          chip.appendChild(bar);
          els.eventVoteGrid.appendChild(chip);

          eventChipEls.push({
            id: def.id,
            root: chip,
            count: countEl,
            fill: fill
          });
        }
      }

      updateAchievementCount();
      if (YigYik.I18n && typeof YigYik.I18n.applyDom === 'function') {
        YigYik.I18n.applyDom(document);
      }
    }

    function setLoadingProgress(loaded, total) {
      var pct = total > 0 ? Math.round((loaded / total) * 100) : 100;
      if (els.loadingBarFill) {
        els.loadingBarFill.style.width = pct + '%';
      }
      if (els.loadingStatusText) {
        var isEn = YigYik.I18n && YigYik.I18n.getLang() === 'en';
        var prefix = isEn ? 'Loading artwork' : 'Çizimler yükleniyor';
        els.loadingStatusText.textContent = prefix + ' (' + loaded + '/' + total + ')...';
      }
    }

    function hideLoading() {
      if (els.loadingScreen) {
        els.loadingScreen.classList.add('hidden');
      }
    }

    function showScreen(name) {
      if (els.menuOverlay) els.menuOverlay.classList.toggle('hidden', name !== 'menu');
      if (els.pauseOverlay) els.pauseOverlay.classList.toggle('hidden', name !== 'pause');
      if (els.endOverlay) els.endOverlay.classList.toggle('hidden', name !== 'end');
      if (els.hud) els.hud.classList.toggle('hidden', name === 'menu');
    }

    function setSettingsOpen(open) {
      settingsOpen = !!open;
      if (els.settingsOverlay) {
        els.settingsOverlay.classList.toggle('hidden', !settingsOpen);
      }
    }

    function setGamepadStatus(connected, label) {
      if (!els.menuGamepadPill) return;
      els.menuGamepadPill.classList.toggle('hidden', !connected);
      if (connected) {
        els.menuGamepadPill.title = label || t('gamepad_connected_pill');
        if (els.menuGamepadText) {
          els.menuGamepadText.textContent = t('gamepad_connected_pill');
        }
      }
    }

    function updateAchievementCount() {
      var sum =
        YigYik.Achievements && typeof YigYik.Achievements.getSummary === 'function'
          ? YigYik.Achievements.getSummary()
          : { unlocked: 0, total: 12 };
      var countStr = sum.unlocked + '/' + sum.total;
      if (els.menuAchCount) {
        els.menuAchCount.textContent = countStr;
      }
      if (els.achProgressPill) {
        els.achProgressPill.textContent = sum.unlocked + ' / ' + sum.total;
      }
    }

    function renderAchievements(steamStatus) {
      if (steamStatus !== undefined) {
        steamStatusCache = steamStatus;
      }
      updateAchievementCount();

      if (els.achSteamBadge) {
        var isSteam = !!(steamStatusCache && steamStatusCache.active);
        els.achSteamBadge.classList.toggle('is-steam', isSteam);
        if (isSteam) {
          els.achSteamBadge.textContent = t('ach_steam_connected', {
            user: steamStatusCache.personaName || 'Steam'
          });
        } else if (global.YigYikDesktop && global.YigYikDesktop.isDesktop) {
          els.achSteamBadge.textContent = t('ach_steam_ready');
        } else {
          els.achSteamBadge.textContent = t('ach_local_mode');
        }
      }

      if (!els.achievementsGrid || !YigYik.Achievements) return;
      var items = YigYik.Achievements.getAll();
      els.achievementsGrid.innerHTML = '';

      for (var i = 0; i < items.length; i++) {
        var ach = items[i];
        var card = document.createElement('div');
        card.className = 'ach-card' + (ach.unlocked ? ' unlocked' : '');

        var icon = document.createElement('img');
        icon.className = 'ach-card-icon';
        icon.alt = '';
        icon.src = Art.dataUris[ach.icon] || Art.dataUris.icon_medal || '';

        var body = document.createElement('div');
        body.className = 'ach-card-body';

        var top = document.createElement('div');
        top.className = 'ach-card-top';

        var title = document.createElement('div');
        title.className = 'ach-card-title';
        title.textContent = t('ach_' + ach.id + '_title');

        var badge = document.createElement('span');
        badge.className = 'ach-card-status';
        badge.textContent = ach.unlocked ? t('ach_unlocked_tag') : t('ach_locked_tag');

        top.appendChild(title);
        top.appendChild(badge);

        var desc = document.createElement('div');
        desc.className = 'ach-card-desc';
        desc.textContent = t('ach_' + ach.id + '_desc');

        body.appendChild(top);
        body.appendChild(desc);

        card.appendChild(icon);
        card.appendChild(body);
        els.achievementsGrid.appendChild(card);
      }
    }

    function setAchievementsOpen(open, steamStatus) {
      achievementsOpen = !!open;
      if (els.achievementsOverlay) {
        els.achievementsOverlay.classList.toggle('hidden', !achievementsOpen);
      }
      if (achievementsOpen) {
        renderAchievements(steamStatus);
      }
    }

    function pumpBannerQueue() {
      if (bannerActive || !bannerQueue.length || !els.achBanner) return;
      var nextAch = bannerQueue.shift();
      bannerActive = true;
      if (els.achBannerIcon) {
        els.achBannerIcon.src = Art.dataUris[nextAch.icon] || Art.dataUris.icon_medal || '';
      }
      if (els.achBannerTitle) {
        els.achBannerTitle.textContent = t('ach_' + nextAch.id + '_title');
      }
      if (els.achBannerDesc) {
        els.achBannerDesc.textContent = t('ach_' + nextAch.id + '_desc');
      }
      els.achBanner.classList.remove('hidden');
      if (bannerTimer) {
        global.clearTimeout(bannerTimer);
      }
      bannerTimer = global.setTimeout(function () {
        if (els.achBanner) {
          els.achBanner.classList.add('hidden');
        }
        bannerActive = false;
        pumpBannerQueue();
      }, 3400);
    }

    function showAchievementBanner(ach) {
      if (!ach || !ach.id) return;
      updateAchievementCount();
      if (achievementsOpen) {
        renderAchievements();
      }
      bannerQueue.push(ach);
      pumpBannerQueue();
    }

    function setDesktopObsBaseUrl(url) {
      desktopObsBaseUrl = String(url || '').trim();
      updateObsPreviewUrl();
    }

    function updateLives(lives, maxLives) {
      if (!els.hudHearts) return;
      var total = Math.max(1, maxLives || 3);
      var imgs = els.hudHearts.querySelectorAll('img');
      if (imgs.length !== total) {
        els.hudHearts.innerHTML = '';
        for (var hIdx = 0; hIdx < total; hIdx++) {
          var heartImg = document.createElement('img');
          heartImg.className = 'hud-heart';
          heartImg.alt = 'Heart';
          els.hudHearts.appendChild(heartImg);
        }
        imgs = els.hudHearts.querySelectorAll('img');
      }
      for (var i = 0; i < imgs.length; i++) {
        var alive = i < lives;
        imgs[i].src = alive ? Art.dataUris.icon_heart : Art.dataUris.icon_heart_empty;
        imgs[i].classList.toggle('lost', !alive);
        imgs[i].style.display = '';
      }
    }

    function updateSoundIcon(soundOn) {
      if (els.btnSoundIcon) {
        els.btnSoundIcon.src = soundOn ? Art.dataUris.icon_sound_on : Art.dataUris.icon_sound_off;
      }
      if (els.setSound) {
        els.setSound.checked = !!soundOn;
      }
    }

    function updateHud(data) {
      lastHudData = data || null;
      if (els.hudRound) els.hudRound.textContent = t('hud_round_badge', { round: data.round });
      if (els.hudDifficulty && data.difficultyId) {
        var diffTxt =
          (YigYik.I18n && YigYik.I18n.getDifficultyLabel(data.difficultyId)) ||
          data.difficultyLabel ||
          t('diff_medium_label');
        els.hudDifficulty.textContent = diffTxt;
        els.hudDifficulty.className = 'hud-diff-badge diff-' + data.difficultyId;
      }
      if (els.hudScore) els.hudScore.textContent = String(data.score);
      if (els.hudBest) els.hudBest.textContent = t('hud_best_sub', { val: data.bestScore });
      if (els.hudTimerText) {
        els.hudTimerText.textContent = formatTime(data.timeLeft);
        els.hudTimerText.classList.toggle('urgent', data.timeLeft <= 15);
      }

      if (els.hudSeedPill) {
        if (data.seedLabel) {
          els.hudSeedPill.textContent = data.seedLabel;
          els.hudSeedPill.classList.remove('hidden');
        } else {
          els.hudSeedPill.classList.add('hidden');
        }
      }

      if (data.nextItem && els.hudNextImg && els.hudNextName) {
        var uri = Art.dataUris[data.nextItem.id];
        if (uri && els.hudNextImg.getAttribute('data-item-id') !== data.nextItem.id) {
          els.hudNextImg.src = uri;
          els.hudNextImg.setAttribute('data-item-id', data.nextItem.id);
        }
        els.hudNextName.textContent =
          (YigYik.I18n && YigYik.I18n.getItemName(data.nextItem)) || data.nextItem.name;
      }

      if (els.hudModifiers) {
        var tags = [];
        if (data.windDir) {
          tags.push('<span class="mod-chip wind">' + t(data.windDir > 0 ? 'hud_wind_right' : 'hud_wind_left') + '</span>');
        } else if (data.windLabel) {
          tags.push('<span class="mod-chip wind">' + data.windLabel + '</span>');
        }
        if (data.slippery) tags.push('<span class="mod-chip slip">' + t('hud_mod_slip') + '</span>');
        if (data.quakeActive) {
          var qt = data.quakeTime > 0 ? ' ' + Math.ceil(data.quakeTime) + 's' : '';
          tags.push('<span class="mod-chip quake">' + t('hud_mod_quake', { time: qt }) + '</span>');
        }
        if (data.iceActive) {
          tags.push('<span class="mod-chip ice">' + t('hud_mod_ice', { time: Math.ceil(data.iceTime || 0) }) + '</span>');
        }
        if (data.bouncyActive) {
          tags.push('<span class="mod-chip bounce">' + t('hud_mod_bounce', { time: Math.ceil(data.bouncyTime || 0) }) + '</span>');
        }
        if (data.spaceActive) {
          tags.push('<span class="mod-chip space">' + t('hud_mod_space', { time: Math.ceil(data.spaceTime || 0) }) + '</span>');
        }
        if (data.invertActive) {
          tags.push('<span class="mod-chip invert">' + t('hud_mod_invert', { time: Math.ceil(data.invertTime || 0) }) + '</span>');
        }
        if (data.shieldActive) {
          tags.push('<span class="mod-chip shield">' + t('hud_mod_shield', { time: Math.ceil(data.shieldTime || 0) }) + '</span>');
        }
        if (data.heavyQueued) tags.push('<span class="mod-chip heavy">' + t('hud_mod_heavy') + '</span>');
        if (data.giantQueued) tags.push('<span class="mod-chip giant">' + t('hud_mod_giant') + '</span>');
        els.hudModifiers.innerHTML = tags.join('');
      }
    }

    function updateChatStatus(status, detail, platform) {
      var plat = normalizePlatform(platform || selectedPlatform);
      lastChatState = { status: status, detail: detail || '', platform: plat };
      if (!els.chatStatus || !els.chatStatusText) return;
      var platMeta = getPlatformMeta(plat);
      var platLabel = platMeta.label || 'Twitch';
      lastChatPlatform = plat;
      if (status === 'idle') {
        els.chatStatus.className = 'chat-pill status-idle hidden';
        els.chatStatusText.textContent = t('chat_off');
        if (els.btnHudChatGuide) {
          els.btnHudChatGuide.classList.remove('needs-help');
          els.btnHudChatGuide.textContent = t('chat_help_short');
        }
        return;
      }
      els.chatStatus.className = 'chat-pill status-' + status + ' plat-' + plat;
      var label = t('chat_off');
      if (status === 'connecting') label = t('chat_connecting', { plat: platLabel });
      else if (status === 'connected') label = t('chat_connected', { plat: platLabel, detail: detail || '' });
      else if (status === 'reconnecting') {
        label = t('chat_reconnecting', { plat: platLabel, detail: detail || '...' });
      } else if (status === 'cors_hint') {
        label = t('chat_cors_hint', { detail: detail || t('chat_cors_detail_default') });
      } else if (status === 'bridge_wait') {
        label = t('chat_bridge_wait', { plat: platLabel });
      } else if (status === 'error') {
        label = t('chat_error', { plat: platLabel });
      }
      els.chatStatusText.textContent = label;
      if (els.btnHudChatGuide) {
        var needsHelp =
          status === 'cors_hint' ||
          status === 'bridge_wait' ||
          status === 'reconnecting' ||
          status === 'error';
        els.btnHudChatGuide.classList.toggle('needs-help', needsHelp);
        els.btnHudChatGuide.textContent = needsHelp ? t('chat_help_needs') : t('chat_help_short');
      }
    }

    function updateVotePanel(visible, poll) {
      if (!els.votePanel) return;
      els.votePanel.classList.toggle('hidden', !visible);
      if (!visible || !poll) return;

      var plat = normalizePlatform(poll.platform || selectedPlatform);
      var meta = getPlatformMeta(plat);
      els.votePanel.classList.remove('plat-twitch', 'plat-kick', 'plat-tiktok');
      els.votePanel.classList.add('plat-' + plat);

      if (els.votePlatformImg && Art.dataUris[meta.iconKey]) {
        els.votePlatformImg.src = Art.dataUris[meta.iconKey];
      }
      if (els.votePlatformLabel) {
        els.votePlatformLabel.textContent = meta.label;
      }
      if (els.voteGiftChip) {
        els.voteGiftChip.classList.toggle('hidden', plat !== 'tiktok');
      }

      var pctTime = poll.duration > 0 ? Math.max(0, Math.min(100, (poll.timeLeft / poll.duration) * 100)) : 0;
      if (els.voteTimerFill) els.voteTimerFill.style.width = pctTime + '%';
      if (els.voteTimerText) els.voteTimerText.textContent = Math.ceil(poll.timeLeft) + 's';

      for (var i = 0; i < 3; i++) {
        var el = voteOptionEls[i];
        var opt = poll.options[i];
        if (!el || !opt) continue;
        var count = poll.counts[i] || 0;
        var share = poll.totalVotes > 0 ? Math.round((count / poll.totalVotes) * 100) : 0;
        var uri = Art.dataUris[opt.id];
        if (uri && el.img.getAttribute('data-item-id') !== opt.id) {
          el.img.src = uri;
          el.img.setAttribute('data-item-id', opt.id);
        }
        el.name.textContent = (YigYik.I18n && YigYik.I18n.getItemName(opt)) || opt.name;
        el.count.textContent = String(count);
        el.fill.style.width = share + '%';
      }

      var ep = poll.eventPoll;
      if (ep) {
        if (els.eventVoteStatus) {
          if (ep.phase === 'voting') {
            els.eventVoteStatus.textContent = t('event_vote_voting', {
              sec: Math.ceil(ep.timeLeft),
              total: ep.totalVotes
            });
            els.eventVoteStatus.className = 'event-vote-status voting';
          } else if (ep.phase === 'cooldown') {
            els.eventVoteStatus.textContent = t('event_vote_cooldown', { sec: Math.ceil(ep.cooldownLeft) });
            els.eventVoteStatus.className = 'event-vote-status cooldown';
          } else {
            els.eventVoteStatus.textContent = t('event_vote_ready');
            els.eventVoteStatus.className = 'event-vote-status ready';
          }
        }
        if (els.eventTimerFill) {
          var evPct = 0;
          if (ep.phase === 'voting' && ep.duration > 0) {
            evPct = Math.max(0, Math.min(100, (ep.timeLeft / ep.duration) * 100));
          } else if (ep.phase === 'cooldown' && ep.cooldownDuration > 0) {
            evPct = Math.max(0, Math.min(100, (ep.cooldownLeft / ep.cooldownDuration) * 100));
          }
          els.eventTimerFill.style.width = evPct + '%';
          els.eventTimerFill.classList.toggle('cooldown', ep.phase === 'cooldown');
          els.eventTimerFill.classList.toggle('voting', ep.phase === 'voting');
        }
        var evCounts = ep.counts || {};
        var isCooling = ep.phase === 'cooldown';
        for (var eIdx = 0; eIdx < eventChipEls.length; eIdx++) {
          var ce = eventChipEls[eIdx];
          var c = evCounts[ce.id] || 0;
          var sharePct = ep.totalVotes > 0 ? Math.round((c / ep.totalVotes) * 100) : 0;
          ce.count.textContent = String(c);
          ce.fill.style.width = sharePct + '%';
          ce.root.classList.toggle('leading', !isCooling && ep.leaderId === ce.id && c > 0);
          ce.root.classList.toggle('cooldown', isCooling);
        }
      }
    }

    function showToast(message, variant) {
      if (!els.hudToast) return;
      els.hudToast.textContent = message;
      els.hudToast.className = 'hud-toast ' + (variant || 'info');
      if (toastTimer) {
        global.clearTimeout(toastTimer);
      }
      toastTimer = global.setTimeout(function () {
        if (els.hudToast) {
          els.hudToast.classList.add('hidden');
        }
      }, 2400);
    }

    function updateMenuStats(bestScore, dailyBest, dailyDate) {
      if (els.menuBestScore) els.menuBestScore.textContent = String(bestScore || 0);
      if (els.menuDailyBest) els.menuDailyBest.textContent = String(dailyBest || 0);
      if (els.menuDailyDate) els.menuDailyDate.textContent = dailyDate || '';
    }

    function showEndOverlay(summary) {
      var s = summary || {};
      lastEndSummary = s;
      if (els.endTitle) els.endTitle.textContent = s.title || t('end_title_default');
      if (els.endSubtitle) {
        if (s.endReason === 'timeout') {
          els.endSubtitle.textContent = t('end_subtitle_timeout');
        } else if (s.endReason === 'lives') {
          els.endSubtitle.textContent = t('end_subtitle_lives', { maxLives: s.maxLives || 3 });
        } else {
          els.endSubtitle.textContent = s.subtitle || t('end_subtitle_default');
        }
      }
      if (els.endScore) els.endScore.textContent = String(s.score || 0);
      if (els.endRound) els.endRound.textContent = String(s.round || 1);
      if (els.endBest) els.endBest.textContent = String(s.bestScore || 0);
      if (els.endDifficulty) {
        var dTxt =
          s.difficultyId && YigYik.I18n
            ? YigYik.I18n.getDifficultyLabel(s.difficultyId)
            : s.difficultyLabel;
        if (dTxt) els.endDifficulty.textContent = dTxt;
      }
      if (els.endNewRecord) els.endNewRecord.classList.toggle('hidden', !s.isNewRecord);
      if (els.endReplayPill) els.endReplayPill.classList.toggle('hidden', !s.replayActive);
      showScreen('end');
    }

    function setTouchVisible(visible) {
      if (els.touchControls) {
        els.touchControls.classList.toggle('hidden', !visible);
      }
      if (document.body) {
        document.body.classList.toggle('touch-active', !!visible);
      }
    }

    function setRotateVisible(visible) {
      if (els.rotateOverlay) {
        els.rotateOverlay.classList.toggle('hidden', !visible);
      }
    }

    function setLowFxPromptVisible(visible) {
      if (els.lowFxPrompt) {
        els.lowFxPrompt.classList.toggle('hidden', !visible);
      }
    }

    function fallbackCopyText(text, successMsg) {
      try {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.left = '-9999px';
        ta.style.top = '0';
        document.body.appendChild(ta);
        ta.select();
        ta.setSelectionRange(0, text.length);
        var ok = false;
        try {
          ok = document.execCommand('copy');
        } catch (err) {
          ok = false;
        }
        document.body.removeChild(ta);
        showToast(ok ? successMsg : t('toast_copy_fail'), ok ? 'win' : 'danger');
      } catch (err2) {
        showToast(t('toast_copy_fail'), 'danger');
      }
    }

    function copyTextToClipboard(text, successMsg) {
      var val = String(text || '');
      if (!val) return;
      if (global.navigator && global.navigator.clipboard && global.navigator.clipboard.writeText) {
        global.navigator.clipboard.writeText(val).then(
          function () {
            showToast(successMsg, 'win');
          },
          function () {
            fallbackCopyText(val, successMsg);
          }
        );
      } else {
        fallbackCopyText(val, successMsg);
      }
    }

    function sanitizeKickSlugForApi(raw) {
      var s = String(raw || '').trim();
      s = s.replace(/^https?:\/\/(www\.)?kick\.com\//i, '');
      s = s.replace(/^@+/, '');
      s = s.split(/[/?#\s]/)[0] || '';
      return s.replace(/[^a-zA-Z0-9_-]/g, '');
    }

    function updateKickApiHelper() {
      var rawVal = els.guideKickSlug ? els.guideKickSlug.value : '';
      var slug = sanitizeKickSlugForApi(rawVal);
      var isNumericId = /^\d{4,}$/.test(slug);
      var isEn = YigYik.I18n && YigYik.I18n.getLang() === 'en';
      var displaySlug = !slug || isNumericId ? (isEn ? 'channel' : 'kanaladi') : slug;
      if (els.guideKickApiUrl) {
        els.guideKickApiUrl.textContent = 'https://kick.com/api/v2/channels/' + displaySlug;
      }
      if (els.guideKickHelperNote) {
        if (isNumericId) {
          els.guideKickHelperNote.textContent = isEn
            ? 'That number (' + slug + ') already looks like a Chatroom ID! Paste it directly in the Kick channel box.'
            : 'Girdiğin sayı (' + slug + ') zaten bir Chatroom ID gibi görünüyor! Bunu doğrudan Kick kanal kutusuna yazabilirsin.';
        } else if (slug) {
          els.guideKickHelperNote.textContent = isEn
            ? 'Click "Open Kick API", find "chatroom":{"id":123456} on the page, and paste it in the channel box.'
            : '"API Sayfasını Aç" ile açılan metinde "chatroom":{"id":123456} sayısını bul ve kanal kutusuna yapıştır.';
        } else {
          els.guideKickHelperNote.textContent = isEn
            ? 'Type your channel slug, open the API page, and copy the "chatroom":{"id":123456} number.'
            : 'Kanal adını yaz, API sayfasını aç ve açılan sayfada "chatroom":{"id":123456} sayısını al.';
        }
      }
      return { slug: slug, isNumericId: isNumericId };
    }

    function buildObsPreviewUrl() {
      var loc = global.location;
      var isEn = YigYik.I18n && YigYik.I18n.getLang() === 'en';
      var base = '';
      if (desktopObsBaseUrl) {
        base = desktopObsBaseUrl;
      } else if (loc && (loc.protocol === 'http:' || loc.protocol === 'https:')) {
        base = loc.origin + loc.pathname;
      } else {
        base = isEn ? 'https://YOUR-SITE.vercel.app/' : 'https://SENIN-SITEN.vercel.app/';
      }
      var qs = new URLSearchParams();
      qs.set('obs', '1');

      var rawCh = settingsOpen
        ? (els.setChannel && els.setChannel.value) || (els.twitchInput && els.twitchInput.value) || ''
        : (els.twitchInput && els.twitchInput.value) || (els.setChannel && els.setChannel.value) || '';
      var rawBr = settingsOpen
        ? (els.setBridge && els.setBridge.value) || (els.chatBridgeInput && els.chatBridgeInput.value) || ''
        : (els.chatBridgeInput && els.chatBridgeInput.value) || (els.setBridge && els.setBridge.value) || '';

      var cleanCh = YigYik.Chat
        ? YigYik.Chat.sanitizeChannel(rawCh, selectedPlatform)
        : String(rawCh || '').trim();
      var cleanBr = YigYik.Chat
        ? YigYik.Chat.sanitizeBridgeUrl(rawBr)
        : String(rawBr || '').trim();

      if (cleanCh || (selectedPlatform !== 'twitch' && cleanBr)) {
        qs.set('platform', selectedPlatform);
        if (cleanCh) qs.set('channel', cleanCh);
        if (selectedPlatform !== 'twitch' && cleanBr) qs.set('bridge', cleanBr);
      }
      if (selectedDifficulty && selectedDifficulty !== 'medium') {
        qs.set('difficulty', selectedDifficulty);
      }
      if (isEn) {
        qs.set('lang', 'en');
      }
      return base + '?' + qs.toString();
    }

    function updateObsPreviewUrl() {
      if (els.guideObsUrl) {
        els.guideObsUrl.textContent = buildObsPreviewUrl();
      }
    }

    function setGuideTab(tab) {
      var target = String(tab || '').toLowerCase();
      if (target !== 'kick' && target !== 'tiktok' && target !== 'obs') {
        target = 'twitch';
      }
      activeGuideTab = target;

      var entries = [
        { id: 'twitch', btn: els.guideTabTwitch, panel: els.guidePanelTwitch },
        { id: 'kick', btn: els.guideTabKick, panel: els.guidePanelKick },
        { id: 'tiktok', btn: els.guideTabTiktok, panel: els.guidePanelTiktok },
        { id: 'obs', btn: els.guideTabObs, panel: els.guidePanelObs }
      ];
      for (var i = 0; i < entries.length; i++) {
        var isActive = entries[i].id === target;
        if (entries[i].btn) {
          entries[i].btn.classList.toggle('active', isActive);
          entries[i].btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
        }
        if (entries[i].panel) {
          entries[i].panel.classList.toggle('hidden', !isActive);
        }
      }

      if (target === 'kick' && els.guideKickSlug && !els.guideKickSlug.value.trim()) {
        var existingCh =
          (els.twitchInput && els.twitchInput.value) ||
          (els.setChannel && els.setChannel.value) ||
          '';
        var cleanExisting = sanitizeKickSlugForApi(existingCh);
        if (cleanExisting && !/^\d{4,}$/.test(cleanExisting)) {
          els.guideKickSlug.value = cleanExisting;
        }
      }
      updateKickApiHelper();
      updateObsPreviewUrl();
    }

    function setChatGuideOpen(open, initialTab) {
      var nextOpen = !!open;
      var wasOpen = chatGuideOpen;
      chatGuideOpen = nextOpen;
      if (els.chatGuideOverlay) {
        els.chatGuideOverlay.classList.toggle('hidden', !nextOpen);
      }
      if (nextOpen) {
        setGuideTab(initialTab || selectedPlatform || 'twitch');
      }
      if (nextOpen && !wasOpen && h.onOpenChatGuide) {
        h.onOpenChatGuide();
      } else if (!nextOpen && wasOpen && h.onCloseChatGuide) {
        h.onCloseChatGuide();
      }
    }

    function setSelectedDifficulty(difficulty) {
      var diffId =
        typeof YigYik.sanitizeDifficulty === 'function'
          ? YigYik.sanitizeDifficulty(difficulty)
          : 'medium';
      var diffCfg =
        typeof YigYik.getDifficultyConfig === 'function'
          ? YigYik.getDifficultyConfig(diffId)
          : null;
      selectedDifficulty = diffId;

      var btns = [
        { el: els.diffBtnEasy, id: 'easy' },
        { el: els.diffBtnMedium, id: 'medium' },
        { el: els.diffBtnHard, id: 'hard' }
      ];
      for (var i = 0; i < btns.length; i++) {
        var btn = btns[i].el;
        if (!btn) continue;
        var active = btns[i].id === diffId;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      }

      if (els.setDifficulty && els.setDifficulty.value !== diffId) {
        els.setDifficulty.value = diffId;
      }
      if (els.diffSummaryText) {
        var sumTxt =
          (YigYik.I18n && YigYik.I18n.getDifficultySummary(diffId)) ||
          (diffCfg && diffCfg.summary) ||
          '';
        els.diffSummaryText.textContent = sumTxt;
      }
      updateObsPreviewUrl();
    }

    function updateClearButtonsState() {
      var meta = getPlatformMeta(selectedPlatform);
      var hasCh = Boolean(
        (els.twitchInput && els.twitchInput.value.trim()) ||
        (els.setChannel && els.setChannel.value.trim())
      );
      var hasBr = Boolean(
        meta.showBridge &&
        ((els.chatBridgeInput && els.chatBridgeInput.value.trim()) ||
          (els.setBridge && els.setBridge.value.trim()))
      );
      var hasVal = hasCh || hasBr;
      if (els.btnMenuClearChat) els.btnMenuClearChat.disabled = !hasVal;
      if (els.btnSetClearChat) els.btnSetClearChat.disabled = !hasVal;
    }

    function setChatInputs(channelVal, bridgeVal) {
      var ch = String(channelVal || '');
      var br = selectedPlatform === 'twitch' ? '' : String(bridgeVal || '');
      if (els.twitchInput) els.twitchInput.value = ch;
      if (els.setChannel) els.setChannel.value = ch;
      if (els.chatBridgeInput) els.chatBridgeInput.value = br;
      if (els.setBridge) els.setBridge.value = br;
      updateClearButtonsState();
      updateObsPreviewUrl();
    }

    function setSelectedPlatform(platform) {
      selectedPlatform = normalizePlatform(platform);
      var meta = getPlatformMeta(selectedPlatform);

      var tabs = [
        { el: els.platBtnTwitch, id: 'twitch' },
        { el: els.platBtnKick, id: 'kick' },
        { el: els.platBtnTiktok, id: 'tiktok' }
      ];
      for (var i = 0; i < tabs.length; i++) {
        var btn = tabs[i].el;
        if (!btn) continue;
        var active = tabs[i].id === selectedPlatform;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      }

      if (els.setPlatform && els.setPlatform.value !== selectedPlatform) {
        els.setPlatform.value = selectedPlatform;
      }
      if (els.twitchInput) {
        els.twitchInput.placeholder = meta.placeholder;
      }
      if (els.setChannel) {
        els.setChannel.placeholder = meta.placeholder;
      }
      if (els.chatPlatformHint) {
        els.chatPlatformHint.textContent = meta.hint;
      }
      if (els.btnMenuChatGuideLabel) {
        els.btnMenuChatGuideLabel.textContent = t('plat_guide_how', { plat: meta.label });
      }
      if (els.btnSetChatGuideLabel) {
        els.btnSetChatGuideLabel.textContent = t('plat_guide_short', { plat: meta.label });
      }
      if (els.menuBridgeRow) {
        els.menuBridgeRow.classList.toggle('hidden', !meta.showBridge);
      }
      if (els.setBridgeRow) {
        els.setBridgeRow.classList.toggle('hidden', !meta.showBridge);
      }
      if (els.chatBridgeInput) {
        els.chatBridgeInput.placeholder = meta.bridgePlaceholder;
      }
      if (els.setBridge) {
        els.setBridge.placeholder = meta.bridgePlaceholder;
      }
      updateClearButtonsState();
      updateObsPreviewUrl();
    }

    function syncSettingsControls(cfg) {
      if (els.setSound) els.setSound.checked = !!cfg.sound;
      if (els.setStreamer) els.setStreamer.checked = !!cfg.streamerMode;
      if (els.setLowFx) els.setLowFx.checked = !!cfg.lowFx;
      if (els.setHitbox) els.setHitbox.checked = !!cfg.showHitboxes;
      if (els.setLang && YigYik.I18n) els.setLang.value = YigYik.I18n.getLang();
      if (els.setTouch) els.setTouch.value = cfg.touchMode || 'auto';
      setSelectedDifficulty(cfg.difficulty || 'medium');
      setSelectedPlatform(cfg.platform || 'twitch');
      setChatInputs(
        cfg.channel !== undefined ? cfg.channel : '',
        cfg.bridgeUrl !== undefined ? cfg.bridgeUrl : ''
      );
      document.body.classList.toggle('streamer-mode', !!cfg.streamerMode);
      updateObsPreviewUrl();
    }

    function refreshLocalization() {
      if (YigYik.I18n && typeof YigYik.I18n.applyDom === 'function') {
        YigYik.I18n.applyDom(document);
      }
      if (els.setLang && YigYik.I18n) {
        els.setLang.value = YigYik.I18n.getLang();
      }
      for (var i = 0; i < eventChipEls.length; i++) {
        var ce = eventChipEls[i];
        if (ce && ce.root && YigYik.I18n) {
          ce.root.title = YigYik.I18n.getEventLabel(ce.id);
        }
      }
      setSelectedDifficulty(selectedDifficulty);
      setSelectedPlatform(selectedPlatform);
      updateKickApiHelper();
      updateObsPreviewUrl();
      updateAchievementCount();
      if (els.menuGamepadPill && !els.menuGamepadPill.classList.contains('hidden')) {
        if (els.menuGamepadText) {
          els.menuGamepadText.textContent = t('gamepad_connected_pill');
        }
      }
      if (achievementsOpen) {
        renderAchievements();
      }
      if (lastChatState) {
        updateChatStatus(lastChatState.status, lastChatState.detail, lastChatState.platform);
      }
      if (lastHudData) {
        updateHud(lastHudData);
      }
      if (lastEndSummary && els.endOverlay && !els.endOverlay.classList.contains('hidden')) {
        showEndOverlay(lastEndSummary);
      }
    }

    function setFullscreenSupported(supported) {
      if (els.btnFullscreen) els.btnFullscreen.classList.toggle('hidden', !supported);
      if (els.btnMenuFullscreen) els.btnMenuFullscreen.classList.toggle('hidden', !supported);
    }

    function bindHoldButton(el, onStateChange) {
      if (!el) return;
      function down(ev) {
        ev.preventDefault();
        el.classList.add('pressed');
        onStateChange(true);
      }
      function up(ev) {
        if (ev) ev.preventDefault();
        el.classList.remove('pressed');
        onStateChange(false);
      }
      el.addEventListener('pointerdown', down);
      el.addEventListener('pointerup', up);
      el.addEventListener('pointercancel', up);
      el.addEventListener('pointerleave', up);
    }

    function bindEvents() {
      var diffButtons = [els.diffBtnEasy, els.diffBtnMedium, els.diffBtnHard];
      for (var di = 0; di < diffButtons.length; di++) {
        (function (btn) {
          if (!btn) return;
          btn.addEventListener('click', function () {
            var d = btn.getAttribute('data-difficulty') || 'medium';
            setSelectedDifficulty(d);
            if (h.onSettingChange) h.onSettingChange('difficulty', d);
          });
        })(diffButtons[di]);
      }

      if (els.btnPlayNormal) {
        els.btnPlayNormal.addEventListener('click', function () {
          if (h.onStartNormal) h.onStartNormal();
        });
      }
      if (els.btnPlayDaily) {
        els.btnPlayDaily.addEventListener('click', function () {
          if (h.onStartDaily) h.onStartDaily();
        });
      }
      function triggerMenuChatStart() {
        var ch = els.twitchInput ? els.twitchInput.value : '';
        var bridge = els.chatBridgeInput ? els.chatBridgeInput.value : '';
        if (els.setChannel) els.setChannel.value = ch;
        if (els.setBridge) els.setBridge.value = bridge;
        if (h.onStartChat) {
          h.onStartChat({
            platform: selectedPlatform,
            channel: ch,
            bridgeUrl: bridge
          });
        }
      }

      var platButtons = [els.platBtnTwitch, els.platBtnKick, els.platBtnTiktok];
      for (var pi = 0; pi < platButtons.length; pi++) {
        (function (btn) {
          if (!btn) return;
          btn.addEventListener('click', function () {
            var p = btn.getAttribute('data-platform') || 'twitch';
            setSelectedPlatform(p);
            if (h.onSettingChange) h.onSettingChange('platform', selectedPlatform);
          });
        })(platButtons[pi]);
      }

      if (els.btnMenuClearChat) {
        els.btnMenuClearChat.addEventListener('click', function () {
          if (h.onClearChatInputs) h.onClearChatInputs(selectedPlatform);
        });
      }
      if (els.btnPlayChat) {
        els.btnPlayChat.addEventListener('click', triggerMenuChatStart);
      }
      if (els.twitchInput) {
        els.twitchInput.addEventListener('input', function () {
          if (els.setChannel) els.setChannel.value = els.twitchInput.value;
          if (h.onSettingChange) h.onSettingChange('channel', els.twitchInput.value);
          updateClearButtonsState();
          updateObsPreviewUrl();
        });
        els.twitchInput.addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter') {
            ev.preventDefault();
            triggerMenuChatStart();
          }
        });
      }
      if (els.chatBridgeInput) {
        els.chatBridgeInput.addEventListener('input', function () {
          if (els.setBridge) els.setBridge.value = els.chatBridgeInput.value;
          if (h.onSettingChange) h.onSettingChange('bridgeUrl', els.chatBridgeInput.value);
          updateClearButtonsState();
          updateObsPreviewUrl();
        });
        els.chatBridgeInput.addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter') {
            ev.preventDefault();
            triggerMenuChatStart();
          }
        });
      }

      if (els.btnMenuChatGuide) {
        els.btnMenuChatGuide.addEventListener('click', function () {
          setChatGuideOpen(true, selectedPlatform);
        });
      }
      if (els.btnMenuObsGuide) {
        els.btnMenuObsGuide.addEventListener('click', function () {
          setChatGuideOpen(true, 'obs');
        });
      }
      if (els.btnSetChatGuide) {
        els.btnSetChatGuide.addEventListener('click', function () {
          setChatGuideOpen(true, selectedPlatform);
        });
      }
      if (els.btnHudChatGuide) {
        els.btnHudChatGuide.addEventListener('click', function (ev) {
          ev.stopPropagation();
          setChatGuideOpen(true, lastChatPlatform || selectedPlatform);
        });
      }
      if (els.btnGuideClose) {
        els.btnGuideClose.addEventListener('click', function () {
          setChatGuideOpen(false);
        });
      }
      if (els.chatGuideOverlay) {
        els.chatGuideOverlay.addEventListener('click', function (ev) {
          if (ev.target === els.chatGuideOverlay) {
            setChatGuideOpen(false);
          }
        });
      }

      var guideTabs = [els.guideTabTwitch, els.guideTabKick, els.guideTabTiktok, els.guideTabObs];
      for (var gt = 0; gt < guideTabs.length; gt++) {
        (function (btn) {
          if (!btn) return;
          btn.addEventListener('click', function () {
            var tab = btn.getAttribute('data-guide-tab') || 'twitch';
            setGuideTab(tab);
          });
        })(guideTabs[gt]);
      }

      if (els.guideKickSlug) {
        els.guideKickSlug.addEventListener('input', updateKickApiHelper);
      }
      if (els.btnGuideKickOpen) {
        els.btnGuideKickOpen.addEventListener('click', function () {
          var info = updateKickApiHelper();
          if (!info.slug) {
            showToast(t('toast_kick_open_empty'), 'danger');
            return;
          }
          if (info.isNumericId) {
            showToast(t('toast_kick_already_id'), 'info');
            return;
          }
          var apiUrl = 'https://kick.com/api/v2/channels/' + info.slug;
          var win = global.open(apiUrl, '_blank', 'noopener,noreferrer');
          if (!win) {
            copyTextToClipboard(apiUrl, t('toast_kick_api_copied'));
          }
        });
      }
      if (els.btnGuideKickCopy) {
        els.btnGuideKickCopy.addEventListener('click', function () {
          updateKickApiHelper();
          var apiUrl = els.guideKickApiUrl ? els.guideKickApiUrl.textContent : '';
          copyTextToClipboard(apiUrl, t('toast_kick_api_copy_ok'));
        });
      }

      function applyGuidePlatformAndFocus(plat) {
        setSelectedPlatform(plat);
        if (h.onSettingChange) h.onSettingChange('platform', plat);
        setChatGuideOpen(false);
        var focusTarget = null;
        if (settingsOpen && els.setChannel) {
          focusTarget = els.setChannel;
        } else if (
          els.menuOverlay &&
          !els.menuOverlay.classList.contains('hidden') &&
          els.twitchInput
        ) {
          focusTarget = els.twitchInput;
        }
        if (focusTarget) {
          try {
            focusTarget.focus();
          } catch (err) {
            // Ignore focus error
          }
        }
      }

      if (els.btnGuideApplyTwitch) {
        els.btnGuideApplyTwitch.addEventListener('click', function () {
          applyGuidePlatformAndFocus('twitch');
        });
      }
      if (els.btnGuideApplyKick) {
        els.btnGuideApplyKick.addEventListener('click', function () {
          applyGuidePlatformAndFocus('kick');
        });
      }
      if (els.btnGuideApplyTiktok) {
        els.btnGuideApplyTiktok.addEventListener('click', function () {
          applyGuidePlatformAndFocus('tiktok');
        });
      }
      if (els.btnGuideFillTiktok) {
        els.btnGuideFillTiktok.addEventListener('click', function () {
          var defaultBridge = 'ws://localhost:21213';
          setSelectedPlatform('tiktok');
          if (h.onSettingChange) {
            h.onSettingChange('platform', 'tiktok');
          }
          if (els.chatBridgeInput) els.chatBridgeInput.value = defaultBridge;
          if (els.setBridge) els.setBridge.value = defaultBridge;
          if (h.onSettingChange) {
            h.onSettingChange('bridgeUrl', defaultBridge);
          }
          updateClearButtonsState();
          updateObsPreviewUrl();
          showToast(t('toast_tiktok_filled'), 'win');
        });
      }
      if (els.btnGuideCopyObs) {
        els.btnGuideCopyObs.addEventListener('click', function () {
          copyTextToClipboard(buildObsPreviewUrl(), t('toast_obs_copied'));
        });
      }

      if (els.btnMenuAchievements) {
        els.btnMenuAchievements.addEventListener('click', function () {
          if (h.onOpenAchievements) h.onOpenAchievements();
          else setAchievementsOpen(true);
        });
      }
      if (els.btnAchClose) {
        els.btnAchClose.addEventListener('click', function () {
          setAchievementsOpen(false);
        });
      }
      if (els.achievementsOverlay) {
        els.achievementsOverlay.addEventListener('click', function (ev) {
          if (ev.target === els.achievementsOverlay) {
            setAchievementsOpen(false);
          }
        });
      }
      if (els.btnLangToggle) {
        els.btnLangToggle.addEventListener('click', function () {
          if (h.onToggleLanguage) h.onToggleLanguage();
        });
      }

      if (els.btnSound) {
        els.btnSound.addEventListener('click', function () {
          if (h.onToggleSound) h.onToggleSound();
        });
      }
      if (els.btnFullscreen) {
        els.btnFullscreen.addEventListener('click', function () {
          if (h.onToggleFullscreen) h.onToggleFullscreen();
        });
      }
      if (els.btnMenuFullscreen) {
        els.btnMenuFullscreen.addEventListener('click', function () {
          if (h.onToggleFullscreen) h.onToggleFullscreen();
        });
      }
      if (els.btnSettings) {
        els.btnSettings.addEventListener('click', function () {
          if (h.onOpenSettings) h.onOpenSettings();
        });
      }
      if (els.btnMenuSettings) {
        els.btnMenuSettings.addEventListener('click', function () {
          if (h.onOpenSettings) h.onOpenSettings();
        });
      }
      if (els.btnSettingsClose) {
        els.btnSettingsClose.addEventListener('click', function () {
          if (h.onCloseSettings) h.onCloseSettings();
        });
      }
      if (els.btnPause) {
        els.btnPause.addEventListener('click', function () {
          if (h.onTogglePause) h.onTogglePause();
        });
      }
      if (els.btnResume) {
        els.btnResume.addEventListener('click', function () {
          if (h.onResume) h.onResume();
        });
      }
      if (els.btnRestart) {
        els.btnRestart.addEventListener('click', function () {
          if (h.onRestart) h.onRestart();
        });
      }
      if (els.btnPauseMenu) {
        els.btnPauseMenu.addEventListener('click', function () {
          if (h.onGoMenu) h.onGoMenu();
        });
      }
      if (els.btnPlayAgain) {
        els.btnPlayAgain.addEventListener('click', function () {
          if (h.onRestart) h.onRestart();
        });
      }
      if (els.btnEndMenu) {
        els.btnEndMenu.addEventListener('click', function () {
          if (h.onGoMenu) h.onGoMenu();
        });
      }
      if (els.btnIgnoreRotate) {
        els.btnIgnoreRotate.addEventListener('click', function () {
          if (h.onIgnoreRotate) h.onIgnoreRotate();
        });
      }
      if (els.btnEnableLowFx) {
        els.btnEnableLowFx.addEventListener('click', function () {
          if (h.onEnableLowFx) h.onEnableLowFx();
        });
      }
      if (els.btnDismissLowFx) {
        els.btnDismissLowFx.addEventListener('click', function () {
          setLowFxPromptVisible(false);
        });
      }

      // Settings changes
      if (els.setSound) {
        els.setSound.addEventListener('change', function () {
          if (h.onSettingChange) h.onSettingChange('sound', els.setSound.checked);
        });
      }
      if (els.setStreamer) {
        els.setStreamer.addEventListener('change', function () {
          if (h.onSettingChange) h.onSettingChange('streamerMode', els.setStreamer.checked);
        });
      }
      if (els.setLowFx) {
        els.setLowFx.addEventListener('change', function () {
          if (h.onSettingChange) h.onSettingChange('lowFx', els.setLowFx.checked);
        });
      }
      if (els.setHitbox) {
        els.setHitbox.addEventListener('change', function () {
          if (h.onSettingChange) h.onSettingChange('showHitboxes', els.setHitbox.checked);
        });
      }
      if (els.setLang) {
        els.setLang.addEventListener('change', function () {
          if (h.onSettingChange) h.onSettingChange('lang', els.setLang.value);
        });
      }
      if (els.setDifficulty) {
        els.setDifficulty.addEventListener('change', function () {
          setSelectedDifficulty(els.setDifficulty.value);
          if (h.onSettingChange) h.onSettingChange('difficulty', els.setDifficulty.value);
        });
      }
      if (els.setTouch) {
        els.setTouch.addEventListener('change', function () {
          if (h.onSettingChange) h.onSettingChange('touchMode', els.setTouch.value);
        });
      }
      function triggerSettingsConnect() {
        var ch = els.setChannel ? els.setChannel.value : '';
        var bridge = els.setBridge ? els.setBridge.value : '';
        if (els.twitchInput) els.twitchInput.value = ch;
        if (els.chatBridgeInput) els.chatBridgeInput.value = bridge;
        if (h.onConnectChat) {
          h.onConnectChat({
            platform: selectedPlatform,
            channel: ch,
            bridgeUrl: bridge
          });
        }
      }

      if (els.setPlatform) {
        els.setPlatform.addEventListener('change', function () {
          setSelectedPlatform(els.setPlatform.value);
          if (h.onSettingChange) h.onSettingChange('platform', selectedPlatform);
        });
      }
      if (els.setBridge) {
        els.setBridge.addEventListener('input', function () {
          if (els.chatBridgeInput) els.chatBridgeInput.value = els.setBridge.value;
          if (h.onSettingChange) h.onSettingChange('bridgeUrl', els.setBridge.value);
          updateClearButtonsState();
          updateObsPreviewUrl();
        });
        els.setBridge.addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter') {
            ev.preventDefault();
            triggerSettingsConnect();
          }
        });
      }
      if (els.setChannel) {
        els.setChannel.addEventListener('input', function () {
          if (els.twitchInput) els.twitchInput.value = els.setChannel.value;
          if (h.onSettingChange) h.onSettingChange('channel', els.setChannel.value);
          updateClearButtonsState();
          updateObsPreviewUrl();
        });
        els.setChannel.addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter') {
            ev.preventDefault();
            triggerSettingsConnect();
          }
        });
      }
      if (els.btnSetClearChat) {
        els.btnSetClearChat.addEventListener('click', function () {
          if (h.onClearChatInputs) h.onClearChatInputs(selectedPlatform);
        });
      }
      if (els.btnSetConnect) {
        els.btnSetConnect.addEventListener('click', triggerSettingsConnect);
      }
      if (els.btnSetDisconnect) {
        els.btnSetDisconnect.addEventListener('click', function () {
          if (h.onDisconnectChat) h.onDisconnectChat();
        });
      }

      // Touch buttons
      bindHoldButton(els.touchLeft, function (active) {
        if (h.onTouchMove) h.onTouchMove('left', active);
      });
      bindHoldButton(els.touchRight, function (active) {
        if (h.onTouchMove) h.onTouchMove('right', active);
      });
      bindHoldButton(els.touchRotL, function (active) {
        if (h.onTouchRotate) h.onTouchRotate(-1, active);
      });
      bindHoldButton(els.touchRotR, function (active) {
        if (h.onTouchRotate) h.onTouchRotate(1, active);
      });
      if (els.touchDrop) {
        els.touchDrop.addEventListener('pointerdown', function (ev) {
          ev.preventDefault();
          els.touchDrop.classList.add('pressed');
          if (h.onDropAction) h.onDropAction();
        });
        els.touchDrop.addEventListener('pointerup', function () {
          els.touchDrop.classList.remove('pressed');
        });
        els.touchDrop.addEventListener('pointercancel', function () {
          els.touchDrop.classList.remove('pressed');
        });
      }
    }

    return {
      populateIcons: populateIcons,
      bindEvents: bindEvents,
      setLoadingProgress: setLoadingProgress,
      hideLoading: hideLoading,
      showScreen: showScreen,
      setSettingsOpen: setSettingsOpen,
      setChatGuideOpen: setChatGuideOpen,
      setAchievementsOpen: setAchievementsOpen,
      isChatGuideOpen: function () {
        return chatGuideOpen;
      },
      isSettingsOpen: function () {
        return settingsOpen;
      },
      isAchievementsOpen: function () {
        return achievementsOpen;
      },
      renderAchievements: renderAchievements,
      updateAchievementCount: updateAchievementCount,
      showAchievementBanner: showAchievementBanner,
      setGamepadStatus: setGamepadStatus,
      setDesktopObsBaseUrl: setDesktopObsBaseUrl,
      refreshLocalization: refreshLocalization,
      setSelectedDifficulty: setSelectedDifficulty,
      setSelectedPlatform: setSelectedPlatform,
      setChatInputs: setChatInputs,
      updateLives: updateLives,
      updateSoundIcon: updateSoundIcon,
      updateHud: updateHud,
      updateChatStatus: updateChatStatus,
      updateVotePanel: updateVotePanel,
      showToast: showToast,
      updateMenuStats: updateMenuStats,
      showEndOverlay: showEndOverlay,
      setTouchVisible: setTouchVisible,
      setRotateVisible: setRotateVisible,
      setLowFxPromptVisible: setLowFxPromptVisible,
      syncSettingsControls: syncSettingsControls,
      setFullscreenSupported: setFullscreenSupported
    };
  }

  YigYik.UI = {
    createUI: createUI
  };
})(window);
