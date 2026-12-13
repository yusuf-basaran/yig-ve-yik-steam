(function (global) {
  'use strict';

  var YigYik = (global.YigYik = global.YigYik || {});

  function getStorage() {
    return YigYik.Storage || null;
  }

  function sanitizeLang(raw) {
    var s = String(raw || '').trim().toLowerCase();
    if (s === 'en' || s.indexOf('en-') === 0 || s === 'english') return 'en';
    return 'tr';
  }

  var STRINGS = {
    tr: {
      doc_title: 'YIĞ & YIK — 2D Fizik Kule Oyunu (Twitch, Kick & TikTok Destekli)',
      loading_status: 'Çizimler hazırlanıyor...',
      loading_error: 'Fizik motoru yüklenemedi. Lütfen sayfayı yenileyin.',
      loading_credit_prefix: 'Geliştirici:',

      rotate_title: 'Telefonu Yatay Çevir',
      rotate_desc: 'En iyi 16:9 oyun ve dokunmatik kontrol deneyimi için cihazını yatay konuma getir.',
      rotate_btn: 'Yine de Devam Et',

      hud_round_badge: 'TUR {round}',
      hud_score_label: 'Skor:',
      hud_best_sub: 'En Yüksek: {val}',
      hud_next_label: 'Sıradaki:',
      hud_btn_fullscreen: 'Tam Ekran',
      hud_btn_pause: 'Duraklat',
      hud_wind_right: 'Sağ Rüzgâr >>',
      hud_wind_left: '<< Sol Rüzgâr',
      hud_mod_slip: 'Kaygan Zemin',
      hud_mod_quake: 'Deprem{time}!',
      hud_mod_ice: 'Buz Devri {time}s',
      hud_mod_bounce: 'Trambolin {time}s',
      hud_mod_space: 'Ay Yerçekimi {time}s',
      hud_mod_invert: 'Ters Kontrol {time}s',
      hud_mod_shield: 'Kalkan {time}s',
      hud_mod_heavy: 'Ağır Eşya!',
      hud_mod_giant: 'Dev Eşya!',

      chat_off: 'Sohbet: Kapalı',
      chat_connecting: '{plat} bağlanıyor...',
      chat_connected: '{plat} Canlı {detail}',
      chat_reconnecting: '{plat} yeniden bağlanıyor ({detail})',
      chat_cors_hint: 'Kick: {detail}',
      chat_cors_detail_default: 'Chatroom ID / köprü gerekli',
      chat_bridge_wait: '{plat}: Köprü WS bekleniyor',
      chat_error: '{plat} bağlantı hatası',
      chat_help_short: '?',
      chat_help_needs: 'Rehber ?',

      vote_title: 'Sohbet Oylaması (!1 / !2 / !3)',
      event_vote_title: 'Olay Oylaması (En Çok Oy Kazanır)',
      event_vote_ready: 'Komut yaz!',
      event_vote_voting: '{sec}s • {total} oy',
      event_vote_cooldown: 'Bekleme {sec}s',
      vote_gift_chip: 'Hediye = Anında Sabotaj!',

      touch_left: 'SOL',
      touch_right: 'SAĞ',
      touch_rot_l: 'Dön -',
      touch_rot_r: 'Dön +',
      touch_drop: 'BIRAK',

      menu_record_label: 'Rekor:',
      menu_daily_label: 'Günlük',
      btn_play_normal: 'Hemen Oyna',
      btn_play_daily: 'Günlük Meydan Okuma',
      btn_play_chat: 'Chat Modu Başlat',
      btn_clear_chat: 'Temizle',
      clear_chat_title: 'Seçili platformun kayıtlı kanal ve köprü bilgilerini temizle',
      btn_obs_guide: 'OBS & Komutlar',
      btn_fullscreen: 'Tam Ekran',
      btn_settings: 'Ayarlar',
      btn_achievements: 'Başarımlar',
      btn_lang_short: 'TR',
      btn_lang_title: 'Dili Değiştir (Türkçe / English)',
      gamepad_connected_pill: 'Gamepad Bağlı',
      menu_controls_hint: 'Kontroller: Ok Tuşları / Fare / Gamepad, Q/E veya LB/RB Döndür, Boşluk / A Bırak, F2 Hitbox',
      menu_credit_prefix: 'Tasarım & Kod:',

      settings_title: 'Ayarlar',
      btn_close: 'Kapat',
      set_sound: 'Ses Efektleri (Web Audio)',
      set_streamer: 'Yayıncı Modu (Büyük Arayüz)',
      set_lowfx: 'Düşük Efekt Modu (Yüksek FPS)',
      set_hitbox: 'Hitbox Hata Ayıklama (F2)',
      set_lang: 'Dil / Language',
      set_diff: 'Zorluk Seviyesi',
      opt_diff_easy: 'Kolay (4 Can)',
      opt_diff_medium: 'Orta (3 Can)',
      opt_diff_hard: 'Zor (2 Can)',
      set_touch: 'Dokunmatik Kontroller',
      opt_touch_auto: 'Otomatik (Mobil)',
      opt_touch_on: 'Her Zaman Açık',
      opt_touch_off: 'Kapalı',
      set_platform: 'Yayın Platformu',
      set_channel_placeholder: 'Kanal adı veya ID',
      set_bridge_placeholder: 'Köprü WebSocket (TikFinity / Social Stream Ninja)',
      btn_connect: 'Bağlan',
      btn_disconnect: 'Kes',
      plat_guide_how: '{plat} Nasıl Bağlanır?',
      plat_guide_short: '{plat} Rehberi',

      pause_title: 'Oyun Duraklatıldı',
      btn_resume: 'Devam Et',
      btn_restart: 'Yeniden Başlat',
      btn_main_menu: 'Ana Menü',

      end_title_default: 'KULE ÇÖKTÜ!',
      end_subtitle_default: 'Tekrar deneyip yeni rekor kır!',
      end_subtitle_timeout: 'Süre doldu!',
      end_subtitle_lives: '{maxLives} can bitti! Kule çöktü.',
      end_replay_pill: 'Yavaş Çekim Tekrar (5s)',
      end_score_label: 'Skor:',
      end_round_label: 'Tur:',
      end_best_label: 'Rekor:',
      end_diff_label: 'Seviye:',
      end_new_record: 'YENİ REKOR!',
      btn_play_again: 'Tekrar Oyna',

      lowfx_prompt: 'Kare hızı düşük görünüyor. Düşük efekt modu açılsın mı?',
      btn_enable: 'Aç',

      guide_title: 'Canlı Sohbet Bağlantı Rehberi',
      guide_tab_obs: 'Komutlar & OBS',
      guide_tw_b1: 'En Kolay Kurulum',
      guide_tw_b2: 'Şifre / OAuth Yok',
      guide_tw_b3: 'Köprü Gerekmez',
      guide_tw_s1: 'Ana menüden veya Ayarlar bölümünden Twitch sekmesini seç.',
      guide_tw_s2: 'Kanal adı kutusuna yalnızca twitch.tv/ sonrasındaki kullanıcı adını yaz (örnek: elraenn). Başında @ yazmana gerek yok.',
      guide_tw_s3: 'Chat Modu Başlat düğmesine tıkla. Üst rozet yeşil olup Twitch Canlı #kanal yazdığında oylama başlar.',
      guide_tw_note: 'Nasıl çalışır? Oyun Twitch IRC sunucusuna (wss://irc-ws.chat.twitch.tv) anonim ve salt okunur bağlanır. Şifre veya OAuth izni gerekmez.',
      guide_tw_apply: 'Twitch Seç ve Forma Dön',

      guide_kk_b1: 'Şifre Yok',
      guide_kk_b2: 'Önerilen: Chatroom ID',
      guide_kk_b3: 'Masaüstünde CORS Yok',
      guide_kk_s1: 'Yayın platformundan Kick sekmesini seç. Steam / Electron masaüstü uygulamasında doğrudan kanal adını yazman yeterlidir.',
      guide_kk_s2: 'Tarayıcı Yedek Yöntem (Chatroom ID): kick.com/api/v2/channels/KANAL_ADIN adresinden "chatroom":{"id":123456 sayısını kopyalayıp kanal kutusuna yapıştır.',
      guide_kk_s3_title: 'Hızlı Yardımcı Kutu: Aşağıya Kick kanal adını yazarak API sayfanı tek tıkla açabilirsin.',
      guide_kk_helper_lbl: 'Kick API Yardımcısı (yeni sekmede açar)',
      guide_kk_open: 'Kick API Aç',
      guide_kk_copy: 'Linki Kopyala',
      guide_kk_note: 'Açılan sayfada "chatroom":{"id":SAYI alanındaki sayıyı alman yeterli.',
      guide_kk_bridge_note: 'İsteğe bağlı WS Köprüsü: Social Stream Ninja WebSocket adresini alt köprü kutusuna yapıştırarak da bağlanabilirsin.',
      guide_kk_apply: 'Kick Seç ve Forma Dön',

      guide_tk_b1: 'TikFinity / IndoFinity',
      guide_tk_b2: 'Social Stream Ninja',
      guide_tk_b3: 'Hediye = Sabotaj',
      guide_tk_s1: 'Bilgisayarda TikFinity veya Social Stream Ninja açıp TikTok Live yayınına bağlan.',
      guide_tk_s2: 'Alt köprü kutusunda varsayılan ws://localhost:21213 adresini bırak (veya kendi WS köprü adresini yaz).',
      guide_tk_s3: 'TikTok Hediyeleri = Anında Sabotaj: Jeton hediyeleri beklemeden anında fizik olayları tetikler!',
      guide_tk_g1_tier: '1 - 9 Jeton',
      guide_tk_g1_desc: 'Yandan rüzgâr estirir',
      guide_tk_g2_tier: '10 - 29 Jeton',
      guide_tk_g2_desc: 'Ağır eşya yollar',
      guide_tk_g3_tier: '30 - 49 Jeton',
      guide_tk_g3_desc: 'Buz Devri başlatır',
      guide_tk_g4_tier: '50 - 99 Jeton',
      guide_tk_g4_desc: 'Platformu sarsar',
      guide_tk_g5_tier: '100+ Jeton',
      guide_tk_g5_desc: 'Dev 1.45x eşya atar',
      guide_tk_fill: 'ws://localhost:21213 Doldur',
      guide_tk_apply: 'TikTok Seç ve Forma Dön',

      guide_cmd_vote_title: 'Eşya Oylaması: !1 / !2 / !3',
      guide_cmd_vote_desc: 'Her 10 saniyede 3 eşya çıkar. En çok oy alan eşya sıradaki olarak izleyicinin adıyla düşer.',
      guide_cmd_ev_title: 'Olay Oylaması (10s Oylama + 8s Bekleme)',
      guide_cmd_ev_desc: 'İzleyiciler olay komutu yazdığında 10s oylama başlar ve en çok oy alan olay çalışır.',
      guide_cmd_wind_desc: '7 sn sert yan rüzgâr estirerek kuleyi savurur.',
      guide_cmd_quake_desc: '5 sn platformu ve kamerayı sarsar.',
      guide_cmd_heavy_desc: 'Sıradaki eşyayı yoğun ağır eşya (piyano, çapa, buzdolabı, tuğla) yapar.',
      guide_cmd_ice_desc: '8 sn platformu ve tüm eşyaları buz gibi kaygan yapar.',
      guide_cmd_bounce_desc: 'Kuleyi zıplatır ve 7 sn trambolin sekmesi açar.',
      guide_cmd_giant_desc: 'Sıradaki sohbet eşyasını 1.45x dev boyuta büyütür.',
      guide_cmd_space_desc: '8 sn boyunca düşük Ay yerçekimi uygular.',
      guide_cmd_invert_desc: '7 sn sağ-sol ve döndürme kontrollerini tersine çevirir.',
      guide_cmd_shield_title: '!denge / !kalkan / !shield (Destek)',
      guide_cmd_shield_desc: 'İzleyici yardımı: 7 saniye platformu sabitler ve tutuşu artırır!',
      guide_obs_s1: 'OBS Studio içinde Kaynaklar > + (Ekle) > Tarayıcı (Browser) ekle.',
      guide_obs_s2: 'Genişlik 1280, Yükseklik 720 (veya 1920 x 1080) ve 60 FPS olarak ayarla.',
      guide_obs_s3: 'Adres sonuna ?obs=1 eklendiğinde arka plan şeffaf olur, menüler gizlenir ve yayın arayüzü açılır.',
      guide_obs_lbl: 'Canlı OBS Tarayıcı Kaynağı Linkin (Seçimine Göre Güncellenir):',
      guide_obs_copy: 'OBS Linkini Kopyala',

      canvas_hold_steady: 'SABİT TUT!',
      canvas_target_line: 'HEDEF ÇİZGİSİ',
      badge_heavy: 'AĞIR!',
      badge_giant: 'DEV x1.45!',
      seed_daily_prefix: 'Günlük: {seed}',
      seed_custom_prefix: 'Seed: {seed}',

      toast_round_start: 'TUR {round} BAŞLADI! Zorluk arttı!',
      toast_round_win: 'TUR {round} KAZANILDI! +{bonus} puan',
      toast_item_lost: '{item} düştü! Kalan can: {lives}',
      toast_event_vote_start: 'Olay Oylaması Başladı! ({sec}s)',
      toast_vote_item: 'Sohbet seçti: {item} ({user})',
      toast_event_win: 'Sohbet seçti ({votes} oy): {event}{who}',
      toast_event_direct: '{user} {giftNote}!{cmd} ({event}) attı!',
      toast_gift_note: '{gift} hediyesiyle ',
      toast_diff_later: 'Zorluk: {label} (yeni oyunda geçerli)',
      toast_clear_chat: '{plat} kayıtlı sohbet bilgileri temizlendi',
      toast_invalid_channel_kick: 'Lütfen geçerli bir Kick kanal adı veya Chatroom ID yazın',
      toast_invalid_channel_tiktok: 'Lütfen TikTok kullanıcı adı veya köprü WS adresi yazın',
      toast_invalid_channel_twitch: 'Lütfen geçerli bir Twitch kanal adı yazın',
      toast_invalid_channel_any: 'Lütfen geçerli bir kanal adı veya köprü girin',
      toast_chat_connecting: '{plat} ({target}) sohbetine bağlanılıyor...',
      toast_bridge_label: 'Köprü',
      toast_lowfx_on: 'Düşük efekt modu açıldı',
      toast_copy_fail: 'Kopyalanamadı! Linki seçip manuel kopyalayabilirsin.',
      toast_kick_open_empty: 'Lütfen önce Kick kanal adını yaz',
      toast_kick_already_id: 'Bu zaten Chatroom ID! Doğrudan Kick kutusuna yazabilirsin.',
      toast_kick_api_copied: 'Pop-up engellendi; API linki kopyalandı!',
      toast_kick_api_copy_ok: 'Kick API linki kopyalandı!',
      toast_tiktok_filled: 'TikFinity köprü adresi dolduruldu!',
      toast_obs_copied: 'OBS tarayıcı kaynağı linki kopyalandı!',
      toast_gamepad_connected: 'Kontrolcü bağlandı: {label}',
      toast_gamepad_disconnected: 'Kontrolcü bağlantısı kesildi',
      toast_lang_changed: 'Dil Türkçe olarak ayarlandı',

      ach_modal_title: 'Başarımlar',
      ach_kicker: 'BAŞARIM AÇILDI!',
      ach_steam_ready: 'Steam Başarımları Hazır',
      ach_steam_connected: 'Steam Bağlı: {user}',
      ach_local_mode: 'Yerel Kayıt (Steam için hazır)',
      ach_unlocked_tag: 'AÇILDI',
      ach_locked_tag: 'KİLİTLİ',

      ach_FIRST_DROP_title: 'İlk Taş',
      ach_FIRST_DROP_desc: 'Platforma ilk eşyanı bırak.',
      ach_ROUND_1_WIN_title: 'Sağlam Temel',
      ach_ROUND_1_WIN_desc: '1. turu başarıyla tamamla.',
      ach_ROUND_3_WIN_title: 'Mimar Ustası',
      ach_ROUND_3_WIN_desc: 'Tek oyunda 3. turu kazan.',
      ach_FLAWLESS_ROUND_title: 'Hasarsız Kule',
      ach_FLAWLESS_ROUND_desc: 'Hiç can kaybetmeden bir tur kazan.',
      ach_HARD_WINNER_title: 'Zorlu Denge',
      ach_HARD_WINNER_desc: 'Zor (Hard) seviyede bir tur kazan.',
      ach_SCORE_2500_title: 'Puan Yağmuru',
      ach_SCORE_2500_desc: 'Tek oyunda 2.500 puana ulaş.',
      ach_TALL_STACK_12_title: 'Gökdelen',
      ach_TALL_STACK_12_desc: 'Aynı anda 12 eşyayı dengede tut.',
      ach_DAILY_PLAY_title: 'Günün Meydan Okuyanı',
      ach_DAILY_PLAY_desc: 'Günlük Meydan Okuma modunda tur kazan veya oyunu tamamla.',
      ach_SURVIVE_QUAKE_title: 'Depreme Dayanıklı',
      ach_SURVIVE_QUAKE_desc: 'Sohbetten gelen Deprem olayından sonra turu kazan.',
      ach_GIANT_LANDER_title: 'Dev Yük',
      ach_GIANT_LANDER_desc: 'Dev (1.45x) veya Ağır sohbet eşyasını bırak.',
      ach_CHAT_CHAOS_title: 'Sohbet Kaosu',
      ach_CHAT_CHAOS_desc: 'Tek oyunda 3 farklı sohbet olayını tecrübe et.',
      ach_GRAVITY_DEFIER_title: 'Yerçekimi Meydan Okuyucusu',
      ach_GRAVITY_DEFIER_desc: 'Toplamda 50 eşya bırak.',

      plat_twitch_placeholder: 'Twitch kanal adı (ör: elraenn)',
      plat_twitch_bridge: 'Özel WebSocket köprüsü (isteğe bağlı)',
      plat_twitch_hint: 'Twitch: Kanal adını yazman yeterli, şifre veya OAuth gerekmez.',
      plat_kick_placeholder: 'Kick kanal adı / ID',
      plat_kick_bridge: 'İsteğe bağlı WS köprüsü (CORS engeli çıkarsa)',
      plat_kick_hint: 'Kick: Kanal adını veya doğrudan Chatroom ID gir. Tarayıcı CORS engellerse Chatroom ID ya da WS köprüsü kullan.',
      plat_kick_hint_desktop: 'Kick: Masaüstü uygulamasında CORS olmadan doğrudan kanal adı veya Chatroom ID ile bağlanabilirsin.',
      plat_tiktok_placeholder: 'TikTok kullanıcı adı (@örnek)',
      plat_tiktok_bridge: 'Köprü WS (TikFinity: ws://localhost:21213)',
      plat_tiktok_hint: 'TikTok: TikFinity / IndoFinity / Social Stream Ninja yerel WS köprüsüyle bağlanır. Hediyeler de sabotaj tetikler!',

      diff_easy_label: 'Kolay',
      diff_easy_summary: '4 can • Hafif sallanma • 3:00 süre',
      diff_medium_label: 'Orta',
      diff_medium_summary: '3 can • Dengeli fizik • 2:30 süre',
      diff_hard_label: 'Zor',
      diff_hard_summary: '2 can • Hızlı sallanma + erken rüzgâr • 2:00 süre'
    },
    en: {
      doc_title: 'STACK & SMASH (YIĞ & YIK) — 2D Physics Tower Game (Twitch, Kick & TikTok)',
      loading_status: 'Preparing artwork...',
      loading_error: 'Physics engine failed to load. Please refresh the page.',
      loading_credit_prefix: 'Developer:',

      rotate_title: 'Rotate Your Device',
      rotate_desc: 'Switch to landscape mode for the best 16:9 gameplay and touch controls.',
      rotate_btn: 'Continue Anyway',

      hud_round_badge: 'ROUND {round}',
      hud_score_label: 'Score:',
      hud_best_sub: 'Best: {val}',
      hud_next_label: 'Next:',
      hud_btn_fullscreen: 'Fullscreen',
      hud_btn_pause: 'Pause',
      hud_wind_right: 'East Wind >>',
      hud_wind_left: '<< West Wind',
      hud_mod_slip: 'Slippery Surface',
      hud_mod_quake: 'Quake{time}!',
      hud_mod_ice: 'Ice Age {time}s',
      hud_mod_bounce: 'Trampoline {time}s',
      hud_mod_space: 'Moon Gravity {time}s',
      hud_mod_invert: 'Inverted {time}s',
      hud_mod_shield: 'Shield {time}s',
      hud_mod_heavy: 'Heavy Item!',
      hud_mod_giant: 'Giant Item!',

      chat_off: 'Chat: Off',
      chat_connecting: '{plat} connecting...',
      chat_connected: '{plat} Live {detail}',
      chat_reconnecting: '{plat} reconnecting ({detail})',
      chat_cors_hint: 'Kick: {detail}',
      chat_cors_detail_default: 'Chatroom ID / bridge needed',
      chat_bridge_wait: '{plat}: Waiting for WS bridge',
      chat_error: '{plat} connection error',
      chat_help_short: '?',
      chat_help_needs: 'Guide ?',

      vote_title: 'Chat Item Vote (!1 / !2 / !3)',
      event_vote_title: 'Event Vote (Most Votes Wins)',
      event_vote_ready: 'Type command!',
      event_vote_voting: '{sec}s • {total} votes',
      event_vote_cooldown: 'Cooldown {sec}s',
      vote_gift_chip: 'Gift = Instant Sabotage!',

      touch_left: 'LEFT',
      touch_right: 'RIGHT',
      touch_rot_l: 'Rot -',
      touch_rot_r: 'Rot +',
      touch_drop: 'DROP',

      menu_record_label: 'Best:',
      menu_daily_label: 'Daily',
      btn_play_normal: 'Play Now',
      btn_play_daily: 'Daily Challenge',
      btn_play_chat: 'Start Chat Mode',
      btn_clear_chat: 'Clear',
      clear_chat_title: 'Clear saved channel and bridge settings for this platform',
      btn_obs_guide: 'OBS & Commands',
      btn_fullscreen: 'Fullscreen',
      btn_settings: 'Settings',
      btn_achievements: 'Achievements',
      btn_lang_short: 'EN',
      btn_lang_title: 'Switch Language (Türkçe / English)',
      gamepad_connected_pill: 'Gamepad Ready',
      menu_controls_hint: 'Controls: Arrows / Mouse / Gamepad, Q/E or LB/RB Rotate, Space / A Drop, F2 Hitboxes',
      menu_credit_prefix: 'Design & Code:',

      settings_title: 'Settings',
      btn_close: 'Close',
      set_sound: 'Sound Effects (Web Audio)',
      set_streamer: 'Streamer Mode (Large HUD)',
      set_lowfx: 'Low-FX Mode (High FPS)',
      set_hitbox: 'Hitbox Debug Overlay (F2)',
      set_lang: 'Language / Dil',
      set_diff: 'Difficulty',
      opt_diff_easy: 'Easy (4 Lives)',
      opt_diff_medium: 'Medium (3 Lives)',
      opt_diff_hard: 'Hard (2 Lives)',
      set_touch: 'Touch Controls',
      opt_touch_auto: 'Auto (Mobile)',
      opt_touch_on: 'Always On',
      opt_touch_off: 'Off',
      set_platform: 'Streaming Platform',
      set_channel_placeholder: 'Channel name or ID',
      set_bridge_placeholder: 'Bridge WebSocket (TikFinity / Social Stream Ninja)',
      btn_connect: 'Connect',
      btn_disconnect: 'Disconnect',
      plat_guide_how: 'How to Connect {plat}?',
      plat_guide_short: '{plat} Guide',

      pause_title: 'Game Paused',
      btn_resume: 'Resume',
      btn_restart: 'Restart',
      btn_main_menu: 'Main Menu',

      end_title_default: 'TOWER TOPPLED!',
      end_subtitle_default: 'Try again and set a new high score!',
      end_subtitle_timeout: 'Time ran out!',
      end_subtitle_lives: '{maxLives} lives lost! Tower collapsed.',
      end_replay_pill: 'Slow-Mo Replay (5s)',
      end_score_label: 'Score:',
      end_round_label: 'Round:',
      end_best_label: 'Best:',
      end_diff_label: 'Difficulty:',
      end_new_record: 'NEW RECORD!',
      btn_play_again: 'Play Again',

      lowfx_prompt: 'Frame rate looks low. Enable Low-FX mode?',
      btn_enable: 'Enable',

      guide_title: 'Live Chat Connection Guide',
      guide_tab_obs: 'Commands & OBS',
      guide_tw_b1: 'Easiest Setup',
      guide_tw_b2: 'No Password / OAuth',
      guide_tw_b3: 'No Bridge Needed',
      guide_tw_s1: 'Select the Twitch tab in Main Menu or Settings.',
      guide_tw_s2: 'Type only the username after twitch.tv/ (e.g. elraenn). No @ or full URL needed.',
      guide_tw_s3: 'Click Start Chat Mode. Once the badge turns green with Twitch Live #channel, viewer votes work right away.',
      guide_tw_note: 'How it works: Connects anonymously (read-only) to Twitch IRC (wss://irc-ws.chat.twitch.tv). No password or OAuth needed.',
      guide_tw_apply: 'Select Twitch & Return',

      guide_kk_b1: 'No Password',
      guide_kk_b2: 'Recommended: Chatroom ID',
      guide_kk_b3: 'CORS-Free on Desktop',
      guide_kk_s1: 'Select the Kick platform tab. In the Steam/Electron desktop app, just enter your channel slug directly (no CORS block).',
      guide_kk_s2: 'Web Fallback (Chatroom ID): Open kick.com/api/v2/channels/YOUR_CHANNEL, copy the number inside "chatroom":{"id":123456, and paste it into the channel input.',
      guide_kk_s3_title: 'Quick API Helper: Enter your Kick channel slug below to open or copy the API page.',
      guide_kk_helper_lbl: 'Kick API Helper (opens in new tab)',
      guide_kk_open: 'Open Kick API',
      guide_kk_copy: 'Copy URL',
      guide_kk_note: 'On the page that opens, copy the number inside "chatroom":{"id":NUMBER.',
      guide_kk_bridge_note: 'Optional WS Bridge: You can also connect via a Social Stream Ninja WebSocket URL in the bridge box.',
      guide_kk_apply: 'Select Kick & Return',

      guide_tk_b1: 'TikFinity / IndoFinity',
      guide_tk_b2: 'Social Stream Ninja',
      guide_tk_b3: 'Gift = Sabotage',
      guide_tk_s1: 'Launch TikFinity or Social Stream Ninja on your PC and connect to your TikTok Live room.',
      guide_tk_s2: 'Leave ws://localhost:21213 in the bridge box (or paste your custom WS bridge URL).',
      guide_tk_s3: 'TikTok Gifts = Instant Sabotage: Coin gifts trigger physics hazards immediately without waiting!',
      guide_tk_g1_tier: '1 - 9 Coins',
      guide_tk_g1_desc: 'Blows side wind',
      guide_tk_g2_tier: '10 - 29 Coins',
      guide_tk_g2_desc: 'Sends heavy item',
      guide_tk_g3_tier: '30 - 49 Coins',
      guide_tk_g3_desc: 'Freezes platform',
      guide_tk_g4_tier: '50 - 99 Coins',
      guide_tk_g4_desc: 'Shakes the tower',
      guide_tk_g5_tier: '100+ Coins',
      guide_tk_g5_desc: 'Spawns 1.45x item',
      guide_tk_fill: 'Fill ws://localhost:21213',
      guide_tk_apply: 'Select TikTok & Return',

      guide_cmd_vote_title: 'Item Voting: !1 / !2 / !3',
      guide_cmd_vote_desc: 'Every 10s, 3 items appear. The top-voted item drops next with the viewer\'s nametag.',
      guide_cmd_ev_title: 'Event Voting (10s Vote + 8s Cooldown)',
      guide_cmd_ev_desc: 'Any event command starts a 10s poll and the highest-voted event triggers automatically.',
      guide_cmd_wind_desc: '7s strong lateral wind gust pushing your tower.',
      guide_cmd_quake_desc: '5s earthquake shaking the platform and camera.',
      guide_cmd_heavy_desc: 'Sends a high-density piano, anchor, fridge, or brick next.',
      guide_cmd_ice_desc: 'Turns the platform and stacked items icy and slippery for 8s.',
      guide_cmd_bounce_desc: 'Bumps the tower upward and enables trampoline bounce for 7s.',
      guide_cmd_giant_desc: 'Scales the next chat item to 1.45x giant size.',
      guide_cmd_space_desc: 'Enables low Moon gravity for 8s.',
      guide_cmd_invert_desc: 'Reverses left/right movement and rotation controls for 7s.',
      guide_cmd_shield_title: '!shield / !denge / !kalkan (Help)',
      guide_cmd_shield_desc: 'Viewer help: stabilizes platform sway and boosts grip for 7s!',
      guide_obs_s1: 'In OBS Studio open Sources > + (Add) > Browser.',
      guide_obs_s2: 'Set Width 1280, Height 720 (or 1920 x 1080) at 60 FPS.',
      guide_obs_s3: 'Appending ?obs=1 makes the background transparent, hides menus, and enables large broadcast UI.',
      guide_obs_lbl: 'Live OBS Browser Source Link (Updates with your settings):',
      guide_obs_copy: 'Copy OBS Link',

      canvas_hold_steady: 'HOLD STEADY!',
      canvas_target_line: 'TARGET LINE',
      badge_heavy: 'HEAVY!',
      badge_giant: 'GIANT x1.45!',
      seed_daily_prefix: 'Daily: {seed}',
      seed_custom_prefix: 'Seed: {seed}',

      toast_round_start: 'ROUND {round} STARTED! Difficulty increased!',
      toast_round_win: 'ROUND {round} CLEARED! +{bonus} pts',
      toast_item_lost: '{item} fell! Lives left: {lives}',
      toast_event_vote_start: 'Event Vote Started! ({sec}s)',
      toast_vote_item: 'Chat picked: {item} ({user})',
      toast_event_win: 'Chat voted ({votes} votes): {event}{who}',
      toast_event_direct: '{user} triggered !{cmd} ({event}) {giftNote}!',
      toast_gift_note: 'via {gift} gift ',
      toast_diff_later: 'Difficulty: {label} (applies next game)',
      toast_clear_chat: 'Cleared saved {plat} chat settings',
      toast_invalid_channel_kick: 'Please enter a valid Kick channel name or Chatroom ID',
      toast_invalid_channel_tiktok: 'Please enter a TikTok username or WS bridge URL',
      toast_invalid_channel_twitch: 'Please enter a valid Twitch channel name',
      toast_invalid_channel_any: 'Please enter a valid channel name or bridge URL',
      toast_chat_connecting: 'Connecting to {plat} ({target}) chat...',
      toast_bridge_label: 'Bridge',
      toast_lowfx_on: 'Low-FX mode enabled',
      toast_copy_fail: 'Could not copy! Select the link and copy manually.',
      toast_kick_open_empty: 'Please enter a Kick channel name first',
      toast_kick_already_id: 'Already a Chatroom ID! Paste it directly in the Kick box.',
      toast_kick_api_copied: 'Pop-up blocked; API link copied!',
      toast_kick_api_copy_ok: 'Kick API link copied!',
      toast_tiktok_filled: 'TikFinity bridge URL filled!',
      toast_obs_copied: 'OBS Browser Source link copied!',
      toast_gamepad_connected: 'Controller connected: {label}',
      toast_gamepad_disconnected: 'Controller disconnected',
      toast_lang_changed: 'Language set to English',

      ach_modal_title: 'Achievements',
      ach_kicker: 'ACHIEVEMENT UNLOCKED!',
      ach_steam_ready: 'Steam Achievements Ready',
      ach_steam_connected: 'Steam Connected: {user}',
      ach_local_mode: 'Saved Locally (Steamworks Ready)',
      ach_unlocked_tag: 'UNLOCKED',
      ach_locked_tag: 'LOCKED',

      ach_FIRST_DROP_title: 'First Brick',
      ach_FIRST_DROP_desc: 'Drop your very first item onto the platform.',
      ach_ROUND_1_WIN_title: 'Solid Foundation',
      ach_ROUND_1_WIN_desc: 'Clear Round 1.',
      ach_ROUND_3_WIN_title: 'Master Architect',
      ach_ROUND_3_WIN_desc: 'Clear Round 3 in a single run.',
      ach_FLAWLESS_ROUND_title: 'Untouched Tower',
      ach_FLAWLESS_ROUND_desc: 'Win a round without losing a single life.',
      ach_HARD_WINNER_title: 'Steel Nerves',
      ach_HARD_WINNER_desc: 'Win a round on Hard difficulty.',
      ach_SCORE_2500_title: 'High Roller',
      ach_SCORE_2500_desc: 'Reach 2,500 points in one run.',
      ach_TALL_STACK_12_title: 'Skyscraper',
      ach_TALL_STACK_12_desc: 'Keep 12 or more items balanced at once.',
      ach_DAILY_PLAY_title: 'Daily Contender',
      ach_DAILY_PLAY_desc: 'Win a round or finish a run in Daily Challenge.',
      ach_SURVIVE_QUAKE_title: 'Quakeproof',
      ach_SURVIVE_QUAKE_desc: 'Win a round after surviving a chat Earthquake.',
      ach_GIANT_LANDER_title: 'Heavyweight Drop',
      ach_GIANT_LANDER_desc: 'Drop a Giant (1.45x) or Heavy chat item.',
      ach_CHAT_CHAOS_title: 'Chat Chaos',
      ach_CHAT_CHAOS_desc: 'Experience 3 different chat events in a single run.',
      ach_GRAVITY_DEFIER_title: 'Gravity Defier',
      ach_GRAVITY_DEFIER_desc: 'Drop 50 total items across all games.',

      plat_twitch_placeholder: 'Twitch channel (e.g. elraenn)',
      plat_twitch_bridge: 'Custom WebSocket bridge (optional)',
      plat_twitch_hint: 'Twitch: Just type your channel name — no password or OAuth required.',
      plat_kick_placeholder: 'Kick channel / ID',
      plat_kick_bridge: 'Optional WS bridge (if browser CORS blocks)',
      plat_kick_hint: 'Kick: Enter channel name or Chatroom ID. If browser CORS blocks, use Chatroom ID or a WS bridge.',
      plat_kick_hint_desktop: 'Kick: In desktop mode, connect directly with channel name or Chatroom ID with zero CORS issues.',
      plat_tiktok_placeholder: 'TikTok username (@example)',
      plat_tiktok_bridge: 'Bridge WS (TikFinity: ws://localhost:21213)',
      plat_tiktok_hint: 'TikTok: Connects via TikFinity / IndoFinity / Social Stream Ninja local WS bridge. Gifts trigger instant events!',

      diff_easy_label: 'Easy',
      diff_easy_summary: '4 lives • Gentle sway • 3:00 timer',
      diff_medium_label: 'Medium',
      diff_medium_summary: '3 lives • Balanced physics • 2:30 timer',
      diff_hard_label: 'Hard',
      diff_hard_summary: '2 lives • Fast sway + early wind • 2:00 timer'
    }
  };

  var ITEM_NAMES_EN = {
    duck: 'Rubber Duck',
    watermelon: 'Watermelon',
    piano: 'Piano',
    fridge: 'Fridge',
    cat: 'Cat',
    anchor: 'Anchor',
    balloon: 'Balloon',
    pizza_box: 'Pizza Box',
    banana: 'Banana',
    brick: 'Brick',
    rubber_ball: 'Rubber Ball',
    teapot: 'Turkish Teapot',
    simit: 'Simit Bagel',
    suitcase: 'Suitcase',
    chair: 'Chair',
    cactus: 'Cactus Pot'
  };

  var EVENT_LABELS_EN = {
    ruzgar: 'Wind Gust',
    deprem: 'Earthquake',
    agir: 'Heavy Item',
    buz: 'Ice Age',
    zipla: 'Trampoline',
    dev: 'Giant Item',
    uzay: 'Moon Gravity',
    ters: 'Inverted Controls',
    denge: 'Balance Shield'
  };

  var urlParams = new URLSearchParams((global.location && global.location.search) || '');
  var urlLang = urlParams.get('lang');
  var storage = getStorage();
  var storedLang = storage ? storage.get('lang', '') : '';
  var currentLang = urlLang ? sanitizeLang(urlLang) : storedLang ? sanitizeLang(storedLang) : 'tr';
  var listeners = [];

  function formatString(str, vars) {
    if (!vars) return str;
    return String(str).replace(/\{([a-zA-Z0-9_]+)\}/g, function (_, k) {
      return vars[k] !== undefined && vars[k] !== null ? String(vars[k]) : '';
    });
  }

  function t(key, vars) {
    var dict = STRINGS[currentLang] || STRINGS.tr;
    var val = dict[key];
    if (val === undefined) val = STRINGS.tr[key];
    if (val === undefined) return key;
    return formatString(val, vars);
  }

  function getItemName(item) {
    if (!item) return '-';
    if (currentLang === 'en' && ITEM_NAMES_EN[item.id]) {
      return ITEM_NAMES_EN[item.id];
    }
    return item.name || item.id || '-';
  }

  function getEventLabel(eventId) {
    if (currentLang === 'en' && EVENT_LABELS_EN[eventId]) {
      return EVENT_LABELS_EN[eventId];
    }
    var list = (YigYik.CONFIG && YigYik.CONFIG.chat && YigYik.CONFIG.chat.events) || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === eventId) return list[i].label;
    }
    return '!' + eventId;
  }

  function getDifficultyLabel(diffId) {
    var id = YigYik.sanitizeDifficulty ? YigYik.sanitizeDifficulty(diffId) : String(diffId || 'medium');
    return t('diff_' + id + '_label');
  }

  function getDifficultySummary(diffId) {
    var id = YigYik.sanitizeDifficulty ? YigYik.sanitizeDifficulty(diffId) : String(diffId || 'medium');
    return t('diff_' + id + '_summary');
  }

  function getPlatformMeta(platform) {
    var p = platform === 'kick' || platform === 'tiktok' ? platform : 'twitch';
    var isDesktop = !!(global.YigYikDesktop && global.YigYikDesktop.isDesktop);
    if (p === 'kick') {
      return {
        label: 'Kick',
        iconKey: 'icon_platform_kick',
        placeholder: t('plat_kick_placeholder'),
        bridgePlaceholder: t('plat_kick_bridge'),
        hint: isDesktop ? t('plat_kick_hint_desktop') : t('plat_kick_hint'),
        showBridge: true
      };
    }
    if (p === 'tiktok') {
      return {
        label: 'TikTok',
        iconKey: 'icon_platform_tiktok',
        placeholder: t('plat_tiktok_placeholder'),
        bridgePlaceholder: t('plat_tiktok_bridge'),
        hint: t('plat_tiktok_hint'),
        showBridge: true
      };
    }
    return {
      label: 'Twitch',
      iconKey: 'icon_platform_twitch',
      placeholder: t('plat_twitch_placeholder'),
      bridgePlaceholder: t('plat_twitch_bridge'),
      hint: t('plat_twitch_hint'),
      showBridge: false
    };
  }

  function applyDom(root) {
    var doc = root || global.document;
    if (!doc) return;
    if (doc === global.document) {
      if (doc.documentElement) doc.documentElement.lang = currentLang;
      doc.title = t('doc_title');
    }

    var textNodes = doc.querySelectorAll ? doc.querySelectorAll('[data-i18n]') : [];
    for (var i = 0; i < textNodes.length; i++) {
      var el = textNodes[i];
      var key = el.getAttribute('data-i18n');
      if (key) el.textContent = t(key);
    }

    var titleNodes = doc.querySelectorAll ? doc.querySelectorAll('[data-i18n-title]') : [];
    for (var j = 0; j < titleNodes.length; j++) {
      var tel = titleNodes[j];
      var tkey = tel.getAttribute('data-i18n-title');
      if (tkey) tel.setAttribute('title', t(tkey));
    }

    var phNodes = doc.querySelectorAll ? doc.querySelectorAll('[data-i18n-placeholder]') : [];
    for (var k = 0; k < phNodes.length; k++) {
      var pel = phNodes[k];
      var pkey = pel.getAttribute('data-i18n-placeholder');
      if (pkey) pel.setAttribute('placeholder', t(pkey));
    }
  }

  function setLang(lang) {
    var next = sanitizeLang(lang);
    var changed = next !== currentLang;
    currentLang = next;
    var st = getStorage();
    if (st) st.set('lang', next);
    applyDom(global.document);
    if (changed) {
      for (var i = 0; i < listeners.length; i++) {
        try {
          listeners[i](next);
        } catch (err) {
          // Ignore listener error
        }
      }
    }
    return next;
  }

  function toggleLang() {
    return setLang(currentLang === 'tr' ? 'en' : 'tr');
  }

  function onChange(fn) {
    if (typeof fn === 'function') listeners.push(fn);
  }

  YigYik.I18n = {
    getLang: function () {
      return currentLang;
    },
    setLang: setLang,
    toggleLang: toggleLang,
    onChange: onChange,
    t: t,
    getItemName: getItemName,
    getEventLabel: getEventLabel,
    getDifficultyLabel: getDifficultyLabel,
    getDifficultySummary: getDifficultySummary,
    getPlatformMeta: getPlatformMeta,
    applyDom: applyDom,
    sanitizeLang: sanitizeLang
  };
})(window);
