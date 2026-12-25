<p align="center">
  <img src="assets/banner.svg" alt="DevForge // Shadow Mode: the optimize workspace command and the changes it applies" width="100%">
</p>

<p align="center">
  <b>Type a command, the interface changes.</b><br>
  <i>A Mr. Robot-inspired developer dashboard you run from its own terminal (React Native + Expo).</i>
</p>

<p align="center">
  <a href="https://github.com/sayko89/devforge-shadow-mode/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/sayko89/devforge-shadow-mode/actions/workflows/ci.yml/badge.svg"></a>
  <img alt="Expo SDK 54" src="https://img.shields.io/badge/Expo-SDK%2054-a855f7?style=flat-square&labelColor=0a0c0a">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-strict-a855f7?style=flat-square&labelColor=0a0c0a">
  <img alt="Tests: 38 passing" src="https://img.shields.io/badge/tests-38%20passing-00aa55?style=flat-square&labelColor=0a0c0a">
  <a href="LICENSE"><img alt="Licence: MIT" src="https://img.shields.io/badge/licence-MIT-00aa55?style=flat-square&labelColor=0a0c0a"></a>
</p>

<p align="center">
  <a href="#try-it-in-30-seconds">Try it in 30 seconds</a> &nbsp;·&nbsp;
  <a href="#commands">Commands</a> &nbsp;·&nbsp;
  <a href="#how-it-works">How it works</a> &nbsp;·&nbsp;
  <a href="#setup">Setup</a> &nbsp;·&nbsp;
  <a href="#limits">Limits</a> &nbsp;·&nbsp;
  <a href="MOBILE.md">Engineering log</a>
</p>

# DevForge // Shadow Mode

DevForge is a mobile dashboard for projects, tasks and bugs. It has no settings menu: you change the theme, dashboard density, kanban view and widget order by typing commands in the terminal. Every tab updates right away, and the **System** tab shows the current configuration.

| Before `optimize workspace` | The command | After |
| :---: | :---: | :---: |
| <img src="docs/images/dashboard-before.png" alt="Dashboard at normal density: projects first, tasks and critical bugs below" width="260"> | <img src="docs/images/terminal-optimize.png" alt="Terminal: six operations applied by one command, Lift Score at 135 kg" width="260"> | <img src="docs/images/dashboard-after.png" alt="Compact dashboard: critical bugs at the top in a red frame" width="260"> |

## Try it in 30 seconds

1. On the **Terminal** tab, tap the `optimize workspace` chip. The Lift Score goes from 75 kg to 135 kg.
2. Open **Dashboard**: critical bugs are at the top and the cards are compact. **Tasks** is now a kanban board.
3. Type `switch to purple theme and enable analytics`. Both commands run from one line.
4. Type `undo last change`: the theme and analytics go back. Type it again: step 1 is undone too.
5. Close the app and open it again. The configuration is still there.

| Kanban | Live configuration | Purple theme |
| :---: | :---: | :---: |
| <img src="docs/images/kanban.png" alt="Tasks in kanban columns" width="260"> | <img src="docs/images/system-state.png" alt="System State screen: copy, undo and reset buttons above the configuration" width="260"> | <img src="docs/images/purple-theme.png" alt="Dashboard in the purple theme with the analytics widget on" width="260"> |

## Commands

| Command | What changes |
|---|---|
| `optimize workspace` | Compact dashboard, kanban, sprint summary, severity badges, critical bug highlighting, bugs on top |
| `enable kanban view` / `disable kanban view` | Task view |
| `switch to neon green theme` / `switch to neon purple theme` | Theme |
| `make dashboard minimal` / `compact` / `normal` | Dashboard density |
| `switch to grid layout` / `switch to list layout` | Small widgets side by side or stacked |
| `move bugs to top` | Widget order |
| `highlight critical bugs`, `show bug severity` / `hide bug severity` | Bug display |
| `sort tasks by priority` | Task order |
| `enable` / `disable` + `sprint summary`, `analytics`, `release notes` | Dashboard modules |
| `undo last change`, `reset config` | Step back through the last 20 changes, or return to defaults |
| `show system state`, `help` | Information |

You don't have to type them word for word. `I have too many tasks, make this easier to manage` turns on kanban, the compact dashboard and priority sorting together. Commands can be joined with `and`, `then` or a comma. Most of them also work in Turkish: `kanbanı kapat`, `hataları üste taşı`, `son değişikliği geri al`.

The terminal also makes suggestions from the data. If critical bugs are open and highlighting is off, it says "2 critical bugs are open" and runs the command when you tap it.

## How it works

```mermaid
flowchart LR
    A["Command"] --> B["commandParser<br>rules"]
    B -->|"Operation[]"| C["applyOperations<br>pure function"]
    C -->|"new UIConfig"| D["useConfigStore<br>undo stack"]
    D --> E["Dashboard · Tasks<br>Bugs · System"]
    D --> F["AsyncStorage"]
    B -->|"not recognized"| G["Error message<br>and log"]
```

The terminal never touches the screens directly. A sentence is first turned into typed operations (`Operation`), the operations are applied to the configuration, and the screens only read that configuration. This is why the log can list exactly what each command changed, and why the engine is easy to test.

**There is no language model behind it.** A rule-based parser reads the commands, so the same sentence always gives the same result and no internet connection is needed.

**Lift Score** is a symbolic meter for the course goal of "lifting three times your own weight, like Naim" (Süleymanoğlu, the weightlifter). It starts at 45 kg, and each of the six features that `optimize workspace` turns on adds 15 kg. With all six on it reaches 135 kg, exactly 3x. The original goal notes are in [docs/hedef.md](docs/hedef.md) (Turkish).

## Setup

You need Node.js 20 or later.

```bash
npm ci
npm start          # scan the QR code with Expo Go
npm run web        # open in the browser
npm run check      # type check + 38 tests
```

To build an APK on Windows, run `build_apk.bat` (JDK 17 and the Android SDK must be installed). The file is written to `android\app\build\outputs\apk\release\`.

## Project structure

```text
app/                 Expo Router routes
src/
  screens/           Terminal, Dashboard, Projects, Tasks, Bugs, System
  components/        cards, widgets, terminal parts
  store/             configuration (with undo) and sample data
  utils/             commandParser, operations, liftScore, suggestion
  data/              sample projects, tasks and bugs
tests/               command engine and store tests
docs/                goal notes, prompts used, screenshots
MOBILE.md            iteration log
```

## Limits

- Projects, tasks and bugs are sample data. You can't add or edit them in the app.
- The parser only knows the patterns in its rules. For anything else it shows an error and suggests `help`.
- The tests cover the command engine and the store. The screens have no automated tests.

## Roadmap

- [ ] Add tasks and bugs from the terminal (`add task ...`)
- [ ] Load real data from GitHub Issues
- [ ] Publish the web version as a live demo

## Licence

[MIT](LICENSE)
