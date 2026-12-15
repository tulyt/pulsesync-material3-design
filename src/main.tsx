import { defineAddon, logger } from '@pulsesync/addon-sdk'

import addonConfig from '../addon.config.mjs'
import { M3Shell } from './components/M3Shell'
import { settings } from './settings'
import './styles/material3.css'
import { applyM3Theme, clearM3Theme } from './theme/m3Colors'

export default defineAddon({
    id: addonConfig.id,
    name: addonConfig.name,
    settings,
    mounts: [
        {
            target: () => document.body,
            component: M3Shell,
        },
    ],
    start(api) {
        applyM3Theme(settings.store)

        const unsubscribe = api.settings.onChange(() => {
            applyM3Theme(settings.store)
        })

        api.onCleanup(() => {
            unsubscribe()
            clearM3Theme()
        })

        logger.info('[Material 3 Design] Оболочка Material You запущена')
    },
})
