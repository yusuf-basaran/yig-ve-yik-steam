# YIĞ & YIK (Stack & Smash) — Steam Yayınlama Rehberi

Bu rehber, **YIĞ & YIK** oyununun Electron masaüstü sürümünü alıp Steam'e yüklemek için gereken tüm adımları özetler.

---

## 1. Steamworks Partner Hesabı ve AppID Kurulumu

1. Steamworks Partner portalından bir geliştirici hesabı oluştur ve **Steam Direct** uygulama ücretini tamamla (AppID alırsın, örneğin `1234560`).
2. Yerel geliştirme sırasında test etmek için proje köküne `steam_appid.txt` dosyası açıp içine yalnızca AppID sayını yaz (örneğin test için Valve'ın genel Spacewar AppID'si `480` veya kendi AppID'n).
   - Not: `steam_appid.txt` dosyası `.gitignore` içinde yer alır ve repoya/son pakete dahil edilmez; Steam başlatıcısı gerçek yüklemede AppID'yi otomatik enjekte eder.

---

## 2. Steam Başarımlarını (Achievements) Tanımlama

Oyun içinde 12 adet başarım (`js/achievements.js`) tanımlıdır ve Electron çalıştığında `desktop/steam.js` üzerinden otomatik tetiklenir. Steamworks Partner panelinde **Stats & Achievements > Achievements** altında aşağıdaki **exact API Name** değerleriyle oluşturman gerekir:

| API Name | Türkçe Başlık | İngilizce Başlık | Koşul |
| :--- | :--- | :--- | :--- |
| `FIRST_DROP` | İlk Taş | First Brick | Platforma ilk eşyayı bırak |
| `ROUND_1_WIN` | Sağlam Temel | Solid Foundation | 1. turu başarıyla tamamla |
| `ROUND_3_WIN` | Mimar Ustası | Master Architect | Tek oyunda 3. turu kazan |
| `FLAWLESS_ROUND` | Hasarsız Kule | Untouched Tower | Can kaybetmeden tur kazan |
| `HARD_WINNER` | Zorlu Denge | Steel Nerves | Zor (Hard) seviyede tur kazan |
| `SCORE_2500` | Puan Yağmuru | High Roller | Tek oyunda 2.500 puana ulaş |
| `TALL_STACK_12` | Gökdelen | Skyscraper | Aynı anda 12 dengeli eşya tut |
| `DAILY_PLAY` | Günün Meydan Okuyanı | Daily Contender | Günlük Meydan Okuma tur kazan / bitir |
| `SURVIVE_QUAKE` | Depreme Dayanıklı | Quakeproof | Sohbet Depremi sonrasında turu kazan |
| `GIANT_LANDER` | Dev Yük | Heavyweight Drop | Dev (1.45x) veya Ağır eşya bırak |
| `CHAT_CHAOS` | Sohbet Kaosu | Chat Chaos | Tek oyunda 3 farklı sohbet olayı yaşa |
| `GRAVITY_DEFIER` | Yerçekimi Meydan Okuyucusu | Gravity Defier | Toplamda 50 eşya bırak |

---

## 3. Yerel Masaüstü Kurulumu ve Paketleme (Electron Builder)

Projenin tarayıcı sürümü hâlâ doğrudan `index.html` ile çalışır. Steam masaüstü paketi oluşturmak için Node.js 20+ kurulu bir bilgisayarda:

```bash
# Bağımlılıkları yükle (steamworks.js isteğe bağlı bağımlılıktır)
npm install

# Masaüstü uygulamasını yerel olarak test et
npm start

# Windows kurulum + portable (.exe) çıktısı al (dist/ içine)
npm run build:win

# Linux / SteamOS AppImage + tar.gz çıktısı al (dist/ içine)
npm run build:linux
```

- **OBS Dahili Sunucusu:** Masaüstü uygulaması açılırken arka planda `127.0.0.1:47291` üzerinde salt yerel HTTP sunucu (`desktop/obs-server.js`) başlatır. OBS Rehberi sekmesindeki kopyalanan `?obs=1` linki doğrudan bu yerel adresi gösterir.
- **CORS Olmadan Kick Bağlantısı:** Masaüstü uygulamasında Kick kanal adı doğrudan ana Electron sürecinden (`desktop/main.js`) çözülür; tarayıcıdaki CORS engeli yaşanmaz.

---

## 4. SteamPipe ile Steam'e Yükleme

1. Steamworks SDK içinden `tools/ContentBuilder` aracını indir.
2. `dist/win-unpacked` (Windows deposu) ve varsa `dist/linux-unpacked` klasörlerini depot yoluna koy.
3. Örnek `app_build.vdf`:

```vdf
"AppBuild"
{
  "AppID" "SENIN_APP_ID"
  "Desc" "YIG & YIK v1.0.0"
  "ContentRoot" "./content/"
  "BuildOutput" "./output/"
  "Depots"
  {
    "SENIN_WIN_DEPOT_ID"
    {
      "FileMapping"
      {
        "LocalPath" "*"
        "DepotPath" "."
        "recursive" "1"
      }
    }
  }
}
```

---

## 5. Steam Deck ve Kontrolcü Uyumu

- Oyun standart **W3C Gamepad API** (`js/gamepad.js`) ile çalışır; Steam Input ile ek ayar gerektirmeden eşleşir:
  - **Sol Analog / D-Pad:** Eşyayı sağa ve sola taşır.
  - **LB / RB, LT / RT veya Sağ Analog:** Eşyayı döndürür.
  - **A veya X:** Eşyayı bırakır.
  - **Start:** Oyunu duraklatır / devam ettirir (açık pencereleri kapatır).
  - **B:** Açık rehber, ayar veya başarım penceresini kapatır.
- Darbe, düşüş ve deprem olaylarında uyumlu kontrolcülerde hafif titreşim (`dual-rumble`) çalışır.

---

## 6. Mağaza Görselleri (Store Capsules) Checklist

Steamworks mağaza sayfasını yayınlamadan önce şu boyutlarda PNG görseller hazırlamalısın. Projede yer alan **`tools/steam-kapsul.html`** dosyasını herhangi bir tarayıcıda açarak oyunun kendi SVG çizimlerinden bu 8 ölçünün tamamını tek tıkla PNG olarak indirebilirsin:

- **Header Capsule:** `920 x 430` px
- **Small Capsule:** `462 x 174` px
- **Main Capsule:** `1232 x 706` px
- **Vertical Capsule:** `748 x 896` px
- **Library Capsule:** `600 x 900` px
- **Library Hero (logosuz):** `3840 x 1240` px
- **Library Logo (şeffaf PNG):** `1280 x 720` px
- **App / Shortcut Icon:** `512 x 512` px
- **Ekran Görüntüleri:** En az 5 adet `1920 x 1080` veya `1280 x 720` (Türkçe + İngilizce arayüzle)
