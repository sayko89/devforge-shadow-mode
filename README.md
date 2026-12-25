<p align="center">
  <img src="assets/banner.svg" alt="DevForge // Shadow Mode: optimize workspace komutu ve uyguladığı değişiklikler" width="100%">
</p>

<p align="center">
  <b>Komutu yaz, arayüz değişsin.</b><br>
  <i>Terminalinden yönetilen, Mr. Robot havasında bir geliştirici paneli (React Native + Expo).</i>
</p>

<p align="center">
  <a href="https://github.com/sayko89/devforge-shadow-mode/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/sayko89/devforge-shadow-mode/actions/workflows/ci.yml/badge.svg"></a>
  <img alt="Expo SDK 54" src="https://img.shields.io/badge/Expo-SDK%2054-a855f7?style=flat-square&labelColor=0a0c0a">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-strict-a855f7?style=flat-square&labelColor=0a0c0a">
  <img alt="Testler: 38 geçiyor" src="https://img.shields.io/badge/testler-38%20ge%C3%A7iyor-00aa55?style=flat-square&labelColor=0a0c0a">
  <a href="LICENSE"><img alt="Lisans: MIT" src="https://img.shields.io/badge/lisans-MIT-00aa55?style=flat-square&labelColor=0a0c0a"></a>
</p>

<p align="center">
  <a href="#30-saniyede-dene">30 saniyede dene</a> &nbsp;·&nbsp;
  <a href="#komutlar">Komutlar</a> &nbsp;·&nbsp;
  <a href="#nasıl-çalışır">Nasıl çalışır?</a> &nbsp;·&nbsp;
  <a href="#kurulum">Kurulum</a> &nbsp;·&nbsp;
  <a href="#sınırlar">Sınırlar</a> &nbsp;·&nbsp;
  <a href="MOBILE.md">Geliştirme günlüğü</a>
</p>

# DevForge // Shadow Mode

DevForge projeleri, görevleri ve hataları gösteren bir mobil panel. Ayarlar menüsü yok: tema, pano yoğunluğu, kanban görünümü ve widget sırası terminale yazılan komutlarla değişiyor. Değişiklik bütün sekmelere anında yansıyor, **System** sekmesinde de o anki yapılandırma okunuyor.

| `optimize workspace` öncesi | Komut | Sonrası |
| :---: | :---: | :---: |
| <img src="docs/images/dashboard-once.png" alt="Normal yoğunlukta pano: önce projeler, altta görevler ve kritik hatalar" width="260"> | <img src="docs/images/terminal-optimize.png" alt="Terminal: tek komutun uyguladığı altı işlem ve 135 kg olan Lift Score" width="260"> | <img src="docs/images/dashboard-sonra.png" alt="Sıkışık pano: kritik hatalar kırmızı çerçeveyle en üstte" width="260"> |

## 30 saniyede dene

1. **Terminal** sekmesinde `optimize workspace` çipine dokun. Lift Score 75 kg'dan 135 kg'a çıkar.
2. **Dashboard**'a geç: kritik hatalar en üstte, kartlar sıkışık. **Tasks** artık kanban.
3. `mor temaya geç ve analytics aç` yaz. Tek satırda iki komut çalışır.
4. `undo last change` yaz: tema ve analytics geri alınır. Bir kez daha yaz: 1. adım da geri alınır.
5. Uygulamayı kapatıp aç. Yapılandırma kaldığı gibi durur.

| Kanban | Canlı yapılandırma | Mor tema |
| :---: | :---: | :---: |
| <img src="docs/images/kanban.png" alt="Görevler kanban sütunlarında" width="260"> | <img src="docs/images/system-state.png" alt="System State ekranı: kopyala, geri al, sıfırla düğmeleri ve yapılandırma" width="260"> | <img src="docs/images/mor-tema.png" alt="Mor temalı pano, analytics widget'ı açık" width="260"> |

## Komutlar

