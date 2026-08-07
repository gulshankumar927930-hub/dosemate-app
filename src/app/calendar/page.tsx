'use client';

import React, { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import { useAppStore } from '@/lib/store/useAppStore';
import { 
  Calendar as CalendarIcon, 
  ChevronLeft, 
  ChevronRight, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Pill,
  Filter
} from 'lucide-react';

export default function CalendarPage() {
  const { activeProfileId } = useAppStore();
  const [currentMonthDate, setCurrentMonthDate] = useState(new Date());
  const [selectedDateStr, setSelectedDateStr] = useState<string>(
    new Date().toISOString().split('T')[0]
  );

  // Queries
  const allLogs = useLiveQuery(async () => {
    if (activeProfileId === 'all') {
      return db.doseLogs.toArray();
    }
    return db.doseLogs.where({ profileId: activeProfileId }).toArray();
  }, [activeProfileId]);

  const medicines = useLiveQuery(() => db.medicines.toArray(), []);

  // Calendar calculations
  const year = currentMonthDate.getFullYear();
  const month = currentMonthDate.getMonth();

  const firstDayOfMonth = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startingDayOfWeek = firstDayOfMonth.getDay(); // 0 = Sun

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June', 
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const handlePrevMonth = () => {
    setCurrentMonthDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentMonthDate(new Date(year, month + 1, 1));
  };

  // Helper to format YYYY-MM-DD
  const formatDateStr = (dayNum: number) => {
    const mStr = String(month + 1).padStart(2, '0');
    const dStr = String(dayNum).padStart(2, '0');
    return `${year}-${mStr}-${dStr}`;
  };

  // Logs for selected date
  const logsForSelectedDate = allLogs?.filter((l) =>
    l.scheduledTime.startsWith(selectedDateStr)
  ) || [];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight flex items-center gap-2">
          <CalendarIcon className="w-6 h-6 text-emerald-400" /> Calendar & Medication History
        </h2>
        <p className="text-xs sm:text-sm text-slate-400">
          Track taken, skipped, and missed doses day-by-day. Select any date to inspect history.
        </p>
      </div>

      {/* Calendar Card */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-4 sm:p-5 shadow-xl space-y-4">
        {/* Month Navigation */}
        <div className="flex items-center justify-between">
          <h3 className="font-extrabold text-base sm:text-lg text-white">
            {monthNames[month]} {year}
          </h3>
          <div className="flex items-center gap-1.5">
            <button
              onClick={handlePrevMonth}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-all"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                const today = new Date();
                setCurrentMonthDate(today);
                setSelectedDateStr(today.toISOString().split('T')[0]);
              }}
              className="px-3 py-1.5 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-bold"
            >
              Today
            </button>
            <button
              onClick={handleNextMonth}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-all"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Days of Week Header */}
        <div className="grid grid-cols-7 gap-0.5 sm:gap-1 text-center font-bold text-[10px] sm:text-xs text-slate-400">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
            <div key={d} className="py-1">{d}</div>
          ))}
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-0.5 sm:gap-1.5">
          {/* Empty padding slots before first day */}
          {Array.from({ length: startingDayOfWeek }).map((_, i) => (
            <div key={`empty-${i}`} className="h-9 sm:h-12 rounded-xl bg-transparent min-w-0" />
          ))}

          {/* Days */}
          {Array.from({ length: daysInMonth }).map((_, idx) => {
            const dayNum = idx + 1;
            const dateStr = formatDateStr(dayNum);
            const isSelected = dateStr === selectedDateStr;
            const isToday = dateStr === new Date().toISOString().split('T')[0];

            // Calculate logs for this day
            const dayLogs = allLogs?.filter((l) => l.scheduledTime.startsWith(dateStr)) || [];
            const hasTaken = dayLogs.some((l) => l.status === 'taken');
            const hasSkipped = dayLogs.some((l) => l.status === 'skipped');

            return (
              <button
                key={dayNum}
                onClick={() => setSelectedDateStr(dateStr)}
                className={`h-9 sm:h-12 rounded-xl flex flex-col items-center justify-between p-0.5 sm:p-1 border min-w-0 transition-all ${
                  isSelected
                    ? 'bg-emerald-500 text-slate-950 border-emerald-400 font-extrabold shadow-lg shadow-emerald-500/20 scale-105 z-10'
                    : isToday
                    ? 'bg-slate-800 text-emerald-400 border-emerald-500/50 font-bold'
                    : 'bg-slate-950/80 text-slate-300 border-slate-800 hover:border-slate-700'
                }`}
              >
                <span className="text-[10px] sm:text-xs leading-none mt-0.5 sm:mt-1">{dayNum}</span>

                {/* Status Dot Markers */}
                <div className="flex items-center gap-0.5 mb-0.5">
                  {hasTaken && (
                    <span className={`w-1 sm:w-1.5 h-1 sm:h-1.5 rounded-full ${isSelected ? 'bg-slate-950' : 'bg-emerald-400'}`} />
                  )}
                  {hasSkipped && (
                    <span className={`w-1 sm:w-1.5 h-1 sm:h-1.5 rounded-full ${isSelected ? 'bg-rose-950' : 'bg-rose-400'}`} />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* History Log Detail Drawer for Selected Date */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-4 sm:p-5 shadow-xl space-y-3">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h3 className="font-bold text-sm sm:text-base text-white flex items-center gap-2">
            <Clock className="w-4 h-4 text-emerald-400" />
            History for {new Date(selectedDateStr).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' })}
          </h3>
          <span className="text-xs text-slate-400 font-medium">
            {logsForSelectedDate.length} Logged Events
          </span>
        </div>

        {logsForSelectedDate.length === 0 ? (
          <div className="text-center py-6 text-slate-400 text-xs">
            No medication history recorded for this date.
          </div>
        ) : (
          <div className="space-y-2">
            {logsForSelectedDate.map((log) => {
              const med = medicines?.find((m) => m.id === log.medicineId);
              const isTaken = log.status === 'taken';
              const isSkipped = log.status === 'skipped';

              return (
                <div
                  key={log.id}
                  className="flex items-center justify-between bg-slate-950 p-3 rounded-2xl border border-slate-800/80"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 ${
                      isTaken ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'
                    }`}>
                      {log.scheduledTime.split(' ')[1] || '08:00'}
                    </div>

                    <div>
                      <h4 className="font-bold text-xs sm:text-sm text-white">{med?.name || 'Medicine'}</h4>
                      <p className="text-[11px] text-slate-400">
                        {med?.dosage} • Logged at: {log.actionTime ? new Date(log.actionTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'N/A'}
                      </p>
                    </div>
                  </div>

                  <span className={`px-2.5 py-1 rounded-xl text-xs font-bold flex items-center gap-1 ${
                    isTaken ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                  }`}>
                    {isTaken ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                    {isTaken ? 'Taken' : 'Skipped'}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
