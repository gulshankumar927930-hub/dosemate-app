import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface ToastNotification {
  id: string;
  medicineId: number;
  profileId: number;
  medicineName: string;
  dosage: string;
  scheduledTime: string;
  type?: string;
}

interface AppState {
  activeProfileId: number | 'all';
  theme: 'dark' | 'light' | 'system';
  largeText: boolean;
  highContrast: boolean;
  soundEnabled: boolean;
  activeToast: ToastNotification | null;
  
  // Actions
  setActiveProfileId: (id: number | 'all') => void;
  setTheme: (theme: 'dark' | 'light' | 'system') => void;
  toggleLargeText: () => void;
  toggleHighContrast: () => void;
  toggleSoundEnabled: () => void;
  setActiveToast: (toast: ToastNotification | null) => void;
  clearActiveToast: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      activeProfileId: 1, // Default to profile 1
      theme: 'dark', // Dark-mode first
      largeText: false,
      highContrast: false,
      soundEnabled: true,
      activeToast: null,

      setActiveProfileId: (id) => set({ activeProfileId: id }),
      setTheme: (theme) => set({ theme }),
      toggleLargeText: () => set((state) => ({ largeText: !state.largeText })),
      toggleHighContrast: () => set((state) => ({ highContrast: !state.highContrast })),
      toggleSoundEnabled: () => set((state) => ({ soundEnabled: !state.soundEnabled })),
      setActiveToast: (toast) => set({ activeToast: toast }),
      clearActiveToast: () => set({ activeToast: null }),
    }),
    {
      name: 'dosemate-settings-storage',
      partialize: (state) => ({
        activeProfileId: state.activeProfileId,
        theme: state.theme,
        largeText: state.largeText,
        highContrast: state.highContrast,
        soundEnabled: state.soundEnabled,
      }),
    }
  )
);
