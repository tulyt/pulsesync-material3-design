<div align="center">

# Material 3 Design for Yandex Music

**Дизайн Google Material 3 (Material You / Expressive) для Яндекс Музыки — аддон для PulseSync**

[![Version](https://img.shields.io/github/v/release/tulyt/pulsesync-material3-design?style=flat-square&color=d0bcff&label=release)](https://github.com/tulyt/pulsesync-material3-design/releases/latest)
[![License](https://img.shields.io/github/license/tulyt/pulsesync-material3-design?style=flat-square&color=d0bcff)](./LICENSE)
[![PulseSync SDK](https://img.shields.io/badge/PulseSync-Addon%20SDK-1d2026?style=flat-square)](https://pulsesync.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-React%20%2B%20Vite-1d2026?style=flat-square&logo=typescript&logoColor=3178c6)](https://www.typescriptlang.org/)

[Возможности](#-возможности) • [Скриншот](#-скриншот) • [Установка](#-установка) • [Настройки](#-настройки) • [Разработка](#-разработка-и-сборка)

</div>

---

## 📸 Скриншот

<p align="center">
  <img src="./docs/screenshot.png" alt="Material 3 Design for Yandex Music screenshot" width="100%" />
</p>

---

## ✨ Возможности

### Dynamic Color (Material You)
- **Автоматическая тональная палитра под обложку** — при каждом переключении трека аддон генерирует тёмную тональную палитру Material 3 (`surface`, `surfaceContainerLow`, `surfaceContainer`, `surfaceContainerHigh`, `primary`, `primaryContainer`, `secondaryContainer`) прямо из цвета обложки (`track.derivedColors`).
- **4 встроенные базовые палитры** (когда Dynamic Color выключен или трек не играет): `Material Lavender (#D0BCFF)`, `Pixel Sky (#A8C7FA)`, `Material Sage (#A6D5A9)`, `Expressive Coral (#FFB4A9)` + свой цвет-источник (Seed).

### Оболочка Material 3 Expressive
- **Верхняя панель M3** — нативный логотип Яндекс Музыки в сквиркле, тональные кнопки навигации `< / >`, кнопка «Домой», фирменный **M3 SearchBar** (`28 px` радиус), быстрый переход в «Коллекцию» и профиль.
- **Navigation Drawer с M3-таблеткой** — мягкие тональные панели с радиусом **Extra Large (`24 px`)** без резких рамок, подсветка активной вкладки таблеткой `secondaryContainer` и скрытие лишних пунктов («Концерты», «Книги и подкасты», дубль «Поиска»).
- **Нижний плеер M3** — кнопка **Play/Pause FAB с морфингом формы** (круг на паузе → M3-сквиркл `14 px` при воспроизведении), толстый M3 Expressive слайдер прогресса и громкости с вертикальной ручкой-пилюлей.
- **Выдвижной лист «Сейчас играет»** — скрыт при запуске, плавно открывается по кнопке или клику на обложку трека.
- **Развёрнутый экран трека с M3 Segmented Button** — встроенные вкладки **Обложка** (карточки «Об исполнителе» и «Сведения»), **Очередь** и **Синхронизированный текст песни**.

---

## 📦 Установка

1. Перейдите в раздел **[Releases](https://github.com/tulyt/pulsesync-material3-design/releases/latest)** и скачайте архив `material3-ui-theme-v1.0.0.zip`.
2. Распакуйте папку `material3-ui-theme` в директорию аддонов PulseSync:
   ```text
   %APPDATA%\PulseSync\addons\
   ```
3. Откройте **PulseSync**, включите аддон **Material 3 Design** и запустите Яндекс Музыку.

> [!TIP]
> Если у вас включены другие темы/оболочки (например, `Spotify Design` или `Colorize 2`), отключите их, чтобы интерфейсы не накладывались друг на друга.

---

## ⚙️ Настройки

Все параметры применяются на лету без перезапуска Яндекс Музыки:

| Параметр | Описание | По умолчанию |
| --- | --- | --- |
| **Включить Material 3** | Полное вкл/выкл темы и оболочки | `Вкл` |
| **Dynamic Color (под цвет обложки)** | Генерация палитры Material You из обложки трека | `Вкл` |
| **Базовая палитра** | `Lavender`, `Pixel Sky`, `Sage`, `Coral` | `Lavender` |
| **Свой цвет-источник (Seed)** | Выбор любого базового оттенка для генерации палитры | `Выкл` |
| **Полная оболочка Material 3** | Верхний M3-поиск, правый лист, M3-плеер и развёрнутый экран | `Вкл` |
| **Открывать «Сейчас играет» при старте** | Автооткрытие правой панели при запуске | `Выкл` |
| **Убрать лишнее из бокового меню** | Скрывает «Концерты», «Книги и подкасты», дубль «Поиска» | `Вкл` |
| **Скругление панелей M3** | Радиус скругления контейнеров (`8–32 px`) | `24 px` |

---

## 🛠 Разработка и сборка

Требуется **Node.js 20.19+** (ветка `20.x`) или **22.12+**.

```bash
# Клонировать репозиторий
git clone https://github.com/tulyt/pulsesync-material3-design.git
cd pulsesync-material3-design

# Установить зависимости
npm install

# Проверить типы и собрать бандл в dist/material3-ui-theme
npx tsc --noEmit
npm run build

# Установить собранный аддон в локальный PulseSync
node ./scripts/sync-addon.mjs
```

### Структура проекта

```text
├── addon.config.mjs                 # Манифест аддона (id, cssScope: 'global', capabilities)
├── src/
│   ├── main.tsx                     # Точка входа и регистрация defineAddon
│   ├── settings.ts                  # Типизированные настройки для PulseSync
│   ├── theme/m3Colors.ts            # Генератор тёмной тональной палитры Material You
│   ├── styles/material3.css         # Стили M3 Expressive, анимации и токены --ym-*
│   ├── utils/music.ts               # Хелперы обложек, времени и метаданных
│   └── components/
│       ├── M3Shell.tsx              # Корневой слой оболочки, Dynamic Color и перехват fullscreen
│       ├── M3TopBar.tsx             # M3 SearchBar, навигация и определитель активной вкладки
│       ├── M3NowPlayingSheet.tsx    # Выдвижной лист «Сейчас играет»
│       ├── M3BottomPlayer.tsx       # Плеер M3 с морфингом Play FAB и Expressive-слайдерами
│       └── M3ExpandedView.tsx       # Развёрнутый экран с M3 Segmented Button (Обложка / Очередь / Текст)
└── vite.config.ts                   # Конфигурация Vite + @pulsesync/addon-sdk/vite
```

---

## 📄 Лицензия

Распространяется под лицензией **MIT** — подробности в файле [LICENSE](./LICENSE).  
Copyright © 2026 [tulyt](https://github.com/tulyt).
