
import { Asset, AssetStatus, Condition, StaffMember } from './types';

export const INITIAL_DEPARTMENTS = [
  'Computer Science',
  'Nursing',
  'Business Administration',
  'Theology',
  'Administration',
  'Estate & Works'
];

export const INITIAL_OFFICES = [
  'Lab 1',
  'Lab 2',
  'Server Room A',
  'Server Room B',
  'Sim Lab 2',
  'Skills Lab',
  'Main Conference Hall',
  'Hall B2',
  'Power Plant',
  'Chapel',
  'HoD Office',
  'Grounds Shed',
  'General Office',
  'Reception'
];

export const INITIAL_STAFF: StaffMember[] = [
  { id: 'S001', name: 'Dr. K. Mensah', role: 'Head of Department', department: 'Computer Science', email: 'k.mensah@vvu.edu.gh', status: 'Active', dateJoined: '2019-08-15' },
  { id: 'S002', name: 'Matron Sarah O.', role: 'Senior Matron', department: 'Nursing', email: 'sarah.o@vvu.edu.gh', status: 'Active', dateJoined: '2020-01-10' },
  { id: 'S003', name: 'Prof. A. Boateng', role: 'Professor', department: 'Computer Science', email: 'a.boateng@vvu.edu.gh', status: 'Active', dateJoined: '2018-05-20' },
  { id: 'S004', name: 'Chief Engineer', role: 'Lead Engineer', department: 'Estate & Works', email: 'engineering@vvu.edu.gh', status: 'Active', dateJoined: '2015-11-01' },
  { id: 'S005', name: 'Facility Manager', role: 'Manager', department: 'Administration', email: 'facilities@vvu.edu.gh', status: 'Active', dateJoined: '2021-03-15' },
  { id: 'S006', name: 'Department Secretary', role: 'Admin Assistant', department: 'Business Administration', email: 'business.sec@vvu.edu.gh', status: 'Active', dateJoined: '2022-09-01' },
  { id: 'S007', name: 'IT Support Team', role: 'Technical Support', department: 'Computer Science', email: 'support@vvu.edu.gh', status: 'Active', dateJoined: '2020-06-01' },
];

