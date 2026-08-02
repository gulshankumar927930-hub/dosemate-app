'use client';

import React, { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import { useAppStore } from '@/lib/store/useAppStore';
import { EmergencyInfo, FamilyProfile } from '@/lib/db/schema';
import { 
  Settings, 
  Users, 
  Moon, 
  Sun, 
  Volume2, 
  Type, 
  Contrast, 
  AlertCircle, 
  Download, 
  Upload, 
  Plus, 
  Phone, 
  HeartPulse, 
  ShieldAlert,
  UserPlus,
  Check
} from 'lucide-react';

export default function SettingsPage() {
  const { 
    activeProfileId, 
    setActiveProfileId, 
    theme, 
    setTheme, 
    largeText, 
    toggleLargeText, 
    highContrast, 
    toggleHighContrast,
    soundEnabled,
    toggleSoundEnabled 
  } = useAppStore();

  const profiles = useLiveQuery(() => db.profiles.toArray(), []);
  
  // Emergency info for active profile
  const emergencyData = useLiveQuery(async () => {
    const profId = activeProfileId === 'all' ? 1 : activeProfileId;
    return db.emergencyInfo.where({ profileId: profId }).first();
  }, [activeProfileId]);

  // Form states for new profile
  const [isAddProfileOpen, setIsAddProfileOpen] = useState(false);
  const [newProfName, setNewProfName] = useState('');
  const [newProfRelation, setNewProfRelation] = useState('Family');

  // Emergency form edit state
  const [bloodGroup, setBloodGroup] = useState('O+');
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [allergies, setAllergies] = useState('');
  const [conditions, setConditions] = useState('');

  React.useEffect(() => {
    if (emergencyData) {
      setBloodGroup(emergencyData.bloodGroup || 'O+');
      setContactName(emergencyData.emergencyContactName || '');
      setContactPhone(emergencyData.emergencyContactPhone || '');
      setAllergies(emergencyData.allergies || '');
      setConditions(emergencyData.conditions || '');
    }
  }, [emergencyData]);

  const handleAddProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProfName.trim()) return;

    const newId = await db.profiles.add({
      name: newProfName,
      relation: newProfRelation,
      avatarColor: '#3B82F6',
      createdAt: new Date().toISOString(),
    });

    setActiveProfileId(newId);
    setNewProfName('');
    setIsAddProfileOpen(false);
  };

  const handleSaveEmergencyInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    const profId = activeProfileId === 'all' ? 1 : activeProfileId;

    if (emergencyData?.id) {
      await db.emergencyInfo.update(emergencyData.id, {
        bloodGroup,
        emergencyContactName: contactName,
        emergencyContactPhone: contactPhone,
        allergies,
        conditions,
      });
    } else {
      await db.emergencyInfo.add({
        profileId: profId,
        bloodGroup,
        emergencyContactName: contactName,
        emergencyContactPhone: contactPhone,
        allergies,
        conditions,
      });
    }

    alert('Emergency information updated successfully!');
  };

  // JSON Export & Restore
  const handleExportData = async () => {
    const data = {
      profiles: await db.profiles.toArray(),
      medicines: await db.medicines.toArray(),
      schedules: await db.schedules.toArray(),
      doseLogs: await db.doseLogs.toArray(),
      emergencyInfo: await db.emergencyInfo.toArray(),
      exportedAt: new Date().toISOString(),
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dosemate-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
  };

  const handleImportData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (json.profiles && json.medicines) {
          await db.profiles.clear();
          await db.medicines.clear();
          await db.schedules.clear();
          await db.doseLogs.clear();
          await db.emergencyInfo.clear();

          await db.profiles.bulkAdd(json.profiles);
          await db.medicines.bulkAdd(json.medicines);
          if (json.schedules) await db.schedules.bulkAdd(json.schedules);
          if (json.doseLogs) await db.doseLogs.bulkAdd(json.doseLogs);
          if (json.emergencyInfo) await db.emergencyInfo.bulkAdd(json.emergencyInfo);

          alert('Database restored successfully!');
          window.location.reload();
        }
      } catch (err) {
        alert('Invalid backup file format.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight flex items-center gap-2">
          <Settings className="w-6 h-6 text-emerald-400" /> Settings & Family Management
        </h2>
        <p className="text-xs sm:text-sm text-slate-400">
          Manage family profiles, accessibility options, emergency details, and offline data backups.
        </p>
      </div>

      {/* 1. Family Profiles Section */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-4 sm:p-5 shadow-xl space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h3 className="font-bold text-base text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-emerald-400" /> Family Profiles
          </h3>
          <button
            onClick={() => setIsAddProfileOpen(!isAddProfileOpen)}
            className="flex items-center gap-1 px-3 py-1.5 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 rounded-xl text-xs font-bold transition-all"
          >
            <UserPlus className="w-3.5 h-3.5" /> Add Profile
          </button>
        </div>

        {/* New Profile Form */}
        {isAddProfileOpen && (
          <form onSubmit={handleAddProfile} className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-3">
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">New Family Member</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                required
                placeholder="Full Name (e.g. Grandma Rose)"
                value={newProfName}
                onChange={(e) => setNewProfName(e.target.value)}
                className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
              />
              <input
                type="text"
                placeholder="Relation (e.g. Grandmother)"
                value={newProfRelation}
                onChange={(e) => setNewProfRelation(e.target.value)}
                className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2 bg-emerald-500 hover:bg-emerald-600 font-bold text-slate-950 rounded-xl text-xs"
            >
              Save Profile
            </button>
          </form>
        )}

        {/* Profiles Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {profiles?.map((p) => {
            const isSelected = activeProfileId === p.id;
            return (
              <div
                key={p.id}
                onClick={() => setActiveProfileId(p.id!)}
                className={`p-3.5 rounded-2xl border cursor-pointer flex items-center justify-between transition-all ${
                  isSelected
                    ? 'bg-emerald-950/20 border-emerald-500 text-white font-bold shadow-lg shadow-emerald-500/10'
                    : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-cyan-500 text-slate-950 flex items-center justify-center font-black text-sm">
                    {p.name.charAt(0)}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold">{p.name}</h4>
                    <span className="text-xs text-slate-400">{p.relation}</span>
                  </div>
                </div>

                {isSelected && (
                  <span className="px-2.5 py-1 bg-emerald-500/20 text-emerald-400 text-xs font-bold rounded-lg border border-emerald-500/30">
                    Active
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. Accessibility & Appearance */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-4 sm:p-5 shadow-xl space-y-4">
        <h3 className="font-bold text-base text-white flex items-center gap-2 border-b border-slate-800 pb-3">
          <Type className="w-5 h-5 text-cyan-400" /> Accessibility & Theme
        </h3>

        <div className="space-y-3">
          {/* Large Text */}
          <div className="flex items-center justify-between p-3 bg-slate-950 rounded-2xl border border-slate-800">
            <div>
              <p className="text-sm font-bold text-white flex items-center gap-2">
                <Type className="w-4 h-4 text-cyan-400" /> Large Text Mode (Elderly Friendly)
              </p>
              <p className="text-xs text-slate-400">Increases font sizes and button targets for improved legibility</p>
            </div>
            <button
              onClick={toggleLargeText}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                largeText ? 'bg-cyan-500 text-slate-950' : 'bg-slate-800 text-slate-400'
              }`}
            >
              {largeText ? 'ON' : 'OFF'}
            </button>
          </div>

          {/* High Contrast */}
          <div className="flex items-center justify-between p-3 bg-slate-950 rounded-2xl border border-slate-800">
            <div>
              <p className="text-sm font-bold text-white flex items-center gap-2">
                <Contrast className="w-4 h-4 text-amber-400" /> High Contrast Mode
              </p>
              <p className="text-xs text-slate-400">Enhances border visibility and contrast ratios</p>
            </div>
            <button
              onClick={toggleHighContrast}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                highContrast ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-400'
              }`}
            >
              {highContrast ? 'ON' : 'OFF'}
            </button>
          </div>

          {/* Sound */}
          <div className="flex items-center justify-between p-3 bg-slate-950 rounded-2xl border border-slate-800">
            <div>
              <p className="text-sm font-bold text-white flex items-center gap-2">
                <Volume2 className="w-4 h-4 text-emerald-400" /> Audio Reminders
              </p>
              <p className="text-xs text-slate-400">Plays offline synthesized audio chimes for due medication</p>
            </div>
            <button
              onClick={toggleSoundEnabled}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                soundEnabled ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-400'
              }`}
            >
              {soundEnabled ? 'ON' : 'OFF'}
            </button>
          </div>
        </div>
      </div>

      {/* 3. Emergency Medical Information */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-4 sm:p-5 shadow-xl space-y-4">
        <h3 className="font-bold text-base text-white flex items-center gap-2 border-b border-slate-800 pb-3">
          <HeartPulse className="w-5 h-5 text-rose-400" /> Emergency Information
        </h3>

        <form onSubmit={handleSaveEmergencyInfo} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs text-slate-400 mb-1 font-semibold">Blood Group</label>
              <input
                type="text"
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value)}
                placeholder="O+"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1 font-semibold">Emergency Contact Name</label>
              <input
                type="text"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                placeholder="Sarah Morgan (Sister)"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1 font-semibold">Contact Phone Number</label>
              <input
                type="text"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="+1 (555) 019-2834"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-slate-400 mb-1 font-semibold">Known Allergies</label>
              <input
                type="text"
                value={allergies}
                onChange={(e) => setAllergies(e.target.value)}
                placeholder="Penicillin, Peanuts"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1 font-semibold">Medical Conditions</label>
              <input
                type="text"
                value={conditions}
                onChange={(e) => setConditions(e.target.value)}
                placeholder="Type 2 Diabetes, Hypertension"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all"
          >
            <Check className="w-4 h-4" /> Save Emergency Information
          </button>
        </form>
      </div>

      {/* 4. Offline Data Backup & Restore */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-4 sm:p-5 shadow-xl space-y-4">
        <h3 className="font-bold text-base text-white flex items-center gap-2 border-b border-slate-800 pb-3">
          <Download className="w-5 h-5 text-emerald-400" /> Offline Backup & Restore
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            onClick={handleExportData}
            className="flex items-center justify-center gap-2 p-3.5 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 rounded-2xl text-xs font-bold transition-all"
          >
            <Download className="w-4 h-4" /> Export Database (JSON)
          </button>

          <label className="flex items-center justify-center gap-2 p-3.5 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 rounded-2xl text-xs font-bold cursor-pointer transition-all">
            <Upload className="w-4 h-4" /> Import Backup File
            <input
              type="file"
              accept=".json"
              onChange={handleImportData}
              className="hidden"
            />
          </label>
        </div>
      </div>
    </div>
  );
}
