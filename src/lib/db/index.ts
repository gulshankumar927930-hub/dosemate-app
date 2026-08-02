import Dexie, { Table } from 'dexie';
import { FamilyProfile, Medicine, Schedule, DoseLog, Prescription, EmergencyInfo } from './schema';

export class DoseMateDB extends Dexie {
  profiles!: Table<FamilyProfile, number>;
  medicines!: Table<Medicine, number>;
  schedules!: Table<Schedule, number>;
  doseLogs!: Table<DoseLog, number>;
  prescriptions!: Table<Prescription, number>;
  emergencyInfo!: Table<EmergencyInfo, number>;

  constructor() {
    super('DoseMateDB');
    this.version(1).stores({
      profiles: '++id, name, relation, isDefault',
      medicines: '++id, profileId, name, type, totalStock, refillThreshold, isCourse',
      schedules: '++id, medicineId, profileId, frequency, active',
      doseLogs: '++id, medicineId, profileId, scheduledTime, status',
      prescriptions: '++id, profileId, doctorName, date',
      emergencyInfo: '++id, profileId'
    });
  }
}

export const db = new DoseMateDB();

export async function seedInitialData() {
  const profileCount = await db.profiles.count();
  if (profileCount > 0) return; // Already seeded

  console.log('Seeding initial DoseMate offline database...');

  // 1. Create Default Profiles
  const selfProfileId = await db.profiles.add({
    name: 'Alex Morgan',
    relation: 'Self',
    avatarColor: '#10B981', // Emerald green
    isDefault: true,
    createdAt: new Date().toISOString(),
  });

  const momProfileId = await db.profiles.add({
    name: 'Eleanor Morgan (Mom)',
    relation: 'Mother',
    avatarColor: '#8B5CF6', // Purple
    isDefault: false,
    createdAt: new Date().toISOString(),
  });

  // Today's date string YYYY-MM-DD
  const today = new Date();
  const dateStr = (d: Date) => d.toISOString().split('T')[0];

  // 2. Add Sample Medicines for Alex
  const med1Id = await db.medicines.add({
    profileId: selfProfileId,
    name: 'Metformin',
    brand: 'Glucophage',
    genericName: 'Metformin Hydrochloride',
    type: 'Tablet',
    strength: '500 mg',
    dosage: '1 tablet',
    color: '#3B82F6',
    notes: 'Take with morning and evening meals to control blood sugar',
    totalStock: 38,
    refillThreshold: 10,
    unit: 'pills',
    isCourse: false,
    createdAt: new Date().toISOString(),
  });

  const med2Id = await db.medicines.add({
    profileId: selfProfileId,
    name: 'Amoxicillin',
    brand: 'Moxatag',
    genericName: 'Amoxicillin Trihydrate',
    type: 'Capsule',
    strength: '250 mg',
    dosage: '1 capsule',
    color: '#F59E0B',
    notes: 'Complete full 7-day antibiotic course',
    totalStock: 8,
    refillThreshold: 5,
    unit: 'capsules',
    isCourse: true,
    totalCourseDays: 7,
    startDate: dateStr(new Date(Date.now() - 3 * 86400000)), // Started 3 days ago
    endDate: dateStr(new Date(Date.now() + 4 * 86400000)),
    createdAt: new Date().toISOString(),
  });

  const med3Id = await db.medicines.add({
    profileId: selfProfileId,
    name: 'Multivitamin Complex',
    brand: 'Centrum',
    genericName: 'Essential Daily Vitamins',
    type: 'Tablet',
    strength: '1 daily',
    dosage: '1 tablet',
    color: '#10B981',
    notes: 'Take with morning water',
    totalStock: 4, // LOW STOCK ALERT TEST!
    refillThreshold: 10,
    unit: 'tablets',
    isCourse: false,
    createdAt: new Date().toISOString(),
  });

  // 3. Add Sample Medicines for Mom
  const momMedId = await db.medicines.add({
    profileId: momProfileId,
    name: 'Amlodipine',
    brand: 'Norvasc',
    genericName: 'Amlodipine Besylate',
    type: 'Tablet',
    strength: '5 mg',
    dosage: '1 tablet',
    color: '#EC4899',
    notes: 'Blood pressure medication - Morning dose',
    totalStock: 25,
    refillThreshold: 7,
    unit: 'pills',
    isCourse: false,
    createdAt: new Date().toISOString(),
  });

  // 4. Create Schedules
  await db.schedules.add({
    medicineId: med1Id,
    profileId: selfProfileId,
    frequency: 'Twice daily',
    times: ['08:00', '20:00'],
    active: true,
  });

  await db.schedules.add({
    medicineId: med2Id,
    profileId: selfProfileId,
    frequency: 'Three times daily',
    times: ['09:00', '14:00', '21:00'],
    active: true,
  });

  await db.schedules.add({
    medicineId: med3Id,
    profileId: selfProfileId,
    frequency: 'Daily',
    times: ['08:30'],
    active: true,
  });

  await db.schedules.add({
    medicineId: momMedId,
    profileId: momProfileId,
    frequency: 'Daily',
    times: ['08:00'],
    active: true,
  });

  // 5. Create History Logs for the past 5 days for stats & streak visualization
  for (let i = 5; i >= 0; i--) {
    const logDate = new Date(Date.now() - i * 86400000);
    const logDateFormatted = dateStr(logDate);

    if (i > 0) {
      // Past days
      await db.doseLogs.add({
        medicineId: med1Id,
        profileId: selfProfileId,
        scheduledTime: `${logDateFormatted} 08:00`,
        actionTime: `${logDateFormatted} 08:05`,
        status: 'taken',
      });
      await db.doseLogs.add({
        medicineId: med1Id,
        profileId: selfProfileId,
        scheduledTime: `${logDateFormatted} 20:00`,
        actionTime: `${logDateFormatted} 20:10`,
        status: 'taken',
      });
      await db.doseLogs.add({
        medicineId: med3Id,
        profileId: selfProfileId,
        scheduledTime: `${logDateFormatted} 08:30`,
        actionTime: `${logDateFormatted} 08:32`,
        status: 'taken',
      });
    } else {
      // Today: 1 taken, 1 pending/missed, 1 upcoming
      await db.doseLogs.add({
        medicineId: med1Id,
        profileId: selfProfileId,
        scheduledTime: `${dateStr(today)} 08:00`,
        actionTime: `${dateStr(today)} 08:02`,
        status: 'taken',
      });
    }
  }

  // 6. Add Emergency Info
  await db.emergencyInfo.add({
    profileId: selfProfileId,
    bloodGroup: 'O+',
    emergencyContactName: 'Sarah Morgan (Sister)',
    emergencyContactPhone: '+1 (555) 234-5678',
    allergies: 'Penicillin (mild rash), Peanuts',
    conditions: 'Type 2 Diabetes, Mild Hypertension',
    primaryDoctorName: 'Dr. Robert Chen, MD',
    primaryDoctorPhone: '+1 (555) 987-6543',
  });

  await db.emergencyInfo.add({
    profileId: momProfileId,
    bloodGroup: 'A+',
    emergencyContactName: 'Alex Morgan (Son)',
    emergencyContactPhone: '+1 (555) 123-4567',
    allergies: 'Sulfa drugs',
    conditions: 'Hypertension, Osteoarthritis',
    primaryDoctorName: 'Dr. Sarah Jenkins, MD',
    primaryDoctorPhone: '+1 (555) 456-7890',
  });

  console.log('DoseMate initial database seeded successfully!');
}
