import { useEffect, useState } from 'react'

import type { AddonComponentProps } from '@pulsesync/addon-sdk'
import { useCurrentTrack, useFullscreenPlayer } from '@pulsesync/addon-sdk'

import { settings } from '../settings'
import { applyM3Theme } from '../theme/m3Colors'
import { M3BottomPlayer } from './M3BottomPlayer'
import { type M3ExpandedTab, M3ExpandedView } from './M3ExpandedView'
import { M3NowPlayingSheet } from './M3NowPlayingSheet'
import { M3TopBar } from './M3TopBar'

export function M3Shell({ api }: AddonComponentProps) {
    const config = settings.use()
    const track = useCurrentTrack()
    const fullscreen = useFullscreenPlayer()
    const [rightPanelOverride, setRightPanelOverride] = useState<boolean | null>(null)
    const [expandedOpen, setExpandedOpen] = useState(false)
    const [expandedTab, setExpandedTab] = useState<M3ExpandedTab>('cover')

    const isEnabled = config.enabled ?? true
    const isShellOn = config.fullM3Shell ?? true
    const isNativeLyricsFullscreen = Boolean(fullscreen?.isOpen && fullscreen?.mode === 'lyrics')
    const defaultRightPanel = config.showRightPanel ?? false
    const isRightPanelOpen = !expandedOpen && (rightPanelOverride ?? defaultRightPanel)

    // Material You dynamic seed color from current track's album cover
    const dynamicSeedHex = track?.derivedColors?.accent || track?.derivedColors?.average || null

    // Intercept Yandex Music's native cover fullscreen player -> open M3 Expanded View
    useEffect(() => {
        if (isEnabled && isShellOn && fullscreen?.isOpen && fullscreen?.mode !== 'lyrics') {
            setExpandedTab('cover')
            setExpandedOpen(true)
            void api.client.closeFullscreenPlayer()
        }
    }, [api, isEnabled, isShellOn, fullscreen?.isOpen, fullscreen?.mode])

    useEffect(() => {
        applyM3Theme(config, {
            enabled: isEnabled,
            shell: isShellOn && !isNativeLyricsFullscreen,
            rightPanel: isRightPanelOpen && !isNativeLyricsFullscreen,
            expanded: expandedOpen && !isNativeLyricsFullscreen,
            dynamicSeedHex,
        })
    }, [config, isEnabled, isShellOn, isNativeLyricsFullscreen, isRightPanelOpen, expandedOpen, dynamicSeedHex])

    useEffect(() => {
        setRightPanelOverride(null)
    }, [config.showRightPanel])

    if (!isEnabled || !isShellOn || isNativeLyricsFullscreen) {
        return null
    }

    const handleToggleRightPanel = () => {
        if (expandedOpen) {
            setExpandedOpen(false)
            setRightPanelOverride(true)
            return
        }
        const next = !isRightPanelOpen
        setRightPanelOverride(next === defaultRightPanel ? null : next)
    }

    const handleToggleExpanded = () => {
        if (expandedOpen) {
            setExpandedOpen(false)
        } else {
            setExpandedTab('cover')
            setExpandedOpen(true)
        }
    }

    const handleToggleLyrics = () => {
        if (expandedOpen && expandedTab === 'lyrics') {
            setExpandedOpen(false)
        } else {
            setExpandedTab('lyrics')
            setExpandedOpen(true)
        }
    }

    return (
        <div className="m3-shell-layer" data-right-panel={isRightPanelOpen ? 'open' : 'closed'}>
            <M3TopBar
                api={api}
                rightPanelOpen={isRightPanelOpen}
                onToggleRightPanel={handleToggleRightPanel}
                onNavigate={() => setExpandedOpen(false)}
            />

            <M3ExpandedView
                api={api}
                isOpen={expandedOpen}
                activeTab={expandedTab}
                onTabChange={setExpandedTab}
                onClose={() => setExpandedOpen(false)}
            />

            <M3NowPlayingSheet
                api={api}
                isOpen={isRightPanelOpen}
                onClose={handleToggleRightPanel}
            />

            <M3BottomPlayer
                api={api}
                rightPanelOpen={isRightPanelOpen}
                expandedOpen={expandedOpen}
                lyricsOpen={expandedOpen && expandedTab === 'lyrics'}
                onToggleRightPanel={handleToggleRightPanel}
                onToggleLyrics={handleToggleLyrics}
                onToggleExpanded={handleToggleExpanded}
            />
        </div>
    )
}
