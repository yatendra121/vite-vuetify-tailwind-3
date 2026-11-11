import { mdiMonitor, mdiWeatherNight, mdiWeatherSunny } from '@mdi/js'
import type { ThemeMode } from '@/config/customizer'

export const MODE_OPTIONS: { value: ThemeMode; title: string; icon: string }[] =
    [
        { value: 'light', title: 'Light', icon: mdiWeatherSunny },
        { value: 'dark', title: 'Dark', icon: mdiWeatherNight },
        { value: 'system', title: 'System', icon: mdiMonitor }
    ]
