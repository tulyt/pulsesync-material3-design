import { defineAddonSettings, SettingType } from '@pulsesync/addon-sdk'

export const settings = defineAddonSettings([
    {
        title: 'Material You (Цвета)',
        items: {
            enabled: {
                type: SettingType.BOOLEAN,
                name: 'Включить Material 3',
                description: 'Применяет дизайн-систему Google Material 3 и тональную палитру.',
                default: true,
            },
            dynamicColor: {
                type: SettingType.BOOLEAN,
                name: 'Dynamic Color (под цвет обложки)',
                description: 'Автоматически генерирует тональную палитру Material You из обложки текущего трека.',
                default: true,
            },
            seedPreset: {
                type: SettingType.SELECT,
                name: 'Базовая палитра',
                description: 'Используется когда Dynamic Color выключен или трек не играет.',
                default: 'lavender',
                options: [
                    { value: 'lavender', label: 'Material Lavender (#D0BCFF)' },
                    { value: 'sky', label: 'Pixel Sky (#A8C7FA)' },
                    { value: 'sage', label: 'Material Sage (#A6D5A9)' },
                    { value: 'coral', label: 'Expressive Coral (#FFB4A9)' },
                ],
            },
            useCustomSeed: {
                type: SettingType.BOOLEAN,
                name: 'Свой цвет-источник (Seed)',
                description: 'Задаёт собственный базовый оттенок для генерации палитры.',
                default: false,
            },
            seedColor: {
                type: SettingType.COLOR,
                name: 'Цвет-источник (Seed)',
                description: 'Оттенок, на основе которого строятся все поверхности и акценты.',
                default: '#d0bcff',
            },
        },
    },
    {
        title: 'Оболочка и формы M3',
        items: {
            fullM3Shell: {
                type: SettingType.BOOLEAN,
                name: 'Полная оболочка Material 3',
                description: 'M3-поиск сверху, выдвижной лист «Сейчас играет», плеер с морфингом Play и развёрнутый экран.',
                default: true,
            },
            showRightPanel: {
                type: SettingType.BOOLEAN,
                name: 'Открывать «Сейчас играет» при старте',
                description: 'Если выключено, правый лист скрыт при запуске и открывается по кнопке или клику на обложку.',
                default: false,
            },
            cleanSidebar: {
                type: SettingType.BOOLEAN,
                name: 'Убрать лишнее из бокового меню',
                description: 'Скрывает «Концерты», «Книги и подкасты» и дублирующий «Поиск» слева.',
                default: true,
            },
            cornerRadius: {
                type: SettingType.NUMBER,
                name: 'Скругление панелей M3 (px)',
                description: 'Радиус скругления основных контейнеров (в Material 3 Extra Large — 24 px).',
                default: 24,
                min: 8,
                max: 32,
                step: 4,
            },
        },
    },
])