export const INITIAL_ASSETS: Asset[] = [
  {
    id: 'VVU-CS-001',
    name: 'Dell Precision Workstation',
    category: 'Computers',
    department: 'Computer Science',
    purchaseDate: '2023-01-15',
    cost: 2500,
    status: AssetStatus.ACTIVE,
    condition: Condition.GOOD,
    location: 'Lab 1',
    block: 'Tech Block A',
    assignedTo: 'Dr. K. Mensah',
    lastServiceDate: '2023-11-20',
    history: [
      { date: '2023-01-15', action: 'Created', details: 'Asset added to register' },
      { date: '2023-01-20', action: 'Assignment', details: 'Assigned to Dr. K. Mensah' },
      { date: '2023-11-20', action: 'Maintenance', details: 'Routine software update performed' }
    ]
  },
  {
    id: 'VVU-CS-002',
    name: 'High-Performance Server Cluster',
    category: 'Servers',
    department: 'Computer Science',
    purchaseDate: '2022-05-10',
    cost: 15000,
    status: AssetStatus.ACTIVE,
    condition: Condition.GOOD,
    location: 'Server Room A',
    block: 'Tech Block A',
    assignedTo: 'IT Support Team',
    history: [
      { date: '2022-05-10', action: 'Created', details: 'Initial setup in Server Room A' }
    ]
  },
  {
    id: 'VVU-NUR-001',
    name: 'Advanced Patient Simulator',
    category: 'Medical Equipment',
    department: 'Nursing',
    purchaseDate: '2023-08-01',
    cost: 45000,
    status: AssetStatus.ACTIVE,
    condition: Condition.NEW,
    location: 'Sim Lab 2',
    block: 'Science Complex',
    assignedTo: 'Matron Sarah O.',
    history: [
      { date: '2023-08-01', action: 'Created', details: 'Asset added to inventory' }
    ]
  },
  {
    id: 'VVU-NUR-002',
    name: 'Hospital Bed (Electric)',
    category: 'Furniture',
    department: 'Nursing',
    purchaseDate: '2021-03-12',
    cost: 3200,
    status: AssetStatus.MAINTENANCE,
    condition: Condition.FAIR,
    location: 'Skills Lab',
    block: 'Science Complex',
    assignedTo: 'Lab Technician',
    history: [
       { date: '2021-03-12', action: 'Created', details: 'Asset added' },
       { date: '2024-02-15', action: 'Status Change', details: 'Marked for Maintenance due to motor issue' }
    ]
  },
  {
    id: 'VVU-ADM-001',
    name: 'Conference Room Projector 4K',
    category: 'AV Equipment',
    department: 'Administration',
    purchaseDate: '2022-11-05',
    cost: 1200,
    status: AssetStatus.ACTIVE,
    condition: Condition.GOOD,
    location: 'Main Conference Hall',
    block: 'Admin Block',
    assignedTo: 'Facility Manager',
    history: []
  },
  {
    id: 'VVU-BUS-001',
    name: 'Lecture Hall Smartboard',
    category: 'AV Equipment',
    department: 'Business Administration',
    purchaseDate: '2023-02-28',
    cost: 4800,
    status: AssetStatus.ACTIVE,
    condition: Condition.GOOD,
    location: 'Hall B2',
    block: 'Business School',
    assignedTo: 'Department Secretary',
    history: []
  },
  {
    id: 'VVU-EST-001',
    name: 'Diesel Generator 500kVA',
    category: 'Infrastructure',
    department: 'Estate & Works',
    purchaseDate: '2020-06-15',
    cost: 55000,
    status: AssetStatus.MAINTENANCE,
    condition: Condition.POOR,
    location: 'Power Plant',
    block: 'Utility Zone',
    assignedTo: 'Chief Engineer',
    lastServiceDate: '2024-01-10',
    history: [
      { date: '2020-06-15', action: 'Created', details: 'Installed at Power Plant' },
      { date: '2024-01-10', action: 'Maintenance', details: 'Major overhaul scheduled' }
    ]
  },
  {
    id: 'VVU-THE-001',
    name: 'Auditorium Sound System',
    category: 'AV Equipment',
    department: 'Theology',
    purchaseDate: '2021-09-10',
    cost: 8500,
    status: AssetStatus.ACTIVE,
    condition: Condition.GOOD,
    location: 'Chapel',
    block: 'Chapel Complex',
    assignedTo: 'AV Team',
    history: []
  },
  {
    id: 'VVU-CS-003',
    name: 'MacBook Pro M2 (Staff)',
    category: 'Computers',
    department: 'Computer Science',
    purchaseDate: '2023-12-01',
    cost: 2100,
    status: AssetStatus.ACTIVE,
    condition: Condition.NEW,
    location: 'HoD Office',
    block: 'Tech Block A',
    assignedTo: 'Prof. A. Boateng',
    history: [
      { date: '2023-12-01', action: 'Created', details: 'Issued to Prof. A. Boateng' }
    ]
  },
  {
    id: 'VVU-EST-002',
    name: 'Lawn Tractor',
    category: 'Machinery',
    department: 'Estate & Works',
    purchaseDate: '2019-04-20',
    cost: 4500,
    status: AssetStatus.RETIRED,
    condition: Condition.CRITICAL,
    location: 'Grounds Shed',
    block: 'Utility Zone',
    assignedTo: 'Grounds Keeper',
    history: [
      { date: '2024-03-01', action: 'Status Change', details: 'Asset Retired due to engine failure' }
    ]
  }
];

export const STATUS_COLORS = {
  [AssetStatus.ACTIVE]: '#10b981', // green-500
  [AssetStatus.MAINTENANCE]: '#f59e0b', // amber-500
  [AssetStatus.RETIRED]: '#64748b', // slate-500
  [AssetStatus.MISSING]: '#ef4444', // red-500
};
