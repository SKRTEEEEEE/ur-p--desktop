/**
 * App Store
 *
 * Global state for current app navigation (ur-p, agent666, cli-proxy-api)
 */

import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import type { AppId } from '@/types/app'

interface AppStore {
  currentApp: AppId
  setCurrentApp: (app: AppId) => void
}

export const useAppStore = create<AppStore>()(
  devtools(
    set => ({
      currentApp: 'agent666', // Changed default to agent666 for testing
      setCurrentApp: app =>
        set({ currentApp: app }, undefined, 'setCurrentApp'),
    }),
    {
      name: 'app-store',
    }
  )
)
