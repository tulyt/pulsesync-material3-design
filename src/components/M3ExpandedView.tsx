import { useEffect, useRef, useState } from 'react'

import type { AddonApi, NativeLyricsLine } from '@pulsesync/addon-sdk'
import { useCurrentTrack, usePlayer, useQueue } from '@pulsesync/addon-sdk'

import { formatTime, getArtistNames, getCoverUrl, getDurationSec, getProgressSec } from '../utils/music'

export type M3ExpandedTab = 'cover' | 'queue' | 'lyrics'

interface M3ExpandedViewProps {
    api: AddonApi
    isOpen: boolean
    activeTab: M3ExpandedTab
    onTabChange: (tab: M3ExpandedTab) => void
    onClose: () => void
}

export function M3ExpandedView({
    api,
    isOpen,
    activeTab,
    onTabChange,
    onClose,
}: M3ExpandedViewProps) {
    const track = useCurrentTrack()
    const player = usePlayer()
    const queue = useQueue()
    const [lyricLines, setLyricLines] = useState<readonly NativeLyricsLine[]>([])
    const scrollRef = useRef<HTMLDivElement | null>(null)
    const activeLineRef = useRef<HTMLButtonElement | null>(null)

    useEffect(() => {
        if (!isOpen) return
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') onClose()
        }
        window.addEventListener('keydown', onKeyDown)
        return () => window.removeEventListener('keydown', onKeyDown)
    }, [isOpen, onClose])

    useEffect(() => {
        scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
    }, [activeTab])

    useEffect(() => {
        if (!isOpen || activeTab !== 'lyrics') return
        let alive = true
        let unsub: (() => void) | undefined

        try {
            const nativeApi = api.nativeLyrics
            if (nativeApi?.getSnapshot) {
                void nativeApi
                    .getSnapshot()
                    .then(snap => {
                        if (alive && snap?.lines) setLyricLines(snap.lines)
                    })
                    .catch(() => {})
            }
            if (nativeApi?.onChange) {
                unsub = nativeApi.onChange(snap => {
                    if (alive && snap?.lines) setLyricLines(snap.lines)
                })
            }
        } catch {
            // Host may not expose nativeLyrics
        }

        return () => {
            alive = false
            try {
                unsub?.()
            } catch {
                // ignore
            }
        }
    }, [api, isOpen, activeTab, track?.id])

    const albumId = track?.albums?.[0]?.id != null ? String(track.albums[0].id) : undefined
    const albumTitle = track?.albums?.[0]?.title || track?.title || 'Сейчас играет'
    const primaryArtist = track?.artists?.[0]
    const artistNames = getArtistNames(track)
    const coverUrl = getCoverUrl(track?.coverUri, '1000x1000')
    const durationSec = getDurationSec(player, track)
    const progressMs = getProgressSec(player) * 1000

    const nextItems = (() => {
        if (!queue?.items || queue.items.length === 0) return []
        const start = typeof queue.currentIndex === 'number' && queue.currentIndex >= 0 ? queue.currentIndex + 1 : 1
        return queue.items.slice(start, start + 30)
    })()

    const activeLineIndex = (() => {
        if (lyricLines.length === 0) return -1
        let idx = -1
        for (let i = 0; i < lyricLines.length; i++) {
            if (progressMs >= lyricLines[i].startMs) idx = i
            else break
        }
        return idx
    })()

    useEffect(() => {
        if (activeTab === 'lyrics' && isOpen && activeLineRef.current) {
            activeLineRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' })
        }
    }, [activeTab, isOpen, activeLineIndex])

    const handleNavigate = (path: string) => {
        onClose()
        void api.client.navigate(path)
    }

    return (
        <section
            className="m3-expanded-view"
            data-open={isOpen ? 'true' : 'false'}
            aria-hidden={!isOpen}
            aria-label="Развёрнутый плеер Material 3"
        >
            <div className="m3-expanded-header">
                <button
                    type="button"
                    className="m3-expanded-context"
                    title={albumTitle}
                    onClick={() => {
                        if (albumId) handleNavigate(`/album?albumId=${encodeURIComponent(albumId)}`)
                    }}
                >
                    {albumTitle}
                </button>

                {/* Iconic Material 3 Segmented Button */}
                <div className="m3-segmented" role="tablist" aria-label="Режим отображения">
                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === 'cover'}
                        className={`m3-seg-btn ${activeTab === 'cover' ? 'is-selected' : ''}`}
                        onClick={() => onTabChange('cover')}
                    >
                        Обложка
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === 'queue'}
                        className={`m3-seg-btn ${activeTab === 'queue' ? 'is-selected' : ''}`}
                        onClick={() => onTabChange('queue')}
                    >
                        Очередь
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === 'lyrics'}
                        className={`m3-seg-btn ${activeTab === 'lyrics' ? 'is-selected' : ''}`}
                        onClick={() => onTabChange('lyrics')}
                    >
                        Текст
                    </button>
                </div>

                <button
                    type="button"
                    className="m3-tonal-icon"
                    title="Свернуть (Esc)"
                    aria-label="Свернуть"
                    onClick={onClose}
                >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M5 16h3v3h2v-5H5v2zm3-8H5v2h5V5H8v3zm6 11h2v-3h3v-2h-5v5zm2-11V5h-2v5h5V8h-3z" />
                    </svg>
                </button>
            </div>

            <div className="m3-expanded-scroll" ref={scrollRef}>
                {activeTab === 'cover' && (
                    <>
                        <div key={track?.id ?? 'empty'} className="m3-expanded-stage">
                            <div className="m3-expanded-cover-wrap">
                                {coverUrl ? (
                                    <img src={coverUrl} alt={track?.title ?? ''} className="m3-expanded-cover" />
                                ) : (
                                    <div className="m3-expanded-cover m3-cover-empty">♪</div>
                                )}
                            </div>
                        </div>

                        <div className="m3-expanded-cards">
                            <div className="m3-exp-card m3-exp-artist-card">
                                {coverUrl && (
                                    <div
                                        className="m3-exp-artist-bg"
                                        style={{ backgroundImage: `url("${coverUrl}")` }}
                                    />
                                )}
                                <div className="m3-exp-artist-overlay">
                                    <div className="m3-exp-card-title">Об исполнителе</div>
                                    <div className="m3-exp-artist-footer">
                                        <div className="m3-exp-artist-name">
                                            {primaryArtist?.name || artistNames || 'Исполнитель'}
                                        </div>
                                        {primaryArtist?.id != null && (
                                            <button
                                                type="button"
                                                className="m3-tonal-pill"
                                                onClick={() =>
                                                    handleNavigate(`/artist?artistId=${encodeURIComponent(String(primaryArtist.id))}`)
                                                }
                                            >
                                                Открыть профиль
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="m3-exp-card m3-exp-credits-card">
                                <div className="m3-exp-card-head">
                                    <span className="m3-exp-card-title">Сведения</span>
                                    {albumId && (
                                        <button
                                            type="button"
                                            className="m3-text-btn"
                                            onClick={() => handleNavigate(`/album?albumId=${encodeURIComponent(albumId)}`)}
                                        >
                                            Открыть альбом
                                        </button>
                                    )}
                                </div>
                                <div className="m3-credit-rows">
                                    <div className="m3-credit-row">
                                        <div>
                                            <div className="m3-credit-main">{track?.title || 'Нет трека'}</div>
                                            <div className="m3-credit-sub">Трек</div>
                                        </div>
                                        <span className="m3-credit-meta">{formatTime(durationSec)}</span>
                                    </div>
                                    {artistNames && (
                                        <div className="m3-credit-row">
                                            <div>
                                                <div className="m3-credit-main">{artistNames}</div>
                                                <div className="m3-credit-sub">Исполнитель</div>
                                            </div>
                                        </div>
                                    )}
                                    {track?.albums?.[0]?.title && (
                                        <div className="m3-credit-row">
                                            <div>
                                                <div className="m3-credit-main">{track.albums[0].title}</div>
                                                <div className="m3-credit-sub">Альбом</div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </>
                )}

                {activeTab === 'queue' && (
                    <div className="m3-exp-pane">
                        <h2 className="m3-exp-pane-title">Очередь</h2>
                        {track && (
                            <div className="m3-exp-section">
                                <div className="m3-exp-section-label">Сейчас играет</div>
                                <div className="m3-exp-queue-row is-playing">
                                    {coverUrl ? (
                                        <img src={coverUrl} alt="" className="m3-queue-thumb" />
                                    ) : (
                                        <div className="m3-queue-thumb m3-cover-empty">♪</div>
                                    )}
                                    <div className="m3-queue-meta">
                                        <div className="m3-queue-title">{track.title || 'Трек'}</div>
                                        <div className="m3-queue-artist">{artistNames}</div>
                                    </div>
                                    <span className="m3-credit-meta">{formatTime(durationSec)}</span>
                                </div>
                            </div>
                        )}

                        <div className="m3-exp-section">
                            <div className="m3-exp-section-label">Далее</div>
                            {nextItems.length > 0 ? (
                                <div className="m3-exp-queue-list">
                                    {nextItems.map((item, idx) => {
                                        const itemCover = getCoverUrl(item.coverUri, '100x100')
                                        const itemAlbumId =
                                            item.albums?.[0]?.id != null ? String(item.albums[0].id) : undefined
                                        return (
                                            <button
                                                key={`${item.id}-${idx}`}
                                                type="button"
                                                className="m3-exp-queue-row"
                                                onClick={() =>
                                                    void api.client.playTrackById(
                                                        item.id,
                                                        itemAlbumId ? { albumId: itemAlbumId } : undefined,
                                                    )
                                                }
                                            >
                                                <span className="m3-exp-queue-num">{idx + 1}</span>
                                                {itemCover ? (
                                                    <img src={itemCover} alt="" className="m3-queue-thumb" />
                                                ) : (
                                                    <div className="m3-queue-thumb m3-cover-empty">♪</div>
                                                )}
                                                <div className="m3-queue-meta">
                                                    <div className="m3-queue-title">{item.title || 'Трек'}</div>
                                                    <div className="m3-queue-artist">{getArtistNames(item)}</div>
                                                </div>
                                            </button>
                                        )
                                    })}
                                </div>
                            ) : (
                                <div className="m3-empty-sub">Очередь пуста</div>
                            )}
                        </div>
                    </div>
                )}

                {activeTab === 'lyrics' && (
                    <div className="m3-exp-pane m3-lyrics-pane">
                        {lyricLines.length > 0 ? (
                            <div className="m3-lyrics-list">
                                {lyricLines.map((line, index) => {
                                    const isActive = index === activeLineIndex
                                    const isPassed = activeLineIndex >= 0 && index < activeLineIndex
                                    return (
                                        <button
                                            key={`${line.startMs}-${index}`}
                                            ref={isActive ? activeLineRef : null}
                                            type="button"
                                            className={`m3-lyric-line ${isActive ? 'is-active' : ''} ${isPassed ? 'is-passed' : ''}`}
                                            onClick={() => void api.client.setProgress(line.startMs / 1000)}
                                        >
                                            {line.text || '♪'}
                                        </button>
                                    )
                                })}
                            </div>
                        ) : (
                            <div className="m3-lyrics-empty">
                                <div className="m3-empty-title">Текст песни не найден</div>
                                <div className="m3-empty-sub">
                                    Для этого трека нет синхронизированного текста или он ещё загружается.
                                </div>
                                <button
                                    type="button"
                                    className="m3-tonal-pill"
                                    onClick={() => {
                                        onClose()
                                        void api.client.openFullscreenPlayer('lyrics')
                                    }}
                                >
                                    Открыть нативный экран текста
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </section>
    )
}
