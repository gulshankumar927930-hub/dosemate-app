'use client';

import React, { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import { useAppStore } from '@/lib/store/useAppStore';
import { Medicine } from '@/lib/db/schema';
import { AddEditMedicineModal } from '@/components/medicines/AddEditMedicineModal';
import { RefillModal } from '@/components/medicines/RefillModal';
import { 
  Pill, 
  Plus, 
  Search, 
  Edit3, 
  Trash2, 
  Package, 
  AlertTriangle, 
  Calendar, 
  Clock,
  PackagePlus,
  Filter
} from 'lucide-react';

export default function MedicinesPage() {
  const { activeProfileId } = useAppStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'low-stock' | 'course'>('all');
  
  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingMedicine, setEditingMedicine] = useState<Medicine | null>(null);
  const [refillMedicine, setRefillMedicine] = useState<Medicine | null>(null);

  // Database queries
  const medicines = useLiveQuery(async () => {
    if (activeProfileId === 'all') {
      return db.medicines.toArray();
    }
    return db.medicines.where({ profileId: activeProfileId }).toArray();
  }, [activeProfileId]);

  const schedules = useLiveQuery(() => db.schedules.toArray(), []);

  // Filtering
  const filteredMedicines = medicines?.filter((med) => {
    const matchesSearch = 
      med.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (med.brand && med.brand.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (med.genericName && med.genericName.toLowerCase().includes(searchTerm.toLowerCase()));

    if (!matchesSearch) return false;

    if (filterType === 'low-stock') return med.totalStock <= med.refillThreshold;
    if (filterType === 'course') return med.isCourse;
    return true;
  });

  const handleDelete = async (id?: number) => {
    if (!id) return;
    if (confirm('Are you sure you want to delete this medicine and its schedule?')) {
      await db.medicines.delete(id);
      await db.schedules.where({ medicineId: id }).delete();
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <Pill className="w-6 h-6 text-emerald-400" /> Medicine Management
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            Manage your prescriptions, dosage details, stock counts, and course schedules.
          </p>
        </div>
        <button
          onClick={() => {
            setEditingMedicine(null);
            setIsAddModalOpen(true);
          }}
          className="flex items-center justify-center gap-1.5 px-4 py-2.5 bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-slate-950 font-bold rounded-2xl text-xs sm:text-sm shadow-lg shadow-emerald-500/20 transition-all"
        >
          <Plus className="w-4 h-4 stroke-[3]" /> Add Medicine
        </button>
      </div>

      {/* Search & Filter Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <div className="sm:col-span-2 relative">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search by name, brand, or generic formula..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-2xl pl-10 pr-4 py-2.5 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 rounded-2xl p-1">
          <Filter className="w-4 h-4 text-slate-500 ml-2" />
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value as any)}
            className="bg-transparent text-xs font-semibold text-slate-300 focus:outline-none w-full pr-2 cursor-pointer"
          >
            <option value="all" className="bg-slate-900 text-white">All Medicines</option>
            <option value="low-stock" className="bg-slate-900 text-white">⚠️ Low Stock Only</option>
            <option value="course" className="bg-slate-900 text-white">📅 Active Courses</option>
          </select>
        </div>
      </div>

      {/* Medicine Cards List */}
      {filteredMedicines?.length === 0 ? (
        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-12 text-center space-y-3">
          <Pill className="w-12 h-12 mx-auto text-slate-600 stroke-1" />
          <p className="text-base font-bold text-slate-300">No medicines found</p>
          <p className="text-xs text-slate-500">Try adjusting your search filter or add a new medicine to your profile.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filteredMedicines?.map((med) => {
            const sch = schedules?.find((s) => s.medicineId === med.id);
            const isLowStock = med.totalStock <= med.refillThreshold;

            return (
              <div
                key={med.id}
                className="bg-slate-900/90 border border-slate-800 hover:border-slate-700 rounded-3xl p-4 shadow-xl flex flex-col justify-between space-y-4 transition-all"
              >
                <div>
                  {/* Card Header */}
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-extrabold text-base text-white">{med.name}</h3>
                        <span className="px-2 py-0.5 bg-slate-800 text-slate-300 text-[10px] font-bold rounded-lg uppercase tracking-wider">
                          {med.type}
                        </span>
                      </div>
                      {med.brand && (
                        <p className="text-xs text-slate-400 font-medium">Brand: {med.brand}</p>
                      )}
                      {med.genericName && (
                        <p className="text-[11px] text-slate-500 italic">{med.genericName}</p>
                      )}
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => {
                          setEditingMedicine(med);
                          setIsAddModalOpen(true);
                        }}
                        className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white transition-all"
                        title="Edit Medicine"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(med.id)}
                        className="p-2 rounded-xl bg-slate-800/80 hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 transition-all"
                        title="Delete Medicine"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Dosage & Schedule info */}
                  <div className="mt-3 grid grid-cols-2 gap-2 text-xs bg-slate-950/60 p-2.5 rounded-2xl border border-slate-800/60">
                    <div>
                      <span className="text-[10px] uppercase text-slate-500 font-bold block">Dosage</span>
                      <span className="text-slate-200 font-bold">{med.dosage} ({med.strength})</span>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase text-slate-500 font-bold block">Frequency</span>
                      <span className="text-cyan-400 font-bold flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {sch?.frequency || 'Daily'} ({sch?.times?.join(', ')})
                      </span>
                    </div>
                  </div>

                  {/* Course Progress (if applicable) */}
                  {med.isCourse && (
                    <div className="mt-2 text-xs bg-cyan-950/20 border border-cyan-500/30 p-2 rounded-xl text-cyan-300 flex items-center justify-between">
                      <span className="font-semibold flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" /> Course: {med.totalCourseDays} Days
                      </span>
                      <span className="text-[10px] bg-cyan-500/20 px-2 py-0.5 rounded-md font-bold">Active</span>
                    </div>
                  )}

                  {/* Notes */}
                  {med.notes && (
                    <p className="mt-2 text-xs text-slate-400 italic bg-slate-950/40 px-2.5 py-1.5 rounded-xl">
                      "{med.notes}"
                    </p>
                  )}
                </div>

                {/* Card Footer: Stock & Refill action */}
                <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Package className={`w-4 h-4 ${isLowStock ? 'text-amber-400 animate-pulse' : 'text-slate-400'}`} />
                    <div>
                      <span className="text-xs text-slate-400">Stock: </span>
                      <span className={`text-xs font-bold ${isLowStock ? 'text-amber-400' : 'text-emerald-400'}`}>
                        {med.totalStock} {med.unit}
                      </span>
                      {isLowStock && (
                        <span className="ml-2 text-[10px] font-bold text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded-md border border-amber-500/20">
                          Low Stock
                        </span>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={() => setRefillMedicine(med)}
                    className="flex items-center gap-1 px-3 py-1.5 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 rounded-xl text-xs font-bold transition-all active:scale-95"
                  >
                    <PackagePlus className="w-3.5 h-3.5" /> Refill
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modals */}
      <AddEditMedicineModal
        isOpen={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingMedicine(null);
        }}
        profileId={activeProfileId === 'all' ? 1 : activeProfileId}
        medicineToEdit={editingMedicine}
      />

      <RefillModal
        isOpen={!!refillMedicine}
        onClose={() => setRefillMedicine(null)}
        medicine={refillMedicine}
      />
    </div>
  );
}
