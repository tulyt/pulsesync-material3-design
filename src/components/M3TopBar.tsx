import { useEffect, useState } from 'react'

import type { AddonApi } from '@pulsesync/addon-sdk'
import { YandexMusicIcon, useRoute } from '@pulsesync/addon-sdk'

interface M3TopBarProps {
    api: AddonApi
    rightPanelOpen: boolean
    onToggleRightPanel: () => void
    onNavigate?: () => void
}

export function M3TopBar({
    api,
    rightPanelOpen,
    onToggleRightPanel,
    onNavigate,
}: M3TopBarProps) {
    const route = useRoute()
    const [query, setQuery] = useState('')
    const [userInitial, setUserInitial] = useState('M')

    useEffect(() => {
        let active = true
        api.user
            .getLogin()
            .then(login => {
                if (active && login && login.trim().length > 0) {
                    setUserInitial(login.trim()[0].toUpperCase())
                }
            })
            .catch(() => {})
        return () => {
            active = false
        }
    }, [api])

    const isHome = route?.pathname === '/' || route?.pathname === '/home' || route?.pathname === '/trends'
    const isCollection = route?.pathname?.startsWith('/collection') ?? false

    // Active navigation item sync for Material 3 Navigation Drawer pill indicator
    useEffect(() => {
        const getNavCandidates = (navbar: Element): HTMLElement[] => {
            const navRect = navbar.getBoundingClientRect()
            return Array.from(navbar.querySelectorAll<HTMLElement>('a, button')).filter(el => {
                const blocked = el.closest('[class*="User"], [class*="Profile"], [class*="Plus"], [class*="Avatar"], [class*="Logo"]')
                if (blocked && navbar.contains(blocked) && blocked !== navbar) {
                    return false
                }
                const rect = el.getBoundingClientRect()
                if (rect.width < 40 || rect.height < 20) return false
                if (navRect.height > 200 && rect.top > navRect.bottom - 88) return false
                return (el.textContent || '').trim().length > 0
            })
        }

        const applyActive = (navbar: Element, target: HTMLElement | null) => {
            navbar.querySelectorAll('[data-m3-active]').forEach(el => {
                if (el !== target) el.removeAttribute('data-m3-active')
            })
            if (target && target.getAttribute('data-m3-active') !== 'true') {
                target.setAttribute('data-m3-active', 'true')
            }
        }

        const syncActiveNav = () => {
            const navbar = document.querySelector('[class*="Navbar_root__"]')
            if (!navbar) return
            const candidates = getNavCandidates(navbar)
            if (candidates.length === 0) return

            const currentPath = (route?.pathname || window.location.pathname || '/').replace(/\/+$/, '') || '/'

            const nativeMatch = candidates.find(el => {
                if (el.getAttribute('aria-current') === 'page') return true
                const useEl = el.querySelector('use')
                const href = useEl?.getAttribute('href') || useEl?.getAttribute('xlink:href') || ''
                if (href.includes('_selected')) return true
                const cls = typeof el.className === 'string' ? el.className : ''
                return /(?:^|_|-)(?:selected|active|isActive)(?:$|_|-)/i.test(cls)
            })
            if (nativeMatch) {
                applyActive(navbar, nativeMatch)
                return
            }

            let bestMatch: HTMLElement | null = null
            let bestScore = 0

            for (const el of candidates) {
                const rawHref = el.getAttribute('href')?.trim()
                if (!rawHref || !rawHref.startsWith('/') || rawHref.startsWith('/#')) continue
                const linkPath = rawHref.split('?')[0].replace(/\/+$/, '') || '/'
                let score = 0
                if (linkPath === currentPath) score = 100 + linkPath.length
                else if (linkPath !== '/' && currentPath.startsWith(`${linkPath}/`)) score = 50 + linkPath.length
                if (score > bestScore) {
                    bestScore = score
                    bestMatch = el
                }
            }

            if (!bestMatch) {
                const matchByText = (keywords: string[]) =>
                    candidates.find(el => {
                        const text = (el.textContent || '').trim().toLowerCase()
                        return keywords.some(k => text.includes(k))
                    }) ?? null

                if (currentPath === '/' || currentPath.startsWith('/vibe')) {
                    bestMatch = matchByText(['моя волна', 'my vibe'])
                } else if (
                    currentPath.startsWith('/home') ||
                    currentPath.startsWith('/trends') ||
                    currentPath.startsWith('/chart') ||
                    currentPath.startsWith('/for-you') ||
                    currentPath.startsWith('/main')
                ) {
                    bestMatch = matchByText(['для вас', 'тренды', 'for you', 'trends'])
                } else if (
                    currentPath.startsWith('/collection') ||
                    currentPath.startsWith('/library') ||
                    currentPath.startsWith('/playlists')
                ) {
                    bestMatch = matchByText(['коллекция', 'collection', 'library'])
                } else if (currentPath.startsWith('/settings')) {
                    bestMatch = matchByText(['настройки', 'settings'])
                }
            }

            if (bestMatch) applyActive(navbar, bestMatch)
        }

        syncActiveNav()
        const t1 = window.setTimeout(syncActiveNav, 120)
        const t2 = window.setTimeout(syncActiveNav, 450)

        const navbar = document.querySelector('[class*="Navbar_root__"]')
        const onNavClick = (event: Event) => {
            if (!navbar) return
            const clicked = (event.target as Element | null)?.closest('a, button') as HTMLElement | null
            if (clicked && getNavCandidates(navbar).includes(clicked)) {
                applyActive(navbar, clicked)
            }
            window.setTimeout(syncActiveNav, 120)
        }
        navbar?.addEventListener('click', onNavClick)

        return () => {
            window.clearTimeout(t1)
            window.clearTimeout(t2)
            navbar?.removeEventListener('click', onNavClick)
        }
    }, [route?.pathname, route?.href])

    const handleSearchSubmit = (event: React.FormEvent) => {
        event.preventDefault()
        onNavigate?.()
        const trimmed = query.trim()
        void api.client.navigate(trimmed ? `/search?text=${encodeURIComponent(trimmed)}` : '/search')
    }

    return (
        <header className="m3-topbar" role="banner">
            <div className="m3-topbar-left">
                <button
                    type="button"
                    className="m3-brand-btn"
                    title="Яндекс Музыка — на главную"
                    aria-label="На главную"
                    onClick={() => {
                        onNavigate?.()
                        void api.client.navigate('/')
                    }}
                >
                    <YandexMusicIcon name="musicLogo" style={{ width: 32, height: 32 }} aria-hidden="true" />
                </button>
                <div className="m3-nav-arrows">
                    <button
                        type="button"
                        className="m3-tonal-icon"
                        aria-label="Назад"
                        title="Назад"
                        onClick={() => window.history.back()}
                    >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M15.41 7.41 14 6l-6 6 6 6 1.41-1.41L10.83 12z" />
                        </svg>
                    </button>
                    <button
                        type="button"
                        className="m3-tonal-icon"
                        aria-label="Вперёд"
                        title="Вперёд"
                        onClick={() => window.history.forward()}
                    >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M10 6 8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z" />
                        </svg>
                    </button>
                </div>
            </div>

            <div className="m3-topbar-center">
                <button
                    type="button"
                    className={`m3-home-pill ${isHome ? 'is-active' : ''}`}
                    aria-label="Главная"
                    title="Главная"
                    onClick={() => {
                        onNavigate?.()
                        void api.client.navigate('/')
                    }}
                >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" />
                    </svg>
                </button>

                <form className="m3-search-bar" onSubmit={handleSearchSubmit}>
                    <button type="submit" className="m3-search-leading" aria-label="Поиск">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z" />
                        </svg>
                    </button>
                    <input
                        type="text"
                        className="m3-search-input"
                        value={query}
                        onChange={e => setQuery(e.target.value)}
                        placeholder="Поиск треков, альбомов, артистов..."
                        aria-label="Поиск"
                    />
                    {query && (
                        <button
                            type="button"
                            className="m3-search-clear"
                            aria-label="Очистить"
                            onClick={() => setQuery('')}
                        >
                            ×
                        </button>
                    )}
                    <button
                        type="button"
                        className={`m3-search-trailing ${isCollection ? 'is-active' : ''}`}
                        title="Коллекция"
                        aria-label="Коллекция"
                        onClick={() => {
                            onNavigate?.()
                            void api.client.navigate('/collection')
                        }}
                    >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M20 2H8c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-2 5h-3v5.5a2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1 2.5-2.5c.57 0 1.08.19 1.5.51V5h4v2zM4 6H2v14c0 1.1.9 2 2 2h14v-2H4V6z" />
                        </svg>
                    </button>
                </form>
            </div>

            <div className="m3-topbar-right">
                <button
                    type="button"
                    className={`m3-tonal-icon ${rightPanelOpen ? 'is-selected' : ''}`}
                    title={rightPanelOpen ? 'Скрыть панель «Сейчас играет»' : 'Открыть панель «Сейчас играет»'}
                    aria-label="Панель «Сейчас играет»"
                    onClick={onToggleRightPanel}
                >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16h-5V5h5v14z" />
                    </svg>
                </button>
                <button
                    type="button"
                    className="m3-avatar-chip"
                    title="Настройки"
                    aria-label="Профиль и настройки"
                    onClick={() => {
                        onNavigate?.()
                        void api.client.navigate('/settings')
                    }}
                >
                    <span>{userInitial}</span>
                </button>
            </div>
        </header>
    )
}