| Komut | Ne değişir? |
|---|---|
| `optimize workspace` | Sıkışık pano, kanban, sprint özeti, önem rozetleri, kritik hata vurgusu, hatalar en üstte |
| `enable kanban view` / `disable kanban view` | Görev görünümü |
| `switch to neon green theme` / `switch to neon purple theme` | Tema |
| `make dashboard minimal` / `compact` / `normal` | Pano yoğunluğu |
| `switch to grid layout` / `switch to list layout` | Küçük widget'lar yan yana ya da alt alta |
| `move bugs to top` | Widget sırası |
| `highlight critical bugs`, `show bug severity` / `hide bug severity` | Hata görünümü |
| `sort tasks by priority` | Görev sırası |
| `enable` / `disable` + `sprint summary`, `analytics`, `release notes` | Panodaki modüller |
| `undo last change`, `reset config` | Son 20 değişikliği adım adım geri alma, varsayılana dönme |
| `show system state`, `help` | Bilgi |

Birebir yazmak şart değil. `I have too many tasks, make this easier to manage` kanbanı, sıkışık panoyu ve öncelik sıralamasını birlikte açar. Komutların çoğunun Türkçesi de çalışır: `kanbanı kapat`, `hataları üste taşı`, `son değişikliği geri al`. Komutlar `and`, `then`, `ve` ya da virgülle bağlanabilir.

Terminal verilere bakıp öneri de getirir. Açık kritik hata varken vurgu kapalıysa "2 critical bugs are open" yazar, dokununca komutu çalıştırır.

## Nasıl çalışır?

```mermaid
flowchart LR
    A["Komut"] --> B["commandParser<br>kurallar"]
    B -->|"Operation[]"| C["applyOperations<br>saf fonksiyon"]
    C -->|"yeni UIConfig"| D["useConfigStore<br>undo yığını"]
    D --> E["Dashboard · Tasks<br>Bugs · System"]
    D --> F["AsyncStorage"]
    B -->|"tanınmadı"| G["Hata mesajı<br>ve log"]
```

Terminal ekrana doğrudan dokunmaz. Yazılan cümle önce tipli işlemlere (`Operation`) çevrilir, işlemler yapılandırmaya uygulanır, ekranlar da yalnızca yapılandırmayı okur. Hangi komutun neyi değiştirdiği bu yüzden log'da satır satır görünür ve test edilebilir.

**Arkada bir dil modeli yok.** Komutları kural tabanlı bir ayrıştırıcı çözüyor: aynı cümle her zaman aynı sonucu verir, internet gerekmez.

**Lift Score**, dersteki "Naim gibi ağırlığının 3 katını kaldırmak" hedefinin sembolik göstergesi. Taban 45 kg, `optimize workspace`'in açtığı altı özelliğin her biri 15 kg; altısı birden açıkken 135 kg, yani tam 3 kat. Hedefin ilk hâli [docs/hedef.md](docs/hedef.md) içinde.

## Kurulum

Node.js 20 veya üstü gerekir.

```bash
npm ci
npm start          # QR kodu Expo Go ile okut
npm run web        # tarayıcıda aç
npm run check      # tip kontrolü + 38 test
```

Windows'ta APK almak için `build_apk.bat` dosyasını çalıştır (JDK 17 ve Android SDK kurulu olmalı). Çıktı `android\app\build\outputs\apk\release\` altına düşer.

## Depo yapısı

```text
app/                 Expo Router rotaları
src/
  screens/           Terminal, Dashboard, Projects, Tasks, Bugs, System
  components/        kartlar, widget'lar, terminal parçaları
  store/             yapılandırma (undo dahil) ve örnek veriler
  utils/             commandParser, operations, liftScore, suggestion
  data/              örnek projeler, görevler, hatalar
tests/               komut motoru ve store testleri
docs/                hedef notu, kullanılan promptlar, ekran görüntüleri
MOBILE.md            iterasyon günlüğü
```

## Sınırlar

- Projeler, görevler ve hatalar örnek veri. Uygulamadan eklenemiyor ya da düzenlenemiyor.
- Ayrıştırıcı yalnızca kurallarındaki kalıpları tanır. Tanımadığı cümlede hata verir ve `help` önerir.
- Testler komut motorunu ve store'u kapsıyor. Ekranların otomatik testi yok.

## Yol haritası

- [ ] Terminalden görev ve hata ekleme (`add task ...`)
- [ ] GitHub Issues'tan gerçek veri çekme
- [ ] Web sürümünü canlı demo olarak yayınlama

## Lisans

[MIT](LICENSE)
