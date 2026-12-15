import { useEffect, useState } from 'react'

import type { AddonApi } from '@pulsesync/addon-sdk'
import { useCurrentTrack, useQueue } from '@pulsesync/addon-sdk'

import { getArtistNames, getCoverUrl } from '../utils/music'

interface M3NowPlayingSheetProps {
    api: AddonApi
    isOpen: boolean
    onClose: () => void
}

export function M3NowPlayingSheet({ api, isOpen, onClose }: M3NowPlayingSheetProps) {
    const track = useCurrentTrack()
    const queue = useQueue()
    const [liked, setLiked] = useState(false)

    const albumId = track?.albums?.[0]?.id != null ? String(track.albums[0].id) : undefined
    const primaryArtist = track?.artists?.[0]
    const albumTitle = track?.albums?.[0]?.title || 'Сейчас играет'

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

    const coverUrl = getCoverUrl(track?.coverUri, '600x600')
    const artistNames = getArtistNames(track)

    const nextItems = (() => {
        if (!queue?.items || queue.items.length === 0) return []
        const start = typeof queue.currentIndex === 'number' && queue.currentIndex >= 0 ? queue.currentIndex + 1 : 1
        return queue.items.slice(start, start + 4)
    })()

    return (
        <aside
            className="m3-right-sheet"
            data-open={isOpen ? 'true' : 'false'}
            aria-hidden={!isOpen}
            aria-label="Сейчас играет"
        >
            <div className="m3-sheet-header">
                <button
                    type="button"
                    className="m3-sheet-context"
                    title={albumTitle}
                    onClick={() => {
                        if (albumId) void api.client.navigate(`/album?albumId=${encodeURIComponent(albumId)}`)
                    }}
                >
                    {albumTitle}
                </button>
                <button
                    type="button"
                    className="m3-sheet-close"
                    aria-label="Скрыть панель"
                    title="Скрыть панель"
                    onClick={onClose}
                >
                    ×
                </button>
            </div>

            <div className="m3-sheet-scroll">
                {track ? (
                    <div key={track.id} className="m3-track-fade">
                        <div className="m3-sheet-cover-wrap">
                            {coverUrl ? (
                                <img src={coverUrl} alt={track.title ?? ''} className="m3-sheet-cover" />
                            ) : (
                                <div className="m3-sheet-cover m3-cover-empty">♪</div>
                            )}
                        </div>

                        <div className="m3-sheet-meta-row">
                            <div className="m3-sheet-titles">
                                <button
                                    type="button"
                                    className="m3-sheet-title"
                                    onClick={() => {
                                        if (albumId) void api.client.navigate(`/album?albumId=${encodeURIComponent(albumId)}`)
                                    }}
                                >
                                    {track.title || 'Без названия'}
                                </button>
                                <button
                                    type="button"
                                    className="m3-sheet-artist"
                                    onClick={() => {
                                        if (primaryArtist?.id != null) {
                                            void api.client.navigate(`/artist?artistId=${encodeURIComponent(String(primaryArtist.id))}`)
                                        }
                                    }}
                                >
                                    {artistNames || 'Неизвестный исполнитель'}
                                </button>
                            </div>

                            <button
                                type="button"
                                className={`m3-like-btn ${liked ? 'is-liked' : ''}`}
                                aria-label={liked ? 'Убрать из любимого' : 'В любимое'}
                                title={liked ? 'Убрать из любимого' : 'В любимое'}
                                onClick={() => void handleToggleLike()}
                            >
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                                    {liked ? (
                                        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                                    ) : (
                                        <path d="M16.5 3c-1.74 0-3.41.81-4.5 2.09C10.91 3.81 9.24 3 7.5 3 4.42 3 2 5.42 2 8.5c0 3.78 3.4 6.86 8.55 11.54L12 21.35l1.45-1.32C18.6 15.36 22 12.28 22 8.5 22 5.42 19.58 3 16.5 3zm-4.4 15.55-.1.1-.1-.1C7.14 14.24 4 11.39 4 8.5 4 6.5 5.5 5 7.5 5c1.54 0 3.04.99 3.57 2.36h1.87C13.46 5.99 14.96 5 16.5 5c2 0 3.5 1.5 3.5 3.5 0 2.89-3.14 5.74-7.9 10.05z" />
                                    )}
                                </svg>
                            </button>
                        </div>

                        {primaryArtist?.name && (
                            <section className="m3-tonal-card">
                                <div className="m3-card-label">Об исполнителе</div>
                                <div className="m3-artist-row">
                                    {coverUrl && (
                                        <img src={coverUrl} alt={primaryArtist.name} className="m3-artist-avatar" />
                                    )}
                                    <div className="m3-artist-col">
                                        <div className="m3-artist-name">{primaryArtist.name}</div>
                                        {primaryArtist.id != null && (
                                            <button
                                                type="button"
                                                className="m3-tonal-pill"
                                                onClick={() =>
                                                    void api.client.navigate(`/artist?artistId=${encodeURIComponent(String(primaryArtist.id))}`)
                                                }
                                            >
                                                Открыть профиль
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </section>
                        )}

                        {nextItems.length > 0 && (
                            <section className="m3-tonal-card">
                                <div className="m3-card-label">Далее в очереди</div>
                                <div className="m3-queue-list">
                                    {nextItems.map((item, idx) => {
                                        const itemCover = getCoverUrl(item.coverUri, '100x100')
                                        const itemAlbumId =
                                            item.albums?.[0]?.id != null ? String(item.albums[0].id) : undefined
                                        return (
                                            <button
                                                key={`${item.id}-${idx}`}
                                                type="button"
                                                className="m3-queue-row"
                                                onClick={() =>
                                                    void api.client.playTrackById(
                                                        item.id,
                                                        itemAlbumId ? { albumId: itemAlbumId } : undefined,
                                                    )
                                                }
                                            >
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
                            </section>
                        )}
                    </div>
                ) : (
                    <div className="m3-empty-state">
                        <div className="m3-empty-icon">♪</div>
                        <div className="m3-empty-title">Тишина</div>
                        <div className="m3-empty-sub">Включи любой трек — цвета Material You подстроятся под его обложку.</div>
                    </div>
                )}
            </div>
        </aside>
    )
}
