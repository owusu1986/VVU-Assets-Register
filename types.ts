
export type Department = string;

export enum AssetStatus {
  ACTIVE = 'Active',
  MAINTENANCE = 'In Maintenance',
  RETIRED = 'Retired',
  MISSING = 'Missing'
}

export enum Condition {
  NEW = 'New',
  GOOD = 'Good',
  FAIR = 'Fair',
  POOR = 'Poor',
  CRITICAL = 'Critical'
}

export interface StaffMember {
  id: string;
  name: string;
  role: string;
  department: string;
  email: string;
  status: 'Active' | 'On Leave' | 'Former';
  dateJoined?: string; // Date of Move In
  dateExit?: string;   // Date of Exit
}

export interface AssetHistory {
  date: string;
  action: string;
  details: string;
  user?: string;
}

export interface Asset {
  id: string;
  name: string;
  category: string;
  department: string;
  purchaseDate: string;
  cost: number;
  status: AssetStatus;
  condition: Condition;
  location: string;
  block?: string;        // New: Building/Block Name
  assignedTo?: string;   // New: Staff Member Name
  lastServiceDate?: string;
  notes?: string;
  history?: AssetHistory[]; // New: History Log
}

export interface ChartData {
  name: string;
  value: number;
  color?: string;
}

export type ViewState = 'dashboard' | 'inventory' | 'staff' | 'departments' | 'offices' | 'ai-analyst' | 'reports' | 'settings' | 'handover';
