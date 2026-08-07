'use client';

import React, { useState, useEffect } from 'react';
import { db } from '@/lib/db';
import { Medicine, Schedule, MedicineType, FrequencyType } from '@/lib/db/schema';
import { X, Pill, Package, Clock, Calendar, Check, AlertCircle } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  profileId: number;
  medicineToEdit?: Medicine | null;
}

const MED_TYPES: MedicineType[] = ['Tablet', 'Capsule', 'Syrup', 'Injection', 'Cream', 'Drops', 'Inhaler', 'Other'];
const FREQUENCIES: FrequencyType[] = ['Daily', 'Twice daily', 'Three times daily', 'Weekly', 'Monthly', 'Custom Interval'];

export const AddEditMedicineModal: React.FC<Props> = ({
  isOpen,
  onClose,
  profileId,
  medicineToEdit,
}) => {
  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [genericName, setGenericName] = useState('');
  const [type, setType] = useState<MedicineType>('Tablet');
  const [strength, setStrength] = useState('500 mg');
  const [dosage, setDosage] = useState('1 tablet');
  const [notes, setNotes] = useState('');
  
  // Stock
  const [totalStock, setTotalStock] = useState<number>(30);
  const [refillThreshold, setRefillThreshold] = useState<number>(7);
  const [unit, setUnit] = useState('pills');

  // Schedule
  const [frequency, setFrequency] = useState<FrequencyType>('Daily');
  const [time1, setTime1] = useState('08:00');
  const [time2, setTime2] = useState('20:00');
  const [time3, setTime3] = useState('14:00');

  // Course
  const [isCourse, setIsCourse] = useState(false);
  const [totalCourseDays, setTotalCourseDays] = useState(7);

  useEffect(() => {
    if (medicineToEdit) {
      setName(medicineToEdit.name || '');
      setBrand(medicineToEdit.brand || '');
      setGenericName(medicineToEdit.genericName || '');
      setType(medicineToEdit.type || 'Tablet');
      setStrength(medicineToEdit.strength || '');
      setDosage(medicineToEdit.dosage || '');
      setNotes(medicineToEdit.notes || '');
      setTotalStock(medicineToEdit.totalStock || 0);
      setRefillThreshold(medicineToEdit.refillThreshold || 5);
      setUnit(medicineToEdit.unit || 'pills');
      setIsCourse(medicineToEdit.isCourse || false);
      setTotalCourseDays(medicineToEdit.totalCourseDays || 7);

      // Load schedule
      if (medicineToEdit.id) {
        db.schedules.where({ medicineId: medicineToEdit.id }).first().then((sch) => {
          if (sch) {
            setFrequency(sch.frequency);
            if (sch.times[0]) setTime1(sch.times[0]);
            if (sch.times[1]) setTime2(sch.times[1]);
            if (sch.times[2]) setTime3(sch.times[2]);
          }
        });
      }
    } else {
      // Reset defaults
      setName('');
      setBrand('');
      setGenericName('');
      setType('Tablet');
      setStrength('500 mg');
      setDosage('1 tablet');
      setNotes('');
      setTotalStock(30);
      setRefillThreshold(7);
      setUnit('pills');
      setFrequency('Daily');
      setTime1('08:00');
      setTime2('20:00');
      setTime3('14:00');
      setIsCourse(false);
      setTotalCourseDays(7);
    }
  }, [medicineToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const timesArray: string[] = [time1];
    if (frequency === 'Twice daily') timesArray.push(time2);
    if (frequency === 'Three times daily') {
      timesArray.push(time3);
      timesArray.push(time2);
    }

    const todayStr = new Date().toISOString().split('T')[0];
    const endDateStr = isCourse
      ? new Date(Date.now() + totalCourseDays * 86400000).toISOString().split('T')[0]
      : undefined;

    const medData: Omit<Medicine, 'id'> = {
      profileId,
      name,
      brand,
      genericName,
      type,
      strength,
      dosage,
      color: '#3B82F6',
      notes,
      totalStock: Number(totalStock),
      refillThreshold: Number(refillThreshold),
      unit,
      isCourse,
      totalCourseDays: isCourse ? Number(totalCourseDays) : undefined,
      startDate: isCourse ? todayStr : undefined,
      endDate: endDateStr,
      createdAt: new Date().toISOString(),
    };

    let medId: number;
    if (medicineToEdit && medicineToEdit.id) {
      await db.medicines.update(medicineToEdit.id, medData);
      medId = medicineToEdit.id;
      // Update schedule
      const existingSch = await db.schedules.where({ medicineId: medId }).first();
      if (existingSch && existingSch.id) {
        await db.schedules.update(existingSch.id, {
          frequency,
          times: timesArray,
        });
      }
    } else {
      medId = await db.medicines.add(medData);
      await db.schedules.add({
        medicineId: medId,
        profileId,
        frequency,
        times: timesArray,
        active: true,
      });
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-t-3xl sm:rounded-3xl w-full sm:max-w-lg shadow-2xl overflow-hidden flex flex-col" style={{ maxHeight: '92dvh' }}>
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
              <Pill className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold text-white">
              {medicineToEdit ? 'Edit Medicine' : 'Add New Medicine'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4 overflow-y-auto flex-1">
          {/* Medicine Name & Brand */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                Medicine Name *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Metformin"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                Brand Name (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. Glucophage"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Type & Strength & Dosage */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                Type
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as MedicineType)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-emerald-500"
                style={{ minHeight: 'unset' }}
              >
                {MED_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                Strength
              </label>
              <input
                type="text"
                placeholder="500 mg"
                value={strength}
                onChange={(e) => setStrength(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div className="col-span-2 sm:col-span-1">
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                Dose Amount
              </label>
              <input
                type="text"
                placeholder="1 tablet"
                value={dosage}
                onChange={(e) => setDosage(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Stock Tracking & Refill Threshold */}
          <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-3.5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-400 uppercase tracking-wider">
              <Package className="w-4 h-4" /> Stock Manager & Refill Alert
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Current Stock</label>
                <input
                  type="number"
                  min="0"
                  value={totalStock}
                  onChange={(e) => setTotalStock(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white font-bold"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Refill Threshold</label>
                <input
                  type="number"
                  min="1"
                  value={refillThreshold}
                  onChange={(e) => setRefillThreshold(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-amber-400 font-bold"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Unit</label>
                <input
                  type="text"
                  placeholder="pills"
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
                />
              </div>
            </div>
          </div>

          {/* Schedule Frequency & Times */}
          <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-3.5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-cyan-400 uppercase tracking-wider">
              <Clock className="w-4 h-4" /> Reminder Schedule
            </div>

            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Frequency</label>
              <select
                value={frequency}
                onChange={(e) => setFrequency(e.target.value as FrequencyType)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
              >
                {FREQUENCIES.map((f) => (
                  <option key={f} value={f}>{f}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Dose 1 Time</label>
                <input
                  type="time"
                  value={time1}
                  onChange={(e) => setTime1(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-white"
                />
              </div>
              {(frequency === 'Twice daily' || frequency === 'Three times daily') && (
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Dose 2 Time</label>
                  <input
                    type="time"
                    value={time2}
                    onChange={(e) => setTime2(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-white"
                  />
                </div>
              )}
              {frequency === 'Three times daily' && (
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Dose 3 Time</label>
                  <input
                    type="time"
                    value={time3}
                    onChange={(e) => setTime3(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-white"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Medicine Course Settings */}
          <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-400 uppercase tracking-wider">
                <Calendar className="w-4 h-4" /> Fixed Course (e.g. Antibiotics)
              </div>
              <input
                type="checkbox"
                checked={isCourse}
                onChange={(e) => setIsCourse(e.target.checked)}
                className="w-4 h-4 rounded text-emerald-500 focus:ring-emerald-500 cursor-pointer"
              />
            </div>
            {isCourse && (
              <div className="mt-3 flex items-center gap-3">
                <label className="text-xs text-slate-300">Total Course Duration:</label>
                <input
                  type="number"
                  min="1"
                  max="90"
                  value={totalCourseDays}
                  onChange={(e) => setTotalCourseDays(Number(e.target.value))}
                  className="w-20 bg-slate-900 border border-slate-700 rounded-xl px-3 py-1 text-sm text-white font-bold"
                />
                <span className="text-xs text-slate-400">Days</span>
              </div>
            )}
          </div>

          {/* Special Notes */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
              Instructions / Notes
            </label>
            <textarea
              rows={2}
              placeholder="e.g. Take after meal with warm water"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
            />
          </div>

          {/* Submit */}
          <div className="pt-2">
            <button
              type="submit"
              className="w-full py-3 bg-emerald-500 hover:bg-emerald-600 active:scale-[0.99] text-slate-950 font-bold rounded-2xl text-sm shadow-lg shadow-emerald-500/25 transition-all flex items-center justify-center gap-2"
            >
              <Check className="w-5 h-5 stroke-[3]" />
              {medicineToEdit ? 'Update Medicine' : 'Save Medicine & Schedule'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
