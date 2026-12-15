export type M3PresetId = 'lavender' | 'sky' | 'sage' | 'coral'

export const M3_SEED_PRESETS: Record<M3PresetId, string> = {
    lavender: '#d0bcff',
    sky: '#a8c7fa',
    sage: '#a6d5a9',
    coral: '#ffb4a9',
}

export interface M3ThemeConfig {
    enabled: boolean
    dynamicColor: boolean
    seedPreset: string
    useCustomSeed: boolean
    seedColor: string
    fullM3Shell: boolean
    showRightPanel: boolean
    cleanSidebar: boolean
    cornerRadius: number
}

interface M3Palette {
    surface: string
    surfaceLowest: string
    surfaceLow: string
    surfaceContainer: string
    surfaceHigh: string
    surfaceHighest: string
    primary: string
    primaryHover: string
    onPrimary: string
    primaryContainer: string
    onPrimaryContainer: string
    secondaryContainer: string
    onSecondaryContainer: string
    tertiary: string
    onSurface: string
    onSurfaceVariant: string
    outline: string
    outlineVariant: string
    scrimGlow: string
}

const DATA_ATTRS = [
    'data-ps-m3',
    'data-ps-m3-shell',
    'data-ps-m3-right-panel',
    'data-ps-m3-expanded',
    'data-ps-m3-clean-sidebar',
] as const

const CSS_VARS = [
    '--m3-surface',
    '--m3-surface-lowest',
    '--m3-surface-low',
    '--m3-surface-container',
    '--m3-surface-high',
    '--m3-surface-highest',
    '--m3-primary',
    '--m3-primary-hover',
    '--m3-on-primary',
    '--m3-primary-container',
    '--m3-on-primary-container',
    '--m3-secondary-container',
    '--m3-on-secondary-container',
    '--m3-tertiary',
    '--m3-on-surface',
    '--m3-on-surface-variant',
    '--m3-outline',
    '--m3-outline-variant',
    '--m3-scrim-glow',
    '--m3-radius',
] as const

