'use client';

import React, { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, seedInitialData } from '@/lib/db';
import { useAppStore } from '@/lib/store/useAppStore';
import { Pill, Flame, Users, WifiOff, Type, Contrast, Volume2, VolumeX } from 'lucide-react';

export const Header: React.FC = () => {
  const { 
    activeProfileId, 
    setActiveProfileId, 
    largeText, 
    toggleLargeText, 
    highContrast, 
    toggleHighContrast,
    soundEnabled,
    toggleSoundEnabled
  } = useAppStore();

  const profiles = useLiveQuery(() => db.profiles.toArray(), []);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    seedInitialData();
  }, []);

  if (!isClient) return null;

  return (
    <header className="sticky top-0 z-40 bg-slate-950/90 backdrop-blur-md border-b border-slate-800/80 px-2.5 sm:px-4 pt-2.5 pb-2.5 pt-safe w-full overflow-x-hidden"
            style={{ paddingTop: 'calc(0.625rem + env(safe-area-inset-top, 0px))' }}>
      <div className="max-w-4xl mx-auto flex items-center justify-between gap-1.5 sm:gap-2 min-w-0 w-full">
        {/* Logo & App Name */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-emerald-500/20 shrink-0">
            <Pill className="w-5 h-5 sm:w-6 sm:h-6 text-slate-950 stroke-[2.5]" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="font-bold text-base sm:text-lg leading-none tracking-tight text-white">
                DoseMate
              </h1>
              <span className="hidden min-[380px]:inline-flex text-[9px] sm:text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-semibold items-center gap-1">
                <WifiOff className="w-2.5 h-2.5" /> Offline
              </span>
            </div>
            <p className="text-[10px] sm:text-xs text-slate-400 hidden md:block">Never Miss a Dose</p>
          </div>
        </div>

        {/* Right Section: Streak & Family Selector & Accessibility */}
        <div className="flex items-center gap-1 sm:gap-2.5 min-w-0 flex-shrink">
          {/* Streak Counter — hidden on very narrow screens */}
          <div className="hidden min-[500px]:flex items-center gap-1 px-2 py-1 bg-amber-500/10 border border-amber-500/20 rounded-full text-amber-400 text-xs font-bold shrink-0">
            <Flame className="w-3.5 h-3.5 fill-amber-400 animate-pulse" />
            <span>5 Days</span>
          </div>

          {/* Profile Switcher Dropdown */}
          <div className="relative flex items-center gap-1 bg-slate-900 border border-slate-800 rounded-xl px-1.5 py-0.5 min-w-0" style={{ maxWidth: 'min(140px, 35vw)' }}>
            <Users className="w-3.5 h-3.5 text-slate-400 shrink-0 hidden xs:block" />
            <select
              value={activeProfileId}
              onChange={(e) => {
                const val = e.target.value;
                setActiveProfileId(val === 'all' ? 'all' : Number(val));
              }}
              className="bg-transparent text-xs font-medium text-slate-200 focus:outline-none py-1 cursor-pointer truncate w-full min-w-0"
              style={{ minHeight: 'unset' }}
            >
              <option value="all" className="bg-slate-900 text-white">All Members</option>
              {profiles?.map((p) => (
                <option key={p.id} value={p.id} className="bg-slate-900 text-white">
                  {p.name} ({p.relation})
                </option>
              ))}
            </select>
          </div>

          {/* Accessibility Quick Toggles */}
          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={toggleLargeText}
              title={largeText ? "Normal Text Size" : "Large Text Mode"}
              className={`p-1.5 sm:p-2 rounded-xl border transition-all ${
                largeText 
                  ? 'bg-cyan-500/20 border-cyan-500/40 text-cyan-300' 
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
              }`}
              style={{ minHeight: 'unset', minWidth: 'unset' }}
            >
              <Type className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>
            <button
              onClick={toggleHighContrast}
              title={highContrast ? "Normal Contrast" : "High Contrast Mode"}
              className={`p-1.5 sm:p-2 rounded-xl border transition-all ${
                highContrast 
                  ? 'bg-amber-500/20 border-amber-500/40 text-amber-300' 
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
              }`}
              style={{ minHeight: 'unset', minWidth: 'unset' }}
            >
              <Contrast className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>
            <button
              onClick={toggleSoundEnabled}
              title={soundEnabled ? "Mute Reminders" : "Enable Sound Reminders"}
              className={`p-1.5 sm:p-2 rounded-xl border transition-all ${
                soundEnabled 
                  ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300' 
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
              }`}
              style={{ minHeight: 'unset', minWidth: 'unset' }}
            >
              {soundEnabled ? <Volume2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> : <VolumeX className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-500" />}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
