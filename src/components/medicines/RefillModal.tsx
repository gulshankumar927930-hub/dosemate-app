'use client';

import React, { useState } from 'react';
import { db } from '@/lib/db';
import { Medicine } from '@/lib/db/schema';
import { X, PackagePlus, Check } from 'lucide-react';

interface Props {
  medicine: Medicine | null;
  isOpen: boolean;
  onClose: () => void;
}

export const RefillModal: React.FC<Props> = ({ medicine, isOpen, onClose }) => {
  const [addQuantity, setAddQuantity] = useState(30);

  if (!isOpen || !medicine) return null;

  const handleRefill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!medicine.id) return;

    const newTotal = (medicine.totalStock || 0) + Number(addQuantity);
    await db.medicines.update(medicine.id, { totalStock: newTotal });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-sm shadow-2xl p-5">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <PackagePlus className="w-5 h-5 text-emerald-400" />
            <h3 className="font-bold text-white text-base">Refill Stock</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleRefill} className="mt-4 space-y-4">
          <div>
            <p className="text-sm text-slate-300 font-medium">{medicine.name}</p>
            <p className="text-xs text-slate-400">Current Stock: <span className="text-emerald-400 font-bold">{medicine.totalStock} {medicine.unit}</span></p>
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">Add Quantity ({medicine.unit})</label>
            <input
              type="number"
              min="1"
              required
              value={addQuantity}
              onChange={(e) => setAddQuantity(Number(e.target.value))}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-lg font-bold text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-lg shadow-emerald-500/20"
            >
              <Check className="w-4 h-4 stroke-[3]" /> Add to Stock
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
