'use client';

import React, { useEffect, useState } from 'react';
import { useAppStore } from '@/lib/store/useAppStore';
import { db } from '@/lib/db';
import { Pill, CheckCircle2, Clock, XCircle, BellRing, AlertTriangle } from 'lucide-react';
import confetti from 'canvas-confetti';

export const NotificationSimulator: React.FC = () => {
  const { activeToast, setActiveToast, clearActiveToast, soundEnabled } = useAppStore();
  const [activeMedicine, setActiveMedicine] = useState<any>(null);

  useEffect(() => {
    if (activeToast?.medicineId) {
      db.medicines.get(activeToast.medicineId).then((med) => {
        if (med) setActiveMedicine(med);
      });
    } else {
      setActiveMedicine(null);
    }
  }, [activeToast]);

  // Audio effect generator using Web Audio API (completely offline)
  const playChime = (type: 'success' | 'alert') => {
    if (!soundEnabled || typeof window === 'undefined') return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.connect(gain);
      gain.connect(ctx.destination);

      if (type === 'success') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
        osc.frequency.exponentialRampToValueAtTime(659.25, ctx.currentTime + 0.15); // E5
        osc.frequency.exponentialRampToValueAtTime(783.99, ctx.currentTime + 0.3); // G5
        gain.gain.setValueAtTime(0.3, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.45);
        osc.start();
        osc.stop(ctx.currentTime + 0.45);
      } else {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(440, ctx.currentTime);
        osc.frequency.setValueAtTime(587.33, ctx.currentTime + 0.2);
        gain.gain.setValueAtTime(0.3, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
        osc.start();
        osc.stop(ctx.currentTime + 0.5);
      }
    } catch (e) {
      console.warn('Audio playback not permitted without user interaction', e);
    }
  };

  const handleTaken = async () => {
    if (!activeToast) return;

    // Trigger confetti celebration
    try {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.2 }
      });
    } catch (e) {}

    playChime('success');

    // 1. Log as taken
    const nowIso = new Date().toISOString();
    await db.doseLogs.add({
      medicineId: activeToast.medicineId,
      profileId: activeToast.profileId,
      scheduledTime: activeToast.scheduledTime,
      actionTime: nowIso,
      status: 'taken',
    });

    // 2. Decrement medicine stock
    const med = await db.medicines.get(activeToast.medicineId);
    if (med && med.totalStock > 0) {
      const newStock = Math.max(0, med.totalStock - 1);
      await db.medicines.update(activeToast.medicineId, { totalStock: newStock });

      // Check if low stock threshold reached
      if (newStock <= med.refillThreshold) {
        setTimeout(() => {
          alert(`⚠️ Low Stock Warning: ${med.name} has only ${newStock} ${med.unit} left! Please refill soon.`);
        }, 600);
      }
    }

    clearActiveToast();
  };

  const handleSnooze = async () => {
    if (!activeToast) return;
    playChime('alert');

    // Log snooze
    await db.doseLogs.add({
      medicineId: activeToast.medicineId,
      profileId: activeToast.profileId,
      scheduledTime: activeToast.scheduledTime,
      actionTime: new Date().toISOString(),
      status: 'snoozed',
    });

    alert(`⏰ Reminder snoozed for 10 minutes.`);
    clearActiveToast();
  };

  const handleSkip = async () => {
    if (!activeToast) return;

    await db.doseLogs.add({
      medicineId: activeToast.medicineId,
      profileId: activeToast.profileId,
      scheduledTime: activeToast.scheduledTime,
      actionTime: new Date().toISOString(),
      status: 'skipped',
    });

    clearActiveToast();
  };

  if (!activeToast) return null;

  return (
    <div className="fixed top-14 sm:top-16 left-2.5 right-2.5 z-50 mx-auto animate-bounce-in" style={{ maxWidth: 'min(512px, calc(100vw - 1.25rem))' }}>
      <div className="bg-slate-900/95 border-2 border-emerald-500/50 rounded-2xl p-3 sm:p-4 shadow-2xl shadow-emerald-500/20 backdrop-blur-xl overflow-hidden">
        <div className="flex items-start gap-2.5 sm:gap-3">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/30">
            <BellRing className="w-5 h-5 sm:w-6 sm:h-6 animate-pulse" />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-1">
              <span className="text-[10px] sm:text-xs uppercase tracking-widest text-emerald-400 font-bold flex items-center gap-1 truncate">
                Dose Reminder
              </span>
              <span className="text-[10px] sm:text-xs text-slate-400 font-medium shrink-0">Scheduled: {activeToast.scheduledTime.split(' ')[1] || 'Now'}</span>
            </div>

            <h3 className="text-base sm:text-lg font-bold text-white mt-0.5 truncate">{activeToast.medicineName}</h3>
            <p className="text-xs sm:text-sm text-slate-300 font-medium">Dosage: {activeToast.dosage}</p>
            {activeMedicine?.notes && (
              <p className="text-[11px] sm:text-xs text-slate-400 italic mt-1 bg-slate-800/60 px-2 py-1 rounded-md line-clamp-2">
                "{activeMedicine.notes}"
              </p>
            )}

            {/* Smart Action Buttons */}
            <div className="grid grid-cols-3 gap-1.5 sm:gap-2 mt-3 sm:mt-4">
              <button
                onClick={handleTaken}
                className="flex items-center justify-center gap-1 py-2 px-1.5 sm:px-3 bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-slate-950 font-bold rounded-xl text-[11px] sm:text-sm shadow-lg shadow-emerald-500/30 transition-all"
              >
                <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.5]" />
                Taken
              </button>

              <button
                onClick={handleSnooze}
                className="flex items-center justify-center gap-1 py-2 px-1.5 sm:px-3 bg-amber-500/20 hover:bg-amber-500/30 active:scale-95 text-amber-300 border border-amber-500/40 font-bold rounded-xl text-[11px] sm:text-sm transition-all"
              >
                <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                Snooze
              </button>

              <button
                onClick={handleSkip}
                className="flex items-center justify-center gap-1 py-2 px-1.5 sm:px-3 bg-rose-500/20 hover:bg-rose-500/30 active:scale-95 text-rose-300 border border-rose-500/40 font-bold rounded-xl text-[11px] sm:text-sm transition-all"
              >
                <XCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                Skip
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
