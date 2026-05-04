# DevForge // Shadow Mode

A Mr. Robot-inspired, dark developer dashboard where an embedded AI terminal modifies the app configuration in real time.

## Concept
DevForge Shadow Mode is a high-performance developer cockpit designed for deep-work sessions. It features a config-driven architecture that allows operators to modify the UI, enable/disable modules, and optimize their workspace through a central command terminal.

## Features
- **Dynamic Terminal**: Execute operations that reconfigure the UI in real-time.
- **Config-Driven Architecture**: The entire app state is driven by a central UI configuration.
- **Adaptive Dashboard**: Responsive layouts that adjust density and visibility based on operator needs.
- **Sprint Management**: Tasks and bugs tracking with multiple view modes (List/Kanban).
- **System State Observation**: Live view of the current application configuration.

## Supported Commands
- `enable kanban view` / `disable kanban view`
- `switch to neon green theme` / `switch to neon purple theme`
- `make dashboard minimal` / `make dashboard compact`
- `highlight critical bugs` / `show bug severity`
- `enable sprint summary`
- `show system state`
- `optimize workspace` (Applies multiple productivity optimizations)
- `undo last change`
- `reset config`

## Tech Stack
- **Framework**: React Native + Expo
- **Routing**: Expo Router
- **State Management**: Zustand (with Persistence)
- **Styling**: React Native StyleSheet (Shadow Mode Design System)
- **Animations**: React Native Reanimated

## Architecture
DevForge uses a **Deterministic Operation Model**:
1. Operator enters a natural language command.
2. The `CommandParser` maps the command to a set of structured `Operations`.
3. The `ConfigStore` applies these operations to the `UIConfig`.
4. All UI components subscribe to `UIConfig` and re-render instantly to reflect changes.

## Installation & Run
1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the development server:
   ```bash
   npx expo start
   ```

## Demo Flow
1. Open the **Terminal** tab.
2. Tap the `optimize workspace` chip. Observe the logs and system state change.
3. Switch to the **Dashboard** or **Tasks** tab to see the compact/kanban layout.
4. Try `switch to neon purple theme` to see the global theme shift.
5. Use `reset config` to return to factory settings.


Ne yapabilince mobil uygulama, Naim gibi ağırlığının 3 katını kaldırıp, dünya rekor kırmış olacaktır?

Chat gerçekten sistemi değiştirir
Sadece cevap vermez. Tema, layout, kanban, bug highlight, widget sırası gibi şeyleri anında değiştirir.
“Optimize workspace” tek komutla çoklu dönüşüm yapar
Mesela:
optimize workspace
→ kanban açılır
→ dashboard compact olur
→ critical bugs öne çıkar
→ sprint summary açılır
→ bug widget en üste taşınır
System State ekranı canlı güncellenir
Kullanıcı komut verince JSON/config değişimi görünür. Bu, “AI ne yaptı?” sorusunun kanıtıdır.
Undo çalışır
undo last change dediğinde önceki config’e döner. Bu küçük ama mühendislik olarak güçlü bir detaydır.
Uygulama öneri verebilir
Örnek:
“5 kritik bug açık. Bug triage panelini açmamı ister misin?”
Bu, app’i pasif araçtan aktif asistana çevirir.
Komutlar doğal dil gibi çalışır
Sadece enable kanban değil:
“I have too many tasks, make this easier to manage”
→ kanban + compact + priority sort çalışır.
NAIM-style Lift Score gösterir
App içinde küçük panel:
Current Lift: 45kg / Target: 135kg
veya
3x Lift Progress: 72%

Net hedef cümlesi:

Bu uygulama dünya rekorunu, kullanıcıdan aldığı basit komutları gerçek zamanlı ürün geliştirme operasyonlarına çevirip kendi arayüzünü, modüllerini ve davranışını dönüştürebildiğinde kırmış olur.
En güçlü demo komutu:

optimize workspace

Bu komut tek başına gözle görünür 5-6 değişiklik yapıyorsa proje “3x ağırlık kaldırmış” sayılır.