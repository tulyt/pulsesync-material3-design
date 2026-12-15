import { useEffect, useRef, useState } from 'react'

import type { AddonApi } from '@pulsesync/addon-sdk'
import { useCurrentTrack, usePlayer } from '@pulsesync/addon-sdk'

import { formatTime, getArtistNames, getCoverUrl, getDurationSec, getProgressSec } from '../utils/music'

interface M3BottomPlayerProps {
    api: AddonApi
    rightPanelOpen: boolean
    expandedOpen: boolean
    lyricsOpen: boolean
    onToggleRightPanel: () => void
    onToggleLyrics: () => void
    onToggleExpanded: () => void
}

export function M3BottomPlayer({
    api,
    rightPanelOpen,
    expandedOpen,
    lyricsOpen,
    onToggleRightPanel,
    onToggleLyrics,
    onToggleExpanded,
}: M3BottomPlayerProps) {
    const player = usePlayer()
    const track = useCurrentTrack()

    const [liked, setLiked] = useState(false)
    const [seekingValue, setSeekingValue] = useState<number | null>(null)
    const [localVolume, setLocalVolume] = useState<number | null>(null)
    const lastNonZeroVolumeRef = useRef(0.75)

    const isPlaying = Boolean(player?.isPlaying)
    const shuffle = Boolean(player?.shuffle)
    const repeatMode = player?.repeatMode ?? 'none'
    const albumId = track?.albums?.[0]?.id != null ? String(track.albums[0].id) : undefined
    const primaryArtist = track?.artists?.[0]

    const progressSec = getProgressSec(player)
    const durationSec = getDurationSec(player, track)
    const displayProgress = seekingValue ?? progressSec
    const progressPct = durationSec > 0 ? Math.max(0, Math.min(100, (displayProgress / durationSec) * 100)) : 0

    const rawVolume = typeof player?.volume === 'number' ? player.volume : 1
    const effectiveVolume = localVolume ?? rawVolume
    const volumePct = Math.max(0, Math.min(100, effectiveVolume * 100))

    useEffect(() => {
        if (effectiveVolume > 0.01) lastNonZeroVolumeRef.current = effectiveVolume
    }, [effectiveVolume])

    useEffect(() => {
        if (!track?.id) {
            setLiked(false)
            return
        }
        let active = true
        api.client
            .isTrackLiked(track.id, albumId)
            .then(value => {
                if (active) setLiked(Boolean(value))
            })
            .catch(() => {})
        return () => {
            active = false
        }
    }, [api, track?.id, albumId])

    const handleToggleLike = async () => {
        if (!track?.id) return
        try {
            if (liked) {
                await api.client.unlikeTrack(track.id, albumId ? { albumId } : undefined)
                setLiked(false)
            } else {
                await api.client.likeTrack(track.id, albumId ? { albumId } : undefined)
                setLiked(true)
            }
        } catch {
            // ignore
        }
    }

    const handleCycleRepeat = () => {
        const nextMode = repeatMode === 'none' ? 'all' : repeatMode === 'all' ? 'one' : 'none'
        void api.client.setRepeatMode(nextMode)
    }

    const handleSeekCommit = (value: number) => {
        setSeekingValue(null)
        void api.client.setProgress(value)
    }

    const handleVolumeChange = (value: number) => {
        setLocalVolume(value)
        void api.client.setVolume(value)
    }

    const handleToggleMute = () => {
        if (effectiveVolume > 0.01) {
            lastNonZeroVolumeRef.current = effectiveVolume
            handleVolumeChange(0)
        } else {
            handleVolumeChange(lastNonZeroVolumeRef.current || 0.7)
        }
        window.setTimeout(() => setLocalVolume(null), 200)
    }

    const coverUrl = getCoverUrl(track?.coverUri, '200x200')
    const artistNames = getArtistNames(track)

    return (
        <footer className="m3-player-bar" role="contentinfo" aria-label="Плеер Material 3">
            {/* LEFT: Cover + Track Info + Heart */}
            <div className="m3-player-left">
                {track ? (
                    <div key={track.id} className="m3-player-track-wrap">
                        <button
                            type="button"
                            className="m3-player-cover-btn"
                            title={rightPanelOpen ? 'Скрыть «Сейчас играет»' : 'Открыть «Сейчас играет»'}
                            onClick={onToggleRightPanel}
                        >
                            {coverUrl ? (
                                <img src={coverUrl} alt={track.title ?? ''} className="m3-player-cover" />
                            ) : (
                                <div className="m3-player-cover m3-cover-empty">♪</div>
                            )}
                        </button>
                        <div className="m3-player-meta">
                            <button
                                type="button"
                                className="m3-player-title"
                                title={track.title || ''}
                                onClick={() => {
                                    if (albumId) void api.client.navigate(`/album?albumId=${encodeURIComponent(albumId)}`)
                                }}
                            >
                                {track.title || 'Без названия'}
                            </button>
                            <button
                                type="button"
                                className="m3-player-artist"
                                title={artistNames}
                                onClick={() => {
                                    if (primaryArtist?.id != null) {
                                        void api.client.navigate(`/artist?artistId=${encodeURIComponent(String(primaryArtist.id))}`)
                                    }
                                }}
                            >
                                {artistNames}
                            </button>
                        </div>
                        <button
                            type="button"
                            className={`m3-like-btn m3-like-btn-sm ${liked ? 'is-liked' : ''}`}
                            aria-label={liked ? 'Убрать из любимого' : 'В любимое'}
                            title={liked ? 'Убрать из любимого' : 'В любимое'}
                            onClick={() => void handleToggleLike()}
                        >
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                                {liked ? (
                                    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                                ) : (
                                    <path d="M16.5 3c-1.74 0-3.41.81-4.5 2.09C10.91 3.81 9.24 3 7.5 3 4.42 3 2 5.42 2 8.5c0 3.78 3.4 6.86 8.55 11.54L12 21.35l1.45-1.32C18.6 15.36 22 12.28 22 8.5 22 5.42 19.58 3 16.5 3zm-4.4 15.55-.1.1-.1-.1C7.14 14.24 4 11.39 4 8.5 4 6.5 5.5 5 7.5 5c1.54 0 3.04.99 3.57 2.36h1.87C13.46 5.99 14.96 5 16.5 5c2 0 3.5 1.5 3.5 3.5 0 2.89-3.14 5.74-7.9 10.05z" />
                                )}
                            </svg>
                        </button>
                    </div>
                ) : (
                    <div className="m3-player-idle">Выбери трек — Material You подстроит цвета</div>
                )}
            </div>

            {/* CENTER: Expressive M3 Controls + Thick Pill Slider */}
            <div className="m3-player-center">
                <div className="m3-controls-row">
                    <button
                        type="button"
                        className={`m3-ctrl-btn ${shuffle ? 'is-active' : ''}`}
                        aria-label="Перемешать"
                        title="Перемешать"
                        onClick={() => void api.client.toggleShuffle()}
                    >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M10.59 9.17 5.41 4 4 5.41l5.17 5.17 1.42-1.41zM14.5 4l2.04 2.04L4 18.59 5.41 20 17.96 7.46 20 9.5V4h-5.5zm.33 9.41-1.41 1.41 3.13 3.13L14.5 20H20v-5.5l-2.04 2.04-3.13-3.13z" />
                        </svg>
                    </button>

                    <button
                        type="button"
                        className="m3-ctrl-btn"
                        aria-label="Предыдущий трек"
                        title="Предыдущий трек"
                        onClick={() => void api.client.previous()}
                    >
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M6 6h2v12H6zm3.5 6 8.5 6V6z" />
                        </svg>
                    </button>

                    {/* Iconic M3 Expressive Morphing FAB (Circle -> Squircle when playing) */}
                    <button
                        type="button"
                        className={`m3-play-fab ${isPlaying ? 'is-playing' : ''}`}
                        aria-label={isPlaying ? 'Пауза' : 'Воспроизвести'}
                        title={isPlaying ? 'Пауза' : 'Воспроизвести'}
                        onClick={() => void api.client.togglePlayPause()}
                    >
                        {isPlaying ? (
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
                            </svg>
                        ) : (
                            <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" style={{ marginLeft: '2px' }}>
                                <path d="M8 5v14l11-7z" />
                            </svg>
                        )}
                    </button>

                    <button
                        type="button"
                        className="m3-ctrl-btn"
                        aria-label="Следующий трек"
                        title="Следующий трек"
                        onClick={() => void api.client.next()}
                    >
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                            <path d="m6 18 8.5-6L6 6v12zM16 6v12h2V6h-2z" />
                        </svg>
                    </button>

                    <button
                        type="button"
                        className={`m3-ctrl-btn ${repeatMode !== 'none' ? 'is-active' : ''}`}
                        aria-label="Повтор"
                        title={repeatMode === 'one' ? 'Повтор трека' : repeatMode === 'all' ? 'Повтор очереди' : 'Повтор выкл'}
                        onClick={handleCycleRepeat}
                    >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z" />
                        </svg>
                        {repeatMode === 'one' && <span className="m3-repeat-one">1</span>}
                    </button>
                </div>

                <div className="m3-progress-row">
                    <span className="m3-time">{formatTime(displayProgress)}</span>
                    <div className="m3-slider-wrap" style={{ '--m3-pct': `${progressPct}%` } as React.CSSProperties}>
                        <div className="m3-slider-track">
                            <div className="m3-slider-active" />
                        </div>
                        <input
                            type="range"
                            className="m3-slider-input"
                            min={0}
                            max={Math.max(durationSec, 1)}
                            step={0.5}
                            value={Math.min(displayProgress, Math.max(durationSec, 1))}
                            aria-label="Перемотка трека"
                            onChange={e => setSeekingValue(Number(e.target.value))}
                            onMouseUp={e => handleSeekCommit(Number((e.target as HTMLInputElement).value))}
                            onTouchEnd={e => handleSeekCommit(Number((e.target as HTMLInputElement).value))}
                            onKeyUp={e => handleSeekCommit(Number((e.target as HTMLInputElement).value))}
                        />
                    </div>
                    <span className="m3-time">{formatTime(durationSec)}</span>
                </div>
            </div>

            {/* RIGHT: Sheet, Lyrics, Volume, Expand */}
            <div className="m3-player-right">
                <button
                    type="button"
                    className={`m3-ctrl-btn ${rightPanelOpen ? 'is-active' : ''}`}
                    title="Панель «Сейчас играет»"
                    aria-label="Панель «Сейчас играет»"
                    onClick={onToggleRightPanel}
                >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16h-5V5h5v14z" />
                    </svg>
                </button>

                <button
                    type="button"
                    className={`m3-ctrl-btn ${lyricsOpen ? 'is-active' : ''}`}
                    title="Текст песни"
                    aria-label="Текст песни"
                    onClick={onToggleLyrics}
                >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.91-3c-.49 0-.9.36-.98.85C16.52 14.2 14.47 16 12 16s-4.52-1.8-4.93-4.15a.998.998 0 0 0-.98-.85c-.61 0-1.09.54-1 1.14.49 3 2.89 5.35 5.91 5.78V20c0 .55.45 1 1 1s1-.45 1-1v-2.08c3.02-.43 5.42-2.78 5.91-5.78.1-.6-.39-1.14-1-1.14z" />
                    </svg>
                </button>

                <div className="m3-volume-group">
                    <button
                        type="button"
                        className="m3-ctrl-btn"
                        aria-label="Громкость"
                        title="Громкость"
                        onClick={handleToggleMute}
                    >
                        {effectiveVolume <= 0.01 ? (
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M16.5 12A4.5 4.5 0 0 0 14 7.97v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51A8.796 8.796 0 0 0 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3 3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06a8.99 8.99 0 0 0 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4 9.91 6.09 12 8.18V4z" />
                            </svg>
                        ) : (
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 7.97v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z" />
                            </svg>
                        )}
                    </button>
                    <div className="m3-slider-wrap m3-volume-slider" style={{ '--m3-pct': `${volumePct}%` } as React.CSSProperties}>
                        <div className="m3-slider-track">
                            <div className="m3-slider-active" />
                        </div>
                        <input
                            type="range"
                            className="m3-slider-input"
                            min={0}
                            max={1}
                            step={0.02}
                            value={effectiveVolume}
                            aria-label="Громкость"
                            onChange={e => handleVolumeChange(Number(e.target.value))}
                            onMouseUp={() => setLocalVolume(null)}
                            onTouchEnd={() => setLocalVolume(null)}
                        />
                    </div>
                </div>

                <button
                    type="button"
                    className={`m3-ctrl-btn ${expandedOpen ? 'is-active' : ''}`}
                    title={expandedOpen ? 'Свернуть (Esc)' : 'Развернуть трек'}
                    aria-label={expandedOpen ? 'Свернуть трек' : 'Развернуть трек'}
                    onClick={onToggleExpanded}
                >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z" />
                    </svg>
                </button>
            </div>
        </footer>
    )
}