function parseHex(hex: string): [number, number, number] | null {
    const clean = hex.trim().replace(/^#/, '')
    if (/^[0-9a-fA-F]{3}$/.test(clean)) {
        return [
            parseInt(clean[0] + clean[0], 16),
            parseInt(clean[1] + clean[1], 16),
            parseInt(clean[2] + clean[2], 16),
        ]
    }
    if (/^[0-9a-fA-F]{6}$/.test(clean)) {
        return [
            parseInt(clean.slice(0, 2), 16),
            parseInt(clean.slice(2, 4), 16),
            parseInt(clean.slice(4, 6), 16),
        ]
    }
    return null
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
    const rn = r / 255
    const gn = g / 255
    const bn = b / 255
    const max = Math.max(rn, gn, bn)
    const min = Math.min(rn, gn, bn)
    const l = (max + min) / 2
    if (max === min) return [0, 0, l]
    const d = max - min
    const s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    let h = 0
    if (max === rn) h = ((gn - bn) / d + (gn < bn ? 6 : 0)) / 6
    else if (max === gn) h = ((bn - rn) / d + 2) / 6
    else h = ((rn - gn) / d + 4) / 6
    return [h * 360, s, l]
}

function hslToHex(h: number, s: number, l: number): string {
    const hn = ((h % 360) + 360) % 360
    const sn = Math.max(0, Math.min(1, s))
    const ln = Math.max(0, Math.min(1, l))
    const c = (1 - Math.abs(2 * ln - 1)) * sn
    const x = c * (1 - Math.abs(((hn / 60) % 2) - 1))
    const m = ln - c / 2
    let r = 0
    let g = 0
    let b = 0
    if (hn < 60) [r, g, b] = [c, x, 0]
    else if (hn < 120) [r, g, b] = [x, c, 0]
    else if (hn < 180) [r, g, b] = [0, c, x]
    else if (hn < 240) [r, g, b] = [0, x, c]
    else if (hn < 300) [r, g, b] = [x, 0, c]
    else [r, g, b] = [c, 0, x]
    const toByte = (v: number) => Math.max(0, Math.min(255, Math.round((v + m) * 255)))
    return (
        '#' +
        [toByte(r), toByte(g), toByte(b)]
            .map(v => v.toString(16).padStart(2, '0'))
            .join('')
    )
}

/**
 * Generates an authentic Google Material 3 Dark Tonal Palette from any seed hex color.
 * Keeps neutral surfaces subtly tinted with the seed hue (Material You tonal elevation).
 */
export function generateM3DarkPalette(seedHex: string): M3Palette {
    const rgb = parseHex(seedHex) ?? [208, 188, 255]
    const [h, rawS] = rgbToHsl(rgb[0], rgb[1], rgb[2])
    const neutralS = Math.min(0.14, Math.max(0.05, rawS * 0.18))
    const primaryS = Math.min(0.82, Math.max(0.45, rawS))
    const secondaryS = Math.min(0.42, Math.max(0.18, rawS * 0.45))

    return {
        surfaceLowest: hslToHex(h, neutralS, 0.045),
        surface: hslToHex(h, neutralS, 0.072),
        surfaceLow: hslToHex(h, neutralS, 0.098),
        surfaceContainer: hslToHex(h, neutralS, 0.122),
        surfaceHigh: hslToHex(h, neutralS, 0.162),
        surfaceHighest: hslToHex(h, neutralS, 0.21),
        primary: hslToHex(h, primaryS, 0.78),
        primaryHover: hslToHex(h, primaryS, 0.84),
        onPrimary: hslToHex(h, Math.min(0.6, primaryS), 0.14),
        primaryContainer: hslToHex(h, Math.min(0.62, primaryS), 0.28),
        onPrimaryContainer: hslToHex(h, primaryS, 0.91),
        secondaryContainer: hslToHex(h, secondaryS, 0.26),
        onSecondaryContainer: hslToHex(h, secondaryS, 0.9),
        tertiary: hslToHex(h + 45, Math.min(0.7, primaryS), 0.78),
        onSurface: hslToHex(h, neutralS * 0.5, 0.92),
        onSurfaceVariant: hslToHex(h, neutralS * 0.9, 0.72),
        outline: hslToHex(h, neutralS, 0.52),
        outlineVariant: hslToHex(h, neutralS, 0.25),
        scrimGlow: hslToHex(h, Math.min(0.55, primaryS), 0.24),
    }
}

export function clearM3Theme(): void {
    const root = document.documentElement
    for (const attr of DATA_ATTRS) {
        root.removeAttribute(attr)
    }
    for (const variable of CSS_VARS) {
        root.style.removeProperty(variable)
    }
}

export function applyM3Theme(
    config: M3ThemeConfig,
    overrides?: {
        enabled?: boolean | null
        shell?: boolean | null
        rightPanel?: boolean | null
        expanded?: boolean | null
        dynamicSeedHex?: string | null
    },
): void {
    const isEnabled = overrides?.enabled ?? config.enabled ?? true
    if (!isEnabled) {
        clearM3Theme()
        return
    }

    const presetKey: M3PresetId =
        config.seedPreset === 'sky' || config.seedPreset === 'sage' || config.seedPreset === 'coral'
            ? config.seedPreset
            : 'lavender'

    const fallbackSeed =
        config.useCustomSeed && parseHex(config.seedColor)
            ? config.seedColor
            : M3_SEED_PRESETS[presetKey]

    const useDynamic = config.dynamicColor ?? true
    const activeSeed =
        useDynamic && overrides?.dynamicSeedHex && parseHex(overrides.dynamicSeedHex)
            ? overrides.dynamicSeedHex
            : fallbackSeed

    const palette = generateM3DarkPalette(activeSeed)
    const radius = Number.isFinite(config.cornerRadius)
        ? Math.max(8, Math.min(32, config.cornerRadius))
        : 24

    const shellOn = overrides?.shell ?? config.fullM3Shell ?? true
    const expandedOn = shellOn && Boolean(overrides?.expanded)
    const rightPanelOn = shellOn && !expandedOn && (overrides?.rightPanel ?? config.showRightPanel ?? false)
    const cleanSidebarOn = config.cleanSidebar ?? true

    const root = document.documentElement
    root.setAttribute('data-ps-m3', 'on')
    root.setAttribute('data-ps-m3-shell', shellOn ? 'on' : 'off')
    root.setAttribute('data-ps-m3-right-panel', rightPanelOn ? 'on' : 'off')
    root.setAttribute('data-ps-m3-expanded', expandedOn ? 'on' : 'off')
    root.setAttribute('data-ps-m3-clean-sidebar', cleanSidebarOn ? 'on' : 'off')

    root.style.setProperty('--m3-surface', palette.surface)
    root.style.setProperty('--m3-surface-lowest', palette.surfaceLowest)
    root.style.setProperty('--m3-surface-low', palette.surfaceLow)
    root.style.setProperty('--m3-surface-container', palette.surfaceContainer)
    root.style.setProperty('--m3-surface-high', palette.surfaceHigh)
    root.style.setProperty('--m3-surface-highest', palette.surfaceHighest)
    root.style.setProperty('--m3-primary', palette.primary)
    root.style.setProperty('--m3-primary-hover', palette.primaryHover)
    root.style.setProperty('--m3-on-primary', palette.onPrimary)
    root.style.setProperty('--m3-primary-container', palette.primaryContainer)
    root.style.setProperty('--m3-on-primary-container', palette.onPrimaryContainer)
    root.style.setProperty('--m3-secondary-container', palette.secondaryContainer)
    root.style.setProperty('--m3-on-secondary-container', palette.onSecondaryContainer)
    root.style.setProperty('--m3-tertiary', palette.tertiary)
    root.style.setProperty('--m3-on-surface', palette.onSurface)
    root.style.setProperty('--m3-on-surface-variant', palette.onSurfaceVariant)
    root.style.setProperty('--m3-outline', palette.outline)
    root.style.setProperty('--m3-outline-variant', palette.outlineVariant)
    root.style.setProperty('--m3-scrim-glow', palette.scrimGlow)
    root.style.setProperty('--m3-radius', `${radius}px`)
}
