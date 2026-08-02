export type MedicineType = 'Tablet' | 'Capsule' | 'Syrup' | 'Injection' | 'Cream' | 'Drops' | 'Inhaler' | 'Other';

export type FrequencyType = 'Daily' | 'Twice daily' | 'Three times daily' | 'Weekly' | 'Monthly' | 'Custom Interval';

export type DoseStatus = 'taken' | 'skipped' | 'missed' | 'snoozed' | 'pending';

export interface FamilyProfile {
  id?: number;
  name: string;
  relation: string; // e.g. 'Self', 'Mother', 'Father', 'Grandmother', 'Child', 'Partner'
  avatarColor: string; // Hex or CSS color string
  isDefault?: boolean;
  notes?: string;
  createdAt: string;
}

export interface Medicine {
  id?: number;
  profileId: number;
  name: string;
  brand?: string;
  genericName?: string;
  type: MedicineType;
  strength: string; // e.g. '500 mg', '10 ml', '1 puff'
  dosage: string; // e.g. '1 tablet', '2 tsp'
  color?: string;
  photoUrl?: string;
  notes?: string;
  
  // Stock tracking
  totalStock: number;
  refillThreshold: number; // Low stock alert threshold
  unit: string; // e.g. 'pills', 'ml', 'doses'

  // Course tracking
  isCourse: boolean;
  totalCourseDays?: number;
  startDate?: string;
  endDate?: string;
  
  createdAt: string;
}

export interface Schedule {
  id?: number;
  medicineId: number;
  profileId: number;
  frequency: FrequencyType;
  times: string[]; // 24-hr format ["08:00", "20:00"]
  daysOfWeek?: number[]; // [0,1,2,3,4,5,6] (0 = Sunday)
  intervalHours?: number; // e.g., every 8 hours
  active: boolean;
}

export interface DoseLog {
  id?: number;
  medicineId: number;
  profileId: number;
  scheduledTime: string; // ISO String or "YYYY-MM-DD HH:mm"
  actionTime?: string; // ISO String when logged
  status: DoseStatus;
  notes?: string;
}

export interface Prescription {
  id?: number;
  profileId: number;
  doctorName: string;
  hospital?: string;
  date: string;
  diagnosis?: string;
  image?: string;
  notes?: string;
  associatedMedicineIds?: number[];
}

export interface EmergencyInfo {
  id?: number;
  profileId: number;
  bloodGroup: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  allergies: string;
  conditions: string;
  primaryDoctorName?: string;
  primaryDoctorPhone?: string;
}
