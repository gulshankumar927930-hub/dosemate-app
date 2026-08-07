'use client';

import React, { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import { useAppStore } from '@/lib/store/useAppStore';
import { 
  CheckCircle2, 
  Clock, 
  XCircle, 
  AlertTriangle, 
  Flame, 
  Award, 
  Bell, 
  Pill, 
  Plus, 
  Sparkles,
  ArrowRight,
  TrendingUp
} from 'lucide-react';
import Link from 'next/link';
import { AddEditMedicineModal } from '@/components/medicines/AddEditMedicineModal';
import confetti from 'canvas-confetti';

export default function HomePage() {
  const { activeProfileId, setActiveToast } = useAppStore();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Queries
  const profiles = useLiveQuery(() => db.profiles.toArray(), []);
  const medicines = useLiveQuery(async () => {
    if (activeProfileId === 'all') {
      return db.medicines.toArray();
    }
    return db.medicines.where({ profileId: activeProfileId }).toArray();
  }, [activeProfileId]);

  const schedules = useLiveQuery(() => db.schedules.toArray(), []);
  
  const todayStr = new Date().toISOString().split('T')[0];
  const doseLogsToday = useLiveQuery(async () => {
    const logs = await db.doseLogs.toArray();
    return logs.filter(l => l.scheduledTime.startsWith(todayStr));
  }, [todayStr]);

  // Derived state: calculate doses for today
  const activeProfile = profiles?.find((p) => p.id === activeProfileId);

  // Build today's schedule items
  const todayScheduleItems: any[] = [];
  if (medicines && schedules) {
    medicines.forEach((med) => {
      const sch = schedules.find((s) => s.medicineId === med.id && s.active);
      if (sch) {
        sch.times.forEach((t) => {
          const scheduledIso = `${todayStr} ${t}`;
          const log = doseLogsToday?.find(
            (l) => l.medicineId === med.id && l.scheduledTime === scheduledIso
          );
          todayScheduleItems.push({
            medicine: med,
            scheduleTime: t,
            scheduledIso,
            status: log ? log.status : 'pending',
            logId: log?.id,
          });
        });
      }
    });
  }

  // Sort schedule by time
  todayScheduleItems.sort((a, b) => a.scheduleTime.localeCompare(b.scheduleTime));

  const takenCount = todayScheduleItems.filter(i => i.status === 'taken').length;
  const skippedCount = todayScheduleItems.filter(i => i.status === 'skipped').length;
  const pendingCount = todayScheduleItems.filter(i => i.status === 'pending').length;
  const totalCount = todayScheduleItems.length;
  const percentage = totalCount > 0 ? Math.round((takenCount / totalCount) * 100) : 100;

  // Next upcoming dose
  const nowTime = new Date().toTimeString().slice(0, 5);
  const nextDose = todayScheduleItems.find(i => i.status === 'pending' && i.scheduleTime >= nowTime) ||
                   todayScheduleItems.find(i => i.status === 'pending');

  // Low stock medicines
  const lowStockMeds = medicines?.filter(m => m.totalStock <= m.refillThreshold) || [];

  const handleQuickMarkTaken = async (item: any) => {
    try {
      confetti({ particleCount: 40, spread: 50, origin: { y: 0.3 } });
    } catch(e) {}

    await db.doseLogs.add({
      medicineId: item.medicine.id,
      profileId: item.medicine.profileId,
      scheduledTime: item.scheduledIso,
      actionTime: new Date().toISOString(),
      status: 'taken',
    });

    if (item.medicine.totalStock > 0) {
      await db.medicines.update(item.medicine.id, {
        totalStock: item.medicine.totalStock - 1
      });
    }
  };

  const handleQuickSkip = async (item: any) => {
    await db.doseLogs.add({
      medicineId: item.medicine.id,
      profileId: item.medicine.profileId,
      scheduledTime: item.scheduledIso,
      actionTime: new Date().toISOString(),
      status: 'skipped',
    });
  };

  const triggerTestNotification = () => {
    const sampleMed = medicines?.[0] || {
      id: 999,
      name: 'Metformin',
      dosage: '1 tablet',
    };
    setActiveToast({
      id: Date.now().toString(),
      medicineId: sampleMed.id || 1,
      profileId: activeProfileId === 'all' ? 1 : activeProfileId,
      medicineName: sampleMed.name,
      dosage: sampleMed.dosage || '1 pill',
      scheduledTime: `${todayStr} ${nowTime}`,
    });
  };

  return (
    <div className="space-y-5">
      {/* Welcome Banner */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight truncate">
            Hello, {activeProfile ? activeProfile.name : 'Everyone'} 👋
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })} — Here is your medication overview.
          </p>
        </div>
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center gap-1.5 px-3.5 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold rounded-2xl text-xs sm:text-sm shadow-lg shadow-emerald-500/20 active:scale-95 transition-all shrink-0"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span className="hidden min-[360px]:inline">Add Medicine</span>
          <span className="min-[360px]:hidden">Add</span>
        </button>
      </div>

      {/* Demo Alarm Tester Button */}
      <div className="bg-gradient-to-r from-cyan-950/60 via-slate-900 to-emerald-950/60 border border-cyan-500/30 rounded-2xl p-3 flex items-center justify-between gap-3 shadow-md">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center shrink-0">
            <Bell className="w-4 h-4 animate-bounce" />
          </div>
          <div>
            <p className="text-xs font-bold text-cyan-200">Interactive Notification Simulator</p>
            <p className="text-[11px] text-slate-400">Test how local reminders show inline Taken/Snooze/Skip buttons</p>
          </div>
        </div>
        <button
          onClick={triggerTestNotification}
          className="px-3 py-1.5 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 rounded-xl text-xs font-bold shrink-0 transition-all active:scale-95"
        >
          🔔 Trigger Alarm
        </button>
      </div>

      {/* Daily Progress & Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {/* Progress Card */}
        <div className="sm:col-span-2 bg-slate-900/90 border border-slate-800 rounded-3xl p-4 sm:p-5 relative overflow-hidden shadow-xl">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs uppercase tracking-wider text-slate-400 font-bold flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-emerald-400" /> Today's Adherence
            </span>
            <span className="text-sm font-extrabold text-emerald-400">{percentage}% Taken</span>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-slate-950 h-3.5 rounded-full overflow-hidden p-0.5 border border-slate-800 mb-4">
            <div
              className="bg-gradient-to-r from-emerald-500 to-cyan-400 h-full rounded-full transition-all duration-500 shadow-sm"
              style={{ width: `${percentage}%` }}
            />
          </div>

          {/* PRD Specified Format: Taken / Remaining / Missed */}
          <div className="grid grid-cols-3 gap-2 text-center pt-1 border-t border-slate-800/80">
            <div className="bg-slate-950/60 p-2 rounded-2xl border border-slate-800/60">
              <p className="text-lg font-black text-emerald-400 flex items-center justify-center gap-1">
                <CheckCircle2 className="w-4 h-4" /> {takenCount}
              </p>
              <p className="text-[11px] font-semibold text-slate-400">✓ Taken</p>
            </div>
            <div className="bg-slate-950/60 p-2 rounded-2xl border border-slate-800/60">
              <p className="text-lg font-black text-cyan-400 flex items-center justify-center gap-1">
                <Clock className="w-4 h-4" /> {pendingCount}
              </p>
              <p className="text-[11px] font-semibold text-slate-400">○ Remaining</p>
            </div>
            <div className="bg-slate-950/60 p-2 rounded-2xl border border-slate-800/60">
              <p className="text-lg font-black text-rose-400 flex items-center justify-center gap-1">
                <XCircle className="w-4 h-4" /> {skippedCount}
              </p>
              <p className="text-[11px] font-semibold text-slate-400">✗ Missed/Skipped</p>
            </div>
          </div>
        </div>

        {/* Next Upcoming Reminder Card */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-4 sm:p-5 flex flex-col justify-between shadow-xl">
          <div>
            <span className="text-xs uppercase tracking-wider text-cyan-400 font-bold flex items-center gap-1.5">
              <Clock className="w-4 h-4" /> Next Reminder
            </span>
            {nextDose ? (
              <div className="mt-3">
                <p className="text-2xl font-black text-white leading-none">{nextDose.scheduleTime}</p>
                <p className="text-sm font-bold text-slate-200 mt-1">{nextDose.medicine.name}</p>
                <p className="text-xs text-slate-400">{nextDose.medicine.dosage} • {nextDose.medicine.type}</p>
              </div>
            ) : (
              <div className="mt-3 text-center py-2">
                <p className="text-sm text-emerald-400 font-bold">All Doses Complete!</p>
                <p className="text-xs text-slate-400">No remaining medicine for today.</p>
              </div>
            )}
          </div>
          {nextDose && (
            <button
              onClick={() => handleQuickMarkTaken(nextDose)}
              className="mt-4 w-full py-2 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 rounded-xl text-xs font-bold transition-all active:scale-95 flex items-center justify-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" /> Quick Mark Taken
            </button>
          )}
        </div>
      </div>

      {/* Low Stock Alert Banners (if any) */}
      {lowStockMeds.length > 0 && (
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 shadow-lg space-y-2">
          <div className="flex items-center gap-2 text-amber-400 font-bold text-xs uppercase tracking-wider">
            <AlertTriangle className="w-4 h-4 animate-bounce" /> Low Stock & Refill Alert
          </div>
          <div className="space-y-1.5">
            {lowStockMeds.map((med) => (
              <div key={med.id} className="flex items-center justify-between bg-slate-900/80 p-2.5 rounded-xl text-xs">
                <div>
                  <span className="font-bold text-slate-200">{med.name}</span>
                  <span className="text-amber-400 ml-2 font-medium">Only {med.totalStock} {med.unit} remaining!</span>
                </div>
                <Link
                  href="/medicines"
                  className="px-3 py-1 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 rounded-lg font-bold text-[11px]"
                >
                  Refill Now
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Today's Medication Schedule Timeline */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-4 sm:p-5 shadow-xl space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
          <h3 className="font-bold text-base text-white flex items-center gap-2">
            <Pill className="w-5 h-5 text-emerald-400" /> Today's Doses ({todayScheduleItems.length})
          </h3>
          <Link href="/calendar" className="text-xs text-emerald-400 font-bold hover:underline flex items-center gap-1">
            View Calendar <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {todayScheduleItems.length === 0 ? (
          <div className="text-center py-8 text-slate-400 space-y-2">
            <Pill className="w-10 h-10 mx-auto text-slate-600 stroke-1" />
            <p className="text-sm font-medium">No medicines scheduled for today.</p>
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="text-xs text-emerald-400 font-bold hover:underline"
            >
              + Add a new medicine
            </button>
          </div>
        ) : (
          <div className="space-y-2.5">
            {todayScheduleItems.map((item, idx) => {
              const isTaken = item.status === 'taken';
              const isSkipped = item.status === 'skipped';

              return (
                <div
                  key={idx}
                  className={`flex flex-wrap items-center justify-between gap-2 p-3.5 rounded-2xl border transition-all ${
                    isTaken
                      ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-300'
                      : isSkipped
                      ? 'bg-rose-950/20 border-rose-500/20 text-slate-400 opacity-60'
                      : 'bg-slate-950 border-slate-800 text-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-black text-[11px] shrink-0 border ${
                      isTaken 
                        ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40' 
                        : 'bg-slate-900 text-cyan-400 border-slate-800'
                    }`}>
                      {item.scheduleTime}
                    </div>

                    <div className="min-w-0">
                      <h4 className="font-bold text-sm text-white flex items-center gap-2 flex-wrap">
                        <span className="truncate">{item.medicine.name}</span>
                        {item.medicine.brand && (
                          <span className="text-[10px] text-slate-400 font-normal">({item.medicine.brand})</span>
                        )}
                      </h4>
                      <p className="text-xs text-slate-400">
                        Dosage: <span className="text-slate-200 font-medium">{item.medicine.dosage}</span> • {item.medicine.type}
                      </p>
                      {item.medicine.isCourse && (
                        <span className="inline-block text-[10px] bg-cyan-500/10 text-cyan-400 px-2 py-0.5 rounded-md font-semibold mt-1">
                          Course Active
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 shrink-0 ml-auto">
                    {isTaken ? (
                      <span className="px-3 py-1 bg-emerald-500/20 text-emerald-400 font-bold text-xs rounded-xl flex items-center gap-1 border border-emerald-500/30">
                        <CheckCircle2 className="w-4 h-4" /> Taken
                      </span>
                    ) : isSkipped ? (
                      <span className="px-3 py-1 bg-rose-500/20 text-rose-400 font-bold text-xs rounded-xl flex items-center gap-1 border border-rose-500/30">
                        <XCircle className="w-4 h-4" /> Skipped
                      </span>
                    ) : (
                      <>
                        <button
                          onClick={() => handleQuickMarkTaken(item)}
                          className="px-3 py-2 bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-slate-950 font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-1"
                          style={{ minHeight: 'unset', minWidth: 'unset' }}
                        >
                          <CheckCircle2 className="w-4 h-4 stroke-[2.5]" />
                          <span className="hidden min-[380px]:inline">Taken</span>
                        </button>
                        <button
                          onClick={() => handleQuickSkip(item)}
                          className="px-2.5 py-2 bg-slate-900 hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 border border-slate-800 rounded-xl text-xs transition-all"
                          style={{ minHeight: 'unset', minWidth: 'unset' }}
                        >
                          Skip
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Gamification & Badges Section */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-4 sm:p-5 shadow-xl space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-sm text-white flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-400" /> Adherence Achievements
          </h3>
          <span className="text-xs text-amber-400 font-bold flex items-center gap-1">
            <Flame className="w-3.5 h-3.5 fill-amber-400" /> 5 Day Streak
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2.5 pt-1">
          <div className="bg-slate-950 p-3 rounded-2xl border border-amber-500/30 text-center">
            <div className="text-2xl mb-1">🔥</div>
            <p className="text-xs font-bold text-amber-300">5-Day Streak</p>
            <p className="text-[10px] text-slate-400">Unlocked!</p>
          </div>
          <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800 text-center opacity-80">
            <div className="text-2xl mb-1">⭐</div>
            <p className="text-xs font-bold text-slate-300">Perfect Week</p>
            <p className="text-[10px] text-slate-500">2 Days left</p>
          </div>
          <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800 text-center opacity-60">
            <div className="text-2xl mb-1">🏆</div>
            <p className="text-xs font-bold text-slate-400">100 Doses</p>
            <p className="text-[10px] text-slate-500">24/100</p>
          </div>
        </div>
      </div>

      {/* Add Medicine Modal */}
      <AddEditMedicineModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        profileId={activeProfileId === 'all' ? 1 : activeProfileId}
      />
    </div>
  );
}
