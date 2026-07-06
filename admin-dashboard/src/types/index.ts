export interface User {
  uid: string;
  phoneNumber: string;
  fullName: string;
  areaCode: string;
  preferredLanguage: string;
  fcmToken?: string;
  role: 'citizen' | 'field_officer' | 'admin';
}

export interface LoadSheddingSchedule {
  scheduleId?: string;
  utility: string;
  areaCode: string;
  date: Date;
  startTime: string;
  endTime: string;
  stage: number;
  source: string;
  lastUpdated: Date;
}

export interface SolarInstaller {
  installerId?: string;
  companyName: string;
  services: string[];
  phone: string;
  email?: string;
  website?: string;
  rating: number;
  verified: boolean;
  serviceAreas: string[];
  description?: string;
  logoUrl?: string;
  quoteRequests: number;
}

export interface CriticalFacility {
  facilityId?: string;
  name: string;
  type: 'hospital' | 'clinic' | 'school' | 'waterpump';
  location: { latitude: number; longitude: number };
  backupStatus: BackupStatus;
  lastReportedBy?: string;
  lastReportedTime?: Date;
  fuelLevel?: number;
  batteryLevel?: number;
  address?: string;
  contactPhone?: string;
}

export type BackupStatus =
  | 'grid_up'
  | 'on_generator'
  | 'on_battery'
  | 'unknown'
  | 'critical_fuel_low';

export const BACKUP_STATUS_LABELS: Record<BackupStatus, string> = {
  grid_up: 'Grid Up',
  on_generator: 'On Generator',
  on_battery: 'On Battery',
  unknown: 'Unknown',
  critical_fuel_low: 'Critical – Fuel Low',
};

export const BACKUP_STATUS_COLORS: Record<BackupStatus, string> = {
  grid_up: '#00A86B',
  on_generator: '#FF8C00',
  on_battery: '#0078D4',
  unknown: '#6B7280',
  critical_fuel_low: '#E74C3C',
};

export interface Alert {
  alertId?: string;
  userId: string;
  message: string;
  type: 'loadshedding_reminder' | 'critical_facility' | 'marketplace_quote' | 'schedule_change' | 'system' | 'field_report';
  read: boolean;
  createdAt: Date;
  data?: Record<string, unknown>;
}

export interface DashboardStats {
  totalUsers: number;
  totalFacilities: number;
  criticalFacilities: number;
  totalInstallers: number;
  verifiedInstallers: number;
  totalSchedules: number;
  activeAlerts: number;
}

export interface FacilityStatusLog {
  logId?: string;
  facilityId: string;
  oldStatus: BackupStatus;
  newStatus: BackupStatus;
  changedBy: string;
  timestamp: Date;
}

export const FACILITY_TYPES = ['hospital', 'clinic', 'school', 'waterpump'] as const;
export const BACKUP_STATUSES: BackupStatus[] = [
  'grid_up',
  'on_generator',
  'on_battery',
  'unknown',
  'critical_fuel_low',
];
export const UTILITIES = [
  'ZESA (Zimbabwe)',
  'Eskom (South Africa)',
  'ZESCO (Zambia)',
  'EDM (Mozambique)',
  'BPC (Botswana)',
  'NamPower (Namibia)',
  'LEC (Lesotho)',
  'SEC (Eswatini)',
];
