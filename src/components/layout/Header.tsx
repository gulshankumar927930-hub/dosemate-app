'use me';
'use client';

import React, { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, seedInitialData } from '@/lib/db';
import { useAppStore } from '@/lib/store/useAppStore';
import { Pill, Flame, Users, WifiOff, Type, Contrast, Plus, Volume2, VolumeX } from 'lucide-react';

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

  const currentProfile = profiles?.find((p) => p.id === activeProfileId);

  return (
    <header className="sticky top-0 z-40 bg-slate-950/80 backdrop-blur-md border-b border-slate-800/80 px-4 py-3">
      <div className="max-w-4xl mx-auto flex items-center justify-between gap-2">
        {/* Logo & App Name */}
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <Pill className="w-6 h-6 text-slate-950 stroke-[2.5]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-bold text-lg leading-none tracking-tight text-white flex items-center gap-1.5">
                DoseMate
              </h1>
              <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-semibold flex items-center gap-1">
                <WifiOff className="w-2.5 h-2.5" /> Offline-First
              </span>
            </div>
            <p className="text-xs text-slate-400 hidden sm:block">Never Miss a Dose</p>
          </div>
        </div>

        {/* Right Section: Streak & Family Selector & Accessibility */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Streak Counter */}
          <div className="hidden xs:flex items-center gap-1.5 px-3 py-1.5 bg-amber-500/10 border border-amber-500/20 rounded-full text-amber-400 text-xs font-bold shadow-sm">
            <Flame className="w-4 h-4 fill-amber-400 animate-pulse" />
            <span>5 Days</span>
          </div>

          {/* Profile Switcher Dropdown */}
          <div className="relative flex items-center gap-1 bg-slate-900 border border-slate-800 rounded-xl p-1">
            <Users className="w-4 h-4 text-slate-400 ml-1.5 hidden xxs:block" />
            <select
              value={activeProfileId}
              onChange={(e) => {
                const val = e.target.value;
                setActiveProfileId(val === 'all' ? 'all' : Number(val));
              }}
              className="bg-transparent text-xs sm:text-sm font-medium text-slate-200 focus:outline-none pr-1 py-1 cursor-pointer"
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
          <div className="flex items-center gap-1">
            <button
              onClick={toggleLargeText}
              title={largeText ? "Normal Text Size" : "Large Text Mode (Elderly Friendly)"}
              className={`p-2 rounded-xl border transition-all ${
                largeText 
                  ? 'bg-cyan-500/20 border-cyan-500/40 text-cyan-300' 
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              <Type className="w-4 h-4" />
            </button>
            <button
              onClick={toggleHighContrast}
              title={highContrast ? "Normal Contrast" : "High Contrast Mode"}
              className={`p-2 rounded-xl border transition-all ${
                highContrast 
                  ? 'bg-amber-500/20 border-amber-500/40 text-amber-300' 
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              <Contrast className="w-4 h-4" />
            </button>
            <button
              onClick={toggleSoundEnabled}
              title={soundEnabled ? "Mute Reminders" : "Enable Sound Reminders"}
              className={`p-2 rounded-xl border transition-all ${
                soundEnabled 
                  ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300' 
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
