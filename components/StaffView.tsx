
import React, { useState } from 'react';
import { StaffMember, Asset } from '../types';
import { User, Mail, Briefcase, Plus, Search, Trash2, X, Save, Calendar, LogOut, Pencil } from 'lucide-react';

interface StaffViewProps {
  staffMembers: StaffMember[];
  assets: Asset[];
  departments: string[];
  onAddStaff: (staff: StaffMember) => void;
  onUpdateStaff: (staff: StaffMember) => void;
  onRemoveStaff: (id: string) => void;
}

const StaffView: React.FC<StaffViewProps> = ({ staffMembers, assets, departments, onAddStaff, onUpdateStaff, onRemoveStaff }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStaffId, setEditingStaffId] = useState<string | null>(null);
  const [staffForm, setStaffForm] = useState<Partial<StaffMember>>({
    status: 'Active',
    department: departments[0] || '',
    dateJoined: new Date().toISOString().split('T')[0]
  });

  const filteredStaff = staffMembers.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    s.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.department.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getAssetCountForStaff = (staffName: string) => {
    return assets.filter(a => a.assignedTo === staffName).length;
  };

  const handleOpenAdd = () => {
    setEditingStaffId(null);
    setStaffForm({
      status: 'Active',
      department: departments[0] || '',
      dateJoined: new Date().toISOString().split('T')[0]
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (staff: StaffMember) => {
    setEditingStaffId(staff.id);
    setStaffForm({ ...staff });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffForm.name || !staffForm.email) return;

    const staffData: StaffMember = {
      id: editingStaffId || `S${Math.floor(Math.random() * 10000)}`,
      name: staffForm.name,
      role: staffForm.role || 'Staff',
      department: staffForm.department || 'General',
      email: staffForm.email,
      status: staffForm.status as any || 'Active',
      dateJoined: staffForm.dateJoined,
      dateExit: staffForm.dateExit
    };

    if (editingStaffId) {
      onUpdateStaff(staffData);
    } else {
      onAddStaff(staffData);
    }

    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Staff Database</h2>
          <p className="text-slate-500 text-sm">Manage university personnel and asset assignments.</p>
        </div>
        <button 
          onClick={handleOpenAdd}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" />
          Add New Staff
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search staff by name, email, or department..."
            className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Staff Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredStaff.map((staff) => {
          const assetCount = getAssetCountForStaff(staff.name);
          return (
            <div key={staff.id} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-shadow flex flex-col h-full">
              <div className="p-6 flex-1">
                <div className="flex justify-between items-start mb-4">
                  <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-lg">
                    {staff.name.charAt(0)}
                  </div>
                  <div className="flex gap-1">
                     <button 
                      onClick={() => handleOpenEdit(staff)}
                      className="p-1.5 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                      title="Edit Staff"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => onRemoveStaff(staff.id)}
                      className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Remove Staff"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                
                <h3 className="font-bold text-slate-900 text-lg mb-1">{staff.name}</h3>
                <p className="text-slate-500 text-sm flex items-center gap-1 mb-4">
                  <Briefcase className="w-3 h-3" />
                  {staff.role} • {staff.department}
                </p>
                
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-slate-600">
                    <Mail className="w-4 h-4 text-slate-400" />
                    <span className="truncate">{staff.email}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-600">
                    <User className="w-4 h-4 text-slate-400" />
                    <span>ID: {staff.id}</span>
                  </div>
                </div>

                {/* Dates Section */}
                <div className="grid grid-cols-2 gap-2 mt-4 pt-4 border-t border-slate-100">
                  <div className="text-xs">
                     <span className="flex items-center gap-1 text-slate-400 mb-0.5">
                       <Calendar className="w-3 h-3" /> Move In
                     </span>
                     <span className="font-medium text-slate-700">
                       {staff.dateJoined ? new Date(staff.dateJoined).toLocaleDateString() : '-'}
                     </span>
                  </div>
                  <div className="text-xs">
                     {staff.dateExit && (
                       <>
                        <span className="flex items-center gap-1 text-slate-400 mb-0.5">
                          <LogOut className="w-3 h-3" /> Exit
                        </span>
                        <span className="font-medium text-slate-700">
                          {new Date(staff.dateExit).toLocaleDateString()}
                        </span>
                       </>
                     )}
                  </div>
                </div>
              </div>
              
              <div className="bg-slate-50 px-6 py-3 border-t border-slate-100 flex justify-between items-center mt-auto">
                <span className="text-xs font-medium text-slate-500">Assets Assigned</span>
                <span className={`text-sm font-bold ${assetCount > 0 ? 'text-blue-600' : 'text-slate-400'}`}>
                  {assetCount} items
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add/Edit Staff Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex justify-between items-center">
              <h3 className="text-lg font-bold text-slate-900">{editingStaffId ? 'Edit Staff Member' : 'Add Staff Member'}</h3>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-slate-200 rounded-full text-slate-500 hover:text-slate-800 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                <input 
                  required 
                  value={staffForm.name || ''} 
                  onChange={(e) => setStaffForm({...staffForm, name: e.target.value})}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                  placeholder="e.g. John Doe"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
                <input 
                  required 
                  type="email"
                  value={staffForm.email || ''} 
                  onChange={(e) => setStaffForm({...staffForm, email: e.target.value})}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                  placeholder="john.doe@vvu.edu.gh"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Department</label>
                  <select 
                    value={staffForm.department}
                    onChange={(e) => setStaffForm({...staffForm, department: e.target.value})}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white text-sm"
                  >
                    {departments.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Role</label>
                  <input 
                    value={staffForm.role || ''} 
                    onChange={(e) => setStaffForm({...staffForm, role: e.target.value})}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                    placeholder="e.g. Lecturer"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Date Move In (Joined)</label>
                  <input 
                    type="date"
                    value={staffForm.dateJoined || ''} 
                    onChange={(e) => setStaffForm({...staffForm, dateJoined: e.target.value})}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                  />
                </div>
                <div>
                   <label className="block text-sm font-medium text-slate-700 mb-1">Date Exit</label>
                   <input 
                    type="date"
                    value={staffForm.dateExit || ''} 
                    onChange={(e) => setStaffForm({...staffForm, dateExit: e.target.value})}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Employment Status</label>
                <select 
                  value={staffForm.status}
                  onChange={(e) => setStaffForm({...staffForm, status: e.target.value as any})}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white text-sm"
                >
                   <option value="Active">Active</option>
                   <option value="On Leave">On Leave</option>
                   <option value="Former">Former</option>
                </select>
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-slate-700 hover:bg-slate-100 rounded-lg transition-colors text-sm font-medium">Cancel</button>
                <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 text-sm font-medium shadow-sm">
                  <Save className="w-4 h-4" />
                  {editingStaffId ? 'Update Record' : 'Save Record'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default StaffView;
